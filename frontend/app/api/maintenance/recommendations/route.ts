import { type NextRequest, NextResponse } from "next/server"

interface GenerateRecommendationRequest {
  turbineId: number
  defectType: string
  severity: "low" | "medium" | "high" | "critical"
  component: string
  sensorData?: {
    temperature?: number
    vibration?: number
    efficiency?: number
  }
  operationalContext?: {
    operatingHours: number
    lastMaintenanceDate: string
    weatherConditions: string
  }
}

interface MaintenanceRecommendation {
  id: string
  turbineId: number
  component: string
  defectType: string
  severity: "low" | "medium" | "high" | "critical"
  urgency: "immediate" | "within_week" | "within_month" | "scheduled"
  estimatedCost: number
  estimatedDuration: number
  requiredSkills: string[]
  tools: string[]
  parts: string[]
  procedures: string[]
  safetyNotes: string[]
  preventiveMeasures: string[]
  riskIfDelayed: string
  confidence: number
  generatedAt: string
}

// Comprehensive maintenance knowledge base
const maintenanceKnowledgeBase = {
  gearbox: {
    overheating: {
      procedures: [
        "Shut down turbine immediately and engage safety locks",
        "Allow gearbox to cool for minimum 2 hours before inspection",
        "Check oil level using dipstick - should be between min/max marks",
        "Sample oil for contamination analysis (metal particles, water content)",
        "Inspect cooling system for blockages in air intake and heat exchanger",
        "Check cooling fan operation and belt tension",
        "Replace oil filter if contaminated or overdue",
        "Test temperature sensors for accuracy using calibrated equipment",
        "Refill with manufacturer-specified oil grade",
        "Restart with continuous temperature monitoring for first 4 hours",
      ],
      tools: ["Oil analysis kit", "Temperature gun", "Torque wrench set", "Oil pump", "Cooling system pressure tester"],
      parts: ["Gearbox oil (ISO VG 320)", "Oil filter cartridge", "Temperature sensor", "Cooling fan belt"],
      requiredSkills: [
        "Hydraulic systems",
        "Oil analysis interpretation",
        "Temperature diagnostics",
        "Cooling system maintenance",
      ],
      safetyNotes: [
        "Ensure turbine is locked out/tagged out before any work",
        "Hot oil hazard - allow minimum 2 hours cooling time",
        "Use proper PPE including heat-resistant gloves and safety glasses",
        "Ensure proper ventilation when working with oil",
      ],
      estimatedCost: 2500,
      estimatedDuration: 8,
      riskIfDelayed: "Catastrophic gearbox failure requiring complete replacement ($150,000+) and 2-3 weeks downtime",
    },
    oil_contamination: {
      procedures: [
        "Schedule maintenance window during low wind period",
        "Drain contaminated oil completely",
        "Flush gearbox with cleaning oil",
        "Replace all filters and seals",
        "Inspect internal components for damage",
        "Refill with fresh oil to proper level",
        "Run system and check for leaks",
      ],
      tools: ["Oil drain equipment", "Flushing pump", "Filter wrench", "Inspection camera"],
      parts: ["Gearbox oil", "Oil filters", "Seals and gaskets"],
      requiredSkills: ["Oil system maintenance", "Seal replacement", "Internal inspection"],
      safetyNotes: [
        "Proper disposal of contaminated oil required",
        "Use appropriate PPE for chemical handling",
        "Ensure proper ventilation during flushing",
      ],
      estimatedCost: 3200,
      estimatedDuration: 12,
      riskIfDelayed: "Progressive internal damage leading to complete gearbox failure",
    },
  },
  bearing: {
    wear: {
      procedures: [
        "Schedule extended maintenance window (24-48 hours)",
        "Remove turbine from service and engage all safety systems",
        "Disassemble nacelle cover and access bearing housing",
        "Use proper lifting equipment to remove rotor assembly",
        "Inspect bearing races and rolling elements for wear patterns",
        "Measure bearing clearances against manufacturer specifications",
        "Replace worn bearings using hydraulic press and proper tools",
        "Apply manufacturer-specified grease quantity and type",
        "Reassemble components with proper torque specifications",
        "Perform alignment checks and vibration testing",
        "Run commissioning tests before returning to service",
      ],
      tools: [
        "Bearing puller set",
        "Hydraulic press",
        "Precision torque wrenches",
        "Vibration analyzer",
        "Alignment tools",
      ],
      parts: ["Main shaft bearing", "High-temperature bearing grease", "Bearing seals", "Locking compounds"],
      requiredSkills: [
        "Mechanical assembly",
        "Precision bearing installation",
        "Vibration analysis",
        "Alignment procedures",
      ],
      safetyNotes: [
        "Heavy lifting equipment required - follow rigging safety protocols",
        "Proper bearing handling to prevent contamination and damage",
        "Ensure proper torque specifications to prevent bearing failure",
        "Use proper lifting points and support structures",
      ],
      estimatedCost: 8500,
      estimatedDuration: 24,
      riskIfDelayed: "Bearing failure leading to shaft damage, gearbox misalignment, and extended downtime (1-2 weeks)",
    },
    lubrication_failure: {
      procedures: [
        "Stop turbine operation immediately",
        "Inspect lubrication system for blockages",
        "Check grease pump operation",
        "Replace grease if contaminated",
        "Test lubrication distribution system",
        "Verify proper grease pressure and flow",
        "Resume operation with monitoring",
      ],
      tools: ["Grease gun", "Pressure gauge", "Lubrication system tester"],
      parts: ["Bearing grease", "Lubrication lines", "Grease pump components"],
      requiredSkills: ["Lubrication systems", "Pump maintenance", "Pressure testing"],
      safetyNotes: [
        "Ensure proper grease handling and storage",
        "Check for grease compatibility",
        "Monitor for over-lubrication",
      ],
      estimatedCost: 1200,
      estimatedDuration: 6,
      riskIfDelayed: "Rapid bearing deterioration and potential seizure",
    },
  },
  blade: {
    imbalance: {
      procedures: [
        "Perform comprehensive blade inspection using drone or rope access",
        "Check pitch angle settings on all three blades using calibrated equipment",
        "Inspect blade surfaces for ice buildup, debris, or damage",
        "Clean blade surfaces with approved cleaning agents",
        "Measure blade weight distribution if imbalance is severe",
        "Adjust pitch angles to manufacturer specifications",
        "Install balancing weights if required",
        "Perform test rotation to verify balance improvement",
        "Monitor vibration levels during initial operation",
      ],
      tools: [
        "Pitch angle meter",
        "Blade cleaning equipment",
        "Inspection drone",
        "Balancing weights",
        "Calibrated scales",
      ],
      parts: ["Balancing weights", "Pitch motor components", "Cleaning supplies"],
      requiredSkills: [
        "Blade inspection",
        "Pitch system adjustment",
        "Aerodynamic balancing",
        "Rope access or drone operation",
      ],
      safetyNotes: [
        "Work at height safety protocols must be followed",
        "Weather conditions must be suitable (wind speed < 10 m/s)",
        "Use proper fall protection equipment and rescue procedures",
        "Ensure blade is properly secured during work",
      ],
      estimatedCost: 1200,
      estimatedDuration: 6,
      riskIfDelayed:
        "Increased vibration leading to structural fatigue, bearing damage, and reduced component lifespan",
    },
    surface_damage: {
      procedures: [
        "Document damage location and extent with photos",
        "Clean damaged area thoroughly",
        "Assess structural integrity",
        "Apply appropriate repair materials",
        "Sand and finish repair area",
        "Apply protective coating",
        "Inspect repair quality",
      ],
      tools: ["Repair kit", "Sanding equipment", "Cleaning supplies", "Protective coating"],
      parts: ["Blade repair compound", "Protective coating", "Sandpaper"],
      requiredSkills: ["Composite repair", "Surface preparation", "Coating application"],
      safetyNotes: [
        "Use appropriate respiratory protection",
        "Ensure proper surface preparation",
        "Follow material safety data sheets",
      ],
      estimatedCost: 800,
      estimatedDuration: 4,
      riskIfDelayed: "Progressive damage leading to structural failure and blade replacement",
    },
  },
  generator: {
    electrical_fault: {
      procedures: [
        "Perform electrical isolation of turbine following lockout/tagout procedures",
        "Test generator windings for continuity and insulation resistance",
        "Check all electrical connections for tightness and corrosion",
        "Inspect slip rings and carbon brushes for wear and proper contact",
        "Test insulation resistance between windings and ground",
        "Replace faulty components (brushes, connections, etc.)",
        "Perform comprehensive electrical testing before reconnection",
        "Verify proper grounding and protection systems",
        "Test generator output under load conditions",
      ],
      tools: [
        "Digital multimeter",
        "Insulation resistance tester",
        "Torque wrench",
        "Electrical safety equipment",
        "Load bank",
      ],
      parts: ["Carbon brushes", "Electrical connectors", "Insulation materials", "Slip ring components"],
      requiredSkills: [
        "Electrical systems",
        "High voltage safety",
        "Generator maintenance",
        "Electrical testing procedures",
      ],
      safetyNotes: [
        "High voltage hazard - only qualified electricians should perform work",
        "Proper lockout/tagout procedures must be followed",
        "Use appropriate electrical PPE including arc flash protection",
        "Verify zero energy state before beginning work",
      ],
      estimatedCost: 3200,
      estimatedDuration: 12,
      riskIfDelayed: "Generator failure resulting in complete power loss and potential fire hazard",
    },
    overheating: {
      procedures: [
        "Shut down generator immediately",
        "Check cooling system operation",
        "Inspect air filters and clean if necessary",
        "Verify cooling fan operation",
        "Check for blocked air passages",
        "Test temperature sensors",
        "Restart with monitoring",
      ],
      tools: ["Temperature measurement tools", "Cleaning equipment", "Fan testing equipment"],
      parts: ["Air filters", "Cooling fan components", "Temperature sensors"],
      requiredSkills: ["Cooling system maintenance", "Temperature diagnostics", "Fan maintenance"],
      safetyNotes: ["Allow cooling before inspection", "Check for hot surfaces", "Ensure proper ventilation"],
      estimatedCost: 1500,
      estimatedDuration: 8,
      riskIfDelayed: "Winding damage and generator failure",
    },
  },
}

