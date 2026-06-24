import { type NextRequest, NextResponse } from "next/server"

interface DefectPredictionRequest {
  turbineId: number
  sensorData: {
    temperature: number
    vibration: {
      x: number
      y: number
      z: number
    }
    powerOutput: number
    windSpeed: number
    rotorSpeed: number
  }
}

interface DefectPredictionResponse {
  turbineId: number
  hasDefect: boolean
  confidence: number
  defectType?: string
  severity?: "low" | "medium" | "high" | "critical"
  affectedComponent?: string
  recommendations: string[]
  timestamp: string
}

// Mock ML model for defect detection
function detectDefect(sensorData: DefectPredictionRequest["sensorData"]): DefectPredictionResponse["hasDefect"] {
  // Simple rule-based detection for demonstration
  // In production, this would use trained ML models

  const { temperature, vibration, powerOutput, windSpeed, rotorSpeed } = sensorData

  // Check for temperature anomalies
  if (temperature > 55) return true

  // Check for vibration anomalies
  const vibrationMagnitude = Math.sqrt(vibration.x ** 2 + vibration.y ** 2 + vibration.z ** 2)
  if (vibrationMagnitude > 0.002) return true

  // Check for power output anomalies relative to wind speed
  const expectedPower = Math.min(3000, Math.max(0, (windSpeed - 3) * 400))
  const powerDeviation = Math.abs(powerOutput - expectedPower) / expectedPower
  if (powerDeviation > 0.3) return true

  return false
}

function classifyDefect(sensorData: DefectPredictionRequest["sensorData"]): {
  defectType: string
  severity: "low" | "medium" | "high" | "critical"
  affectedComponent: string
  confidence: number
} {
  const { temperature, vibration, powerOutput, windSpeed } = sensorData

  // Temperature-based defects
  if (temperature > 60) {
    return {
      defectType: "overheating",
      severity: "critical",
      affectedComponent: "gearbox",
      confidence: 0.92,
    }
  } else if (temperature > 55) {
    return {
      defectType: "thermal_anomaly",
      severity: "high",
      affectedComponent: "gearbox",
      confidence: 0.85,
    }
  }

  // Vibration-based defects
  const vibrationMagnitude = Math.sqrt(vibration.x ** 2 + vibration.y ** 2 + vibration.z ** 2)
  if (vibrationMagnitude > 0.0025) {
    return {
      defectType: "bearing_wear",
      severity: "high",
      affectedComponent: "bearing",
      confidence: 0.88,
    }
  } else if (vibrationMagnitude > 0.002) {
    return {
      defectType: "imbalance",
      severity: "medium",
      affectedComponent: "rotor",
      confidence: 0.76,
    }
  }

  // Power output defects
  const expectedPower = Math.min(3000, Math.max(0, (windSpeed - 3) * 400))
  const powerDeviation = Math.abs(powerOutput - expectedPower) / expectedPower
  if (powerDeviation > 0.4) {
    return {
      defectType: "power_loss",
      severity: "medium",
      affectedComponent: "generator",
      confidence: 0.72,
    }
  }

  return {
    defectType: "minor_anomaly",
    severity: "low",
    affectedComponent: "unknown",
    confidence: 0.65,
  }
}

function generateRecommendations(defectType: string, severity: string, component: string): string[] {
  const recommendations: Record<string, string[]> = {
    overheating: [
      "Immediate shutdown recommended",
      "Inspect cooling system",
      "Check oil levels and quality",
      "Schedule emergency maintenance",
    ],
    thermal_anomaly: [
      "Monitor temperature closely",
      "Reduce load if possible",
      "Schedule inspection within 48 hours",
      "Check lubrication system",
    ],
    bearing_wear: [
      "Schedule bearing replacement",
      "Monitor vibration levels",
      "Reduce operational speed",
      "Plan maintenance window",
    ],
    imbalance: [
      "Inspect rotor blades",
      "Check blade pitch angles",
      "Monitor vibration trends",
      "Schedule balancing procedure",
    ],
    power_loss: [
      "Inspect electrical connections",
      "Check generator windings",
      "Monitor power output trends",
      "Schedule electrical maintenance",
    ],
    minor_anomaly: ["Continue monitoring", "Log anomaly for trend analysis", "Include in next scheduled maintenance"],
  }

  return recommendations[defectType] || ["Monitor system closely", "Schedule routine inspection"]
}

export async function POST(request: NextRequest) {
  try {
    const body: DefectPredictionRequest = await request.json()

    if (!body.turbineId || !body.sensorData) {
      return NextResponse.json({ error: "Missing required fields: turbineId and sensorData" }, { status: 400 })
    }

    const hasDefect = detectDefect(body.sensorData)

    const response: DefectPredictionResponse = {
      turbineId: body.turbineId,
      hasDefect,
      confidence: hasDefect ? 0.85 : 0.95,
      recommendations: hasDefect ? [] : ["System operating normally"],
      timestamp: new Date().toISOString(),
    }

    if (hasDefect) {
      const classification = classifyDefect(body.sensorData)
      response.defectType = classification.defectType
      response.severity = classification.severity
      response.affectedComponent = classification.affectedComponent
      response.confidence = classification.confidence
      response.recommendations = generateRecommendations(
        classification.defectType,
        classification.severity,
        classification.affectedComponent,
      )
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("Error in defect prediction:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
