import { type NextRequest, NextResponse } from "next/server"

interface MaintenancePredictionRequest {
  turbineId: number
  operatingHours: number
  lastMaintenanceDate: string
  sensorData: {
    temperature: number
    vibration: {
      x: number
      y: number
      z: number
    }
    powerOutput: number
    efficiency: number
  }
  historicalData?: {
    averageTemperature: number
    averageVibration: number
    averageEfficiency: number
  }
}

interface MaintenancePredictionResponse {
  turbineId: number
  predictedMaintenanceDate: string
  daysUntilMaintenance: number
  maintenanceType: "preventive" | "corrective" | "predictive"
  priority: "low" | "medium" | "high" | "critical"
  affectedComponents: string[]
  estimatedCost: number
  estimatedDowntime: number
  confidence: number
  riskFactors: string[]
  recommendations: string[]
  timestamp: string
}

function calculateMaintenancePrediction(
  data: MaintenancePredictionRequest,
): Omit<MaintenancePredictionResponse, "turbineId" | "timestamp"> {
  const { operatingHours, lastMaintenanceDate, sensorData, historicalData } = data

  // Calculate days since last maintenance
  const lastMaintenance = new Date(lastMaintenanceDate)
  const daysSinceLastMaintenance = Math.floor((Date.now() - lastMaintenance.getTime()) / (1000 * 60 * 60 * 24))

  // Base maintenance interval (days)
  let baseInterval = 90 // 3 months for preventive maintenance

  // Adjust based on operating hours
  const hoursPerDay = operatingHours / 365
  if (hoursPerDay > 20) {
    baseInterval *= 0.8 // More frequent maintenance for high usage
  } else if (hoursPerDay < 12) {
    baseInterval *= 1.2 // Less frequent for low usage
  }

  // Adjust based on sensor data anomalies
  let riskMultiplier = 1.0
  const riskFactors: string[] = []

  // Temperature risk
  if (sensorData.temperature > 50) {
    riskMultiplier *= 0.7
    riskFactors.push("Elevated temperature detected")
  }

  // Vibration risk
  const vibrationMagnitude = Math.sqrt(
    sensorData.vibration.x ** 2 + sensorData.vibration.y ** 2 + sensorData.vibration.z ** 2,
  )
  if (vibrationMagnitude > 0.0015) {
    riskMultiplier *= 0.8
    riskFactors.push("Increased vibration levels")
  }

  // Efficiency degradation
  if (sensorData.efficiency < 90) {
    riskMultiplier *= 0.85
    riskFactors.push("Efficiency below optimal range")
  }

  // Historical trend analysis
  if (historicalData) {
    if (sensorData.temperature > historicalData.averageTemperature * 1.1) {
      riskMultiplier *= 0.9
      riskFactors.push("Temperature trending above historical average")
    }

    if (sensorData.efficiency < historicalData.averageEfficiency * 0.95) {
      riskMultiplier *= 0.9
      riskFactors.push("Efficiency declining from historical performance")
    }
  }

  // Calculate predicted maintenance date
  const adjustedInterval = Math.floor(baseInterval * riskMultiplier)
  const daysUntilMaintenance = Math.max(1, adjustedInterval - daysSinceLastMaintenance)
  const predictedDate = new Date()
  predictedDate.setDate(predictedDate.getDate() + daysUntilMaintenance)

  // Determine maintenance type and priority
  let maintenanceType: "preventive" | "corrective" | "predictive" = "preventive"
  let priority: "low" | "medium" | "high" | "critical" = "low"

  if (riskFactors.length > 0) {
    maintenanceType = "predictive"
    if (daysUntilMaintenance < 7) {
      priority = "critical"
    } else if (daysUntilMaintenance < 14) {
      priority = "high"
    } else if (daysUntilMaintenance < 30) {
      priority = "medium"
    }
  } else if (daysSinceLastMaintenance > baseInterval * 0.9) {
    priority = "medium"
  }

  // Determine affected components
  const affectedComponents: string[] = []
  if (sensorData.temperature > 50) affectedComponents.push("gearbox")
  if (vibrationMagnitude > 0.0015) affectedComponents.push("bearing")
  if (sensorData.efficiency < 90) affectedComponents.push("generator")
  if (affectedComponents.length === 0) affectedComponents.push("general")

  // Estimate cost and downtime
  const baseCost = 2500
  const baseDowntime = 8

  let estimatedCost = baseCost
  let estimatedDowntime = baseDowntime

  if (affectedComponents.includes("gearbox")) {
    estimatedCost += 5000
    estimatedDowntime += 16
  }
  if (affectedComponents.includes("bearing")) {
    estimatedCost += 8000
    estimatedDowntime += 24
  }
  if (affectedComponents.includes("generator")) {
    estimatedCost += 3000
    estimatedDowntime += 12
  }

  // Generate recommendations
  const recommendations: string[] = []

  if (priority === "critical") {
    recommendations.push("Schedule immediate maintenance")
    recommendations.push("Consider temporary shutdown if conditions worsen")
  } else if (priority === "high") {
    recommendations.push("Schedule maintenance within next 2 weeks")
    recommendations.push("Increase monitoring frequency")
  } else if (priority === "medium") {
    recommendations.push("Plan maintenance within next month")
    recommendations.push("Continue regular monitoring")
  } else {
    recommendations.push("Maintain regular maintenance schedule")
    recommendations.push("Monitor for any changes in performance")
  }

  if (riskFactors.length > 0) {
    recommendations.push("Address identified risk factors during maintenance")
  }

  // Calculate confidence based on data quality and risk factors
  let confidence = 0.85
  if (historicalData) confidence += 0.05
  if (riskFactors.length > 2) confidence -= 0.1
  confidence = Math.max(0.6, Math.min(0.95, confidence))

  return {
    predictedMaintenanceDate: predictedDate.toISOString().split("T")[0],
    daysUntilMaintenance,
    maintenanceType,
    priority,
    affectedComponents,
    estimatedCost,
    estimatedDowntime,
    confidence,
    riskFactors,
    recommendations,
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: MaintenancePredictionRequest = await request.json()

    if (!body.turbineId || !body.sensorData || !body.lastMaintenanceDate) {
      return NextResponse.json(
        { error: "Missing required fields: turbineId, sensorData, and lastMaintenanceDate" },
        { status: 400 },
      )
    }

    const prediction = calculateMaintenancePrediction(body)

    const response: MaintenancePredictionResponse = {
      turbineId: body.turbineId,
      ...prediction,
      timestamp: new Date().toISOString(),
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("Error in maintenance prediction:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