function generateRecommendation(request: GenerateRecommendationRequest): MaintenanceRecommendation {
  const { turbineId, defectType, severity, component, sensorData, operationalContext } = request

  // Get base knowledge from knowledge base
  const componentKnowledge = maintenanceKnowledgeBase[component as keyof typeof maintenanceKnowledgeBase]
  const defectKnowledge = componentKnowledge?.[defectType as keyof typeof componentKnowledge] || {
    procedures: ["Inspect component", "Identify root cause", "Implement corrective action"],
    tools: ["Basic tool kit"],
    parts: ["Replacement parts as needed"],
    requiredSkills: ["General maintenance"],
    safetyNotes: ["Follow standard safety procedures"],
    estimatedCost: 1000,
    estimatedDuration: 4,
    riskIfDelayed: "Potential component failure and downtime",
  }

  // Determine urgency based on severity and sensor data
  let urgency: MaintenanceRecommendation["urgency"] = "scheduled"
  if (severity === "critical") {
    urgency = "immediate"
  } else if (severity === "high") {
    urgency = "within_week"
  } else if (severity === "medium") {
    urgency = "within_month"
  }

  // Adjust cost and duration based on severity
  let costMultiplier = 1.0
  let durationMultiplier = 1.0

  if (severity === "critical") {
    costMultiplier = 1.5 // Emergency work costs more
    durationMultiplier = 1.2 // May take longer due to urgency
  } else if (severity === "high") {
    costMultiplier = 1.2
    durationMultiplier = 1.1
  }

  // Generate preventive measures based on defect type
  const preventiveMeasures = [
    `Implement ${component} monitoring system`,
    `Schedule regular ${component} inspections`,
    `Maintain detailed ${component} maintenance logs`,
    "Train operators on early warning signs",
    "Establish predictive maintenance protocols",
  ]

  // Calculate confidence based on available data
  let confidence = 0.8
  if (sensorData) confidence += 0.1
  if (operationalContext) confidence += 0.05
  confidence = Math.min(0.95, confidence)

  return {
    id: `rec-${Date.now()}-${turbineId}`,
    turbineId,
    component,
    defectType,
    severity: severity as MaintenanceRecommendation["severity"],
    urgency,
    estimatedCost: Math.round(defectKnowledge.estimatedCost * costMultiplier),
    estimatedDuration: Math.round(defectKnowledge.estimatedDuration * durationMultiplier),
    requiredSkills: defectKnowledge.requiredSkills,
    tools: defectKnowledge.tools,
    parts: defectKnowledge.parts,
    procedures: defectKnowledge.procedures,
    safetyNotes: defectKnowledge.safetyNotes,
    preventiveMeasures,
    riskIfDelayed: defectKnowledge.riskIfDelayed,
    confidence,
    generatedAt: new Date().toISOString(),
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: GenerateRecommendationRequest = await request.json()

    if (!body.turbineId || !body.defectType || !body.severity || !body.component) {
      return NextResponse.json(
        { error: "Missing required fields: turbineId, defectType, severity, and component" },
        { status: 400 },
      )
    }

    const recommendation = generateRecommendation(body)

    return NextResponse.json(recommendation)
  } catch (error) {
    console.error("Error generating maintenance recommendation:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function GET() {
  // Return available maintenance knowledge base categories
  const categories = Object.keys(maintenanceKnowledgeBase).map((component) => ({
    component,
    defectTypes: Object.keys(maintenanceKnowledgeBase[component as keyof typeof maintenanceKnowledgeBase]),
  }))

  return NextResponse.json({
    categories,
    totalProcedures: Object.values(maintenanceKnowledgeBase).reduce(
      (total, component) => total + Object.keys(component).length,
      0,
    ),
  })
}
