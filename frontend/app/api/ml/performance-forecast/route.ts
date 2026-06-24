import { type NextRequest, NextResponse } from "next/server"

interface PerformanceForecastRequest {
  turbineId: number
  forecastDays: number
  currentConditions: {
    windSpeed: number
    temperature: number
    humidity?: number
    pressure?: number
  }
  weatherForecast?: Array<{
    date: string
    windSpeed: number
    temperature: number
    humidity?: number
    precipitation?: number
  }>
  turbineSpecs: {
    capacity: number
    cutInSpeed: number
    cutOutSpeed: number
    ratedSpeed: number
  }
}

interface PerformanceForecastResponse {
  turbineId: number
  forecastPeriod: {
    startDate: string
    endDate: string
    days: number
  }
  predictions: Array<{
    date: string
    expectedPowerOutput: number
    expectedEfficiency: number
    operatingHours: number
    weatherConditions: {
      windSpeed: number
      temperature: number
    }
    confidence: number
  }>
  summary: {
    totalEnergyGeneration: number
    averageEfficiency: number
    totalOperatingHours: number
    optimalDays: number
    suboptimalDays: number
  }
  recommendations: string[]
  confidence: number
  timestamp: string
}

function calculatePowerCurve(windSpeed: number, turbineSpecs: PerformanceForecastRequest["turbineSpecs"]): number {
  const { capacity, cutInSpeed, cutOutSpeed, ratedSpeed } = turbineSpecs

  if (windSpeed < cutInSpeed || windSpeed > cutOutSpeed) {
    return 0
  }

  if (windSpeed >= ratedSpeed) {
    return capacity
  }

  // Simplified power curve - cubic relationship below rated speed
  const normalizedSpeed = (windSpeed - cutInSpeed) / (ratedSpeed - cutInSpeed)
  return capacity * Math.pow(normalizedSpeed, 3)
}

function adjustForTemperature(basePower: number, temperature: number): number {
  // Air density decreases with temperature, affecting power output
  const standardTemp = 15 // °C
  const densityRatio = (288.15 - 0.0065 * 0) / (288.15 - 0.0065 * (temperature - standardTemp) * 1000)
  return basePower * Math.min(1.1, Math.max(0.9, densityRatio))
}

function generateWeatherForecast(
  currentConditions: PerformanceForecastRequest["currentConditions"],
  days: number,
): Array<{ date: string; windSpeed: number; temperature: number }> {
  const forecast = []
  const baseWind = currentConditions.windSpeed
  const baseTemp = currentConditions.temperature

  for (let i = 0; i < days; i++) {
    const date = new Date()
    date.setDate(date.getDate() + i)

    // Add some realistic variation
    const windVariation = (Math.random() - 0.5) * 4 // ±2 m/s variation
    const tempVariation = (Math.random() - 0.5) * 6 // ±3°C variation
    const seasonalTrend = Math.sin((i / 365) * 2 * Math.PI) * 2 // Seasonal variation

    forecast.push({
      date: date.toISOString().split("T")[0],
      windSpeed: Math.max(0, baseWind + windVariation + seasonalTrend * 0.5),
      temperature: baseTemp + tempVariation + seasonalTrend,
    })
  }

  return forecast
}

export async function POST(request: NextRequest) {
  try {
    const body: PerformanceForecastRequest = await request.json()

    if (!body.turbineId || !body.currentConditions || !body.turbineSpecs) {
      return NextResponse.json(
        { error: "Missing required fields: turbineId, currentConditions, and turbineSpecs" },
        { status: 400 },
      )
    }

    const forecastDays = body.forecastDays || 7
    const startDate = new Date().toISOString().split("T")[0]
    const endDate = new Date()
    endDate.setDate(endDate.getDate() + forecastDays - 1)

    // Use provided weather forecast or generate one
    const weatherForecast = body.weatherForecast || generateWeatherForecast(body.currentConditions, forecastDays)

    const predictions = []
    let totalEnergy = 0
    let totalEfficiency = 0
    let totalOperatingHours = 0
    let optimalDays = 0
    let suboptimalDays = 0

    for (let i = 0; i < forecastDays; i++) {
      const weather = weatherForecast[i] || weatherForecast[weatherForecast.length - 1]

      // Calculate base power output
      const basePower = calculatePowerCurve(weather.windSpeed, body.turbineSpecs)

      // Adjust for temperature
      const adjustedPower = adjustForTemperature(basePower, weather.temperature)

      // Calculate efficiency
      const theoreticalMax = body.turbineSpecs.capacity
      const efficiency = theoreticalMax > 0 ? (adjustedPower / theoreticalMax) * 100 : 0

      // Determine operating hours (assuming turbine operates when wind is sufficient)
      const operatingHours =
        weather.windSpeed >= body.turbineSpecs.cutInSpeed && weather.windSpeed <= body.turbineSpecs.cutOutSpeed ? 24 : 0

      // Calculate confidence based on weather predictability
      const confidence = Math.max(0.6, 0.95 - i * 0.05) // Decreases with forecast distance

      predictions.push({
        date: weather.date,
        expectedPowerOutput: Math.round(adjustedPower * 10) / 10,
        expectedEfficiency: Math.round(efficiency * 10) / 10,
        operatingHours,
        weatherConditions: {
          windSpeed: Math.round(weather.windSpeed * 10) / 10,
          temperature: Math.round(weather.temperature * 10) / 10,
        },
        confidence: Math.round(confidence * 100) / 100,
      })

      // Accumulate totals
      totalEnergy += (adjustedPower * operatingHours) / 1000 // Convert to MWh
      totalEfficiency += efficiency
      totalOperatingHours += operatingHours

      if (efficiency > 80) {
        optimalDays++
      } else if (efficiency > 50) {
        // Count as suboptimal if producing but not efficiently
        suboptimalDays++
      }
    }

    const averageEfficiency = totalEfficiency / forecastDays

    // Generate recommendations
    const recommendations = []

    if (averageEfficiency > 85) {
      recommendations.push("Excellent performance expected - maintain current operations")
    } else if (averageEfficiency > 70) {
      recommendations.push("Good performance expected - monitor for optimization opportunities")
    } else if (averageEfficiency > 50) {
      recommendations.push("Moderate performance expected - consider maintenance or adjustments")
    } else {
      recommendations.push("Low performance expected - investigate potential issues")
    }

    if (optimalDays < forecastDays * 0.5) {
      recommendations.push("Consider scheduling maintenance during low-wind periods")
    }

    if (totalOperatingHours < forecastDays * 20) {
      recommendations.push("Extended low-wind period expected - good time for maintenance")
    }

    const overallConfidence = predictions.reduce((sum, p) => sum + p.confidence, 0) / predictions.length

    const response: PerformanceForecastResponse = {
      turbineId: body.turbineId,
      forecastPeriod: {
        startDate,
        endDate: endDate.toISOString().split("T")[0],
        days: forecastDays,
      },
      predictions,
      summary: {
        totalEnergyGeneration: Math.round(totalEnergy * 100) / 100,
        averageEfficiency: Math.round(averageEfficiency * 10) / 10,
        totalOperatingHours: Math.round(totalOperatingHours),
        optimalDays,
        suboptimalDays,
      },
      recommendations,
      confidence: Math.round(overallConfidence * 100) / 100,
      timestamp: new Date().toISOString(),
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("Error in performance forecast:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
