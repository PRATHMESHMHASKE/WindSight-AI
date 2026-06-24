"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import {
  Wrench,
  Clock,
  AlertTriangle,
  CheckCircle,
  Calendar,
  DollarSign,
  Users,
  FileText,
  TrendingUp,
  Settings,
} from "lucide-react"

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

// Mock maintenance knowledge base
const maintenanceKnowledgeBase = {
  gearbox_overheating: {
    component: "gearbox",
    procedures: [
      "Shut down turbine immediately",
      "Allow gearbox to cool for minimum 2 hours",
      "Check oil level and quality",
      "Inspect cooling system for blockages",
      "Replace oil filter if contaminated",
      "Test temperature sensors",
      "Restart with continuous monitoring",
    ],
    tools: ["Oil analysis kit", "Temperature gun", "Torque wrench", "Oil pump"],
    parts: ["Gearbox oil", "Oil filter", "Temperature sensor (if faulty)"],
    requiredSkills: ["Hydraulic systems", "Oil analysis", "Temperature diagnostics"],
    safetyNotes: [
      "Ensure turbine is locked out/tagged out",
      "Hot oil hazard - allow cooling time",
      "Use proper PPE including heat-resistant gloves",
    ],
    estimatedCost: 2500,
    estimatedDuration: 8,
    riskIfDelayed: "Catastrophic gearbox failure requiring complete replacement ($150,000+)",
  },
  bearing_wear: {
    component: "bearing",
    procedures: [
      "Schedule maintenance window",
      "Remove turbine from service",
      "Disassemble bearing housing",
      "Inspect bearing condition",
      "Replace worn bearings",
      "Apply proper lubrication",
      "Reassemble and test",
    ],
    tools: ["Bearing puller", "Hydraulic press", "Torque wrench", "Vibration analyzer"],
    parts: ["Main shaft bearing", "Bearing grease", "Seals"],
    requiredSkills: ["Mechanical assembly", "Bearing installation", "Vibration analysis"],
    safetyNotes: [
      "Heavy lifting equipment required",
      "Proper bearing handling to prevent damage",
      "Ensure proper torque specifications",
    ],
    estimatedCost: 8500,
    estimatedDuration: 24,
    riskIfDelayed: "Bearing failure leading to shaft damage and extended downtime",
  },
  blade_imbalance: {
    component: "blade",
    procedures: [
      "Perform blade inspection",
      "Check pitch angle settings",
      "Inspect blade surface for damage",
      "Clean blade surfaces",
      "Adjust pitch angles if needed",
      "Perform balance verification",
      "Test rotation smoothness",
    ],
    tools: ["Pitch angle meter", "Cleaning equipment", "Inspection drone", "Balancing weights"],
    parts: ["Balancing weights", "Pitch motor components (if needed)"],
    requiredSkills: ["Blade inspection", "Pitch system adjustment", "Aerodynamic balancing"],
    safetyNotes: [
      "Work at height safety protocols",
      "Weather conditions must be suitable",
      "Use proper fall protection equipment",
    ],
    estimatedCost: 1200,
    estimatedDuration: 6,
    riskIfDelayed: "Increased vibration leading to structural fatigue and component damage",
  },
  generator_fault: {
    component: "generator",
    procedures: [
      "Electrical isolation of turbine",
      "Test generator windings",
      "Check electrical connections",
      "Inspect slip rings and brushes",
      "Test insulation resistance",
      "Replace faulty components",
      "Perform electrical testing",
    ],
    tools: ["Multimeter", "Insulation tester", "Torque wrench", "Electrical safety equipment"],
    parts: ["Generator brushes", "Electrical connectors", "Insulation materials"],
    requiredSkills: ["Electrical systems", "High voltage safety", "Generator maintenance"],
    safetyNotes: [
      "High voltage hazard - qualified electricians only",
      "Proper lockout/tagout procedures",
      "Use appropriate electrical PPE",
    ],
    estimatedCost: 3200,
    estimatedDuration: 12,
    riskIfDelayed: "Generator failure resulting in complete power loss and potential fire hazard",
  },
}

export function MaintenanceRecommendations() {
  const [recommendations, setRecommendations] = useState<MaintenanceRecommendation[]>([
    {
      id: "rec-001",
      turbineId: 5,
      component: "gearbox",
      defectType: "overheating",
      severity: "critical",
      urgency: "immediate",
      estimatedCost: 2500,
      estimatedDuration: 8,
      requiredSkills: ["Hydraulic systems", "Oil analysis"],
      tools: ["Oil analysis kit", "Temperature gun"],
      parts: ["Gearbox oil", "Oil filter"],
      procedures: maintenanceKnowledgeBase.gearbox_overheating.procedures,
      safetyNotes: maintenanceKnowledgeBase.gearbox_overheating.safetyNotes,
      preventiveMeasures: [
        "Implement monthly oil analysis",
        "Install continuous temperature monitoring",
        "Schedule quarterly cooling system inspection",
      ],
      riskIfDelayed: maintenanceKnowledgeBase.gearbox_overheating.riskIfDelayed,
      confidence: 0.92,
      generatedAt: new Date().toISOString(),
    },
    {
      id: "rec-002",
      turbineId: 1,
      component: "bearing",
      defectType: "wear",
      severity: "medium",
      urgency: "within_month",
      estimatedCost: 8500,
      estimatedDuration: 24,
      requiredSkills: ["Mechanical assembly", "Bearing installation"],
      tools: ["Bearing puller", "Hydraulic press"],
      parts: ["Main shaft bearing", "Bearing grease"],
      procedures: maintenanceKnowledgeBase.bearing_wear.procedures,
      safetyNotes: maintenanceKnowledgeBase.bearing_wear.safetyNotes,
      preventiveMeasures: [
        "Implement vibration monitoring",
        "Regular lubrication schedule",
        "Quarterly bearing inspection",
      ],
      riskIfDelayed: maintenanceKnowledgeBase.bearing_wear.riskIfDelayed,
      confidence: 0.78,
      generatedAt: new Date().toISOString(),
    },
  ])

  const [selectedRecommendation, setSelectedRecommendation] = useState<MaintenanceRecommendation | null>(null)

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "immediate":
        return "bg-red-500"
      case "within_week":
        return "bg-orange-500"
      case "within_month":
        return "bg-yellow-500"
      case "scheduled":
        return "bg-green-500"
      default:
        return "bg-gray-500"
    }
  }

  const getSeverityVariant = (severity: string) => {
    switch (severity) {
      case "critical":
        return "destructive"
      case "high":
        return "destructive"
      case "medium":
        return "secondary"
      case "low":
        return "default"
      default:
        return "outline"
    }
  }

  const totalEstimatedCost = recommendations.reduce((sum, rec) => sum + rec.estimatedCost, 0)
  const criticalRecommendations = recommendations.filter((rec) => rec.severity === "critical").length
  const immediateActions = recommendations.filter((rec) => rec.urgency === "immediate").length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center">
            <Wrench className="h-6 w-6 mr-2 text-primary" />
            Maintenance Recommendations
          </h2>
          <p className="text-muted-foreground">AI-powered maintenance guidance and procedures</p>
        </div>
        <Button variant="outline">
          <Settings className="h-4 w-4 mr-2" />
          Configure Rules
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Recommendations</CardTitle>
            <FileText className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{recommendations.length}</div>
            <p className="text-xs text-muted-foreground">Across all turbines</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Issues</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{criticalRecommendations}</div>
            <p className="text-xs text-muted-foreground">Require immediate attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Immediate Actions</CardTitle>
            <Clock className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{immediateActions}</div>
            <p className="text-xs text-muted-foreground">Within 24 hours</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Estimated Cost</CardTitle>
            <DollarSign className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalEstimatedCost.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Total maintenance budget</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="recommendations" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
          <TabsTrigger value="procedures">Procedures</TabsTrigger>
          <TabsTrigger value="knowledge">Knowledge Base</TabsTrigger>
        </TabsList>

        <TabsContent value="recommendations" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recommendations List */}
            <Card>
              <CardHeader>
                <CardTitle>Active Recommendations</CardTitle>
                <CardDescription>Prioritized maintenance actions based on ML analysis</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {recommendations.map((rec) => (
                  <Card
                    key={rec.id}
                    className={`cursor-pointer transition-all hover:shadow-md ${
                      selectedRecommendation?.id === rec.id ? "ring-2 ring-primary" : ""
                    }`}
                    onClick={() => setSelectedRecommendation(rec)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div className={`w-3 h-3 rounded-full ${getUrgencyColor(rec.urgency)}`} />
                          <CardTitle className="text-base">
                            WT-{rec.turbineId.toString().padStart(3, "0")} - {rec.component}
                          </CardTitle>
                        </div>
                        <Badge variant={getSeverityVariant(rec.severity)}>{rec.severity}</Badge>
                      </div>
                      <CardDescription className="capitalize">
                        {rec.defectType.replace("_", " ")} - {rec.urgency.replace("_", " ")}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Cost:</span>
                          <span className="font-medium ml-1">${rec.estimatedCost.toLocaleString()}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Duration:</span>
                          <span className="font-medium ml-1">{rec.estimatedDuration}h</span>
                        </div>
                      </div>
                      <div className="mt-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Confidence</span>
                          <span>{Math.round(rec.confidence * 100)}%</span>
                        </div>
                        <Progress value={rec.confidence * 100} className="mt-1 h-1" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </CardContent>
            </Card>

            {/* Detailed View */}
            <Card>
              <CardHeader>
                <CardTitle>Recommendation Details</CardTitle>
                <CardDescription>
                  {selectedRecommendation
                    ? `Detailed guidance for ${selectedRecommendation.component} maintenance`
                    : "Select a recommendation to view details"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {selectedRecommendation ? (
                  <div className="space-y-6">
                    {/* Overview */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium">Risk Assessment</h4>
                        <Badge variant={getSeverityVariant(selectedRecommendation.severity)}>
                          {selectedRecommendation.severity} severity
                        </Badge>
                      </div>
                      <Alert
                        className={
                          selectedRecommendation.severity === "critical"
                            ? "border-red-200"
                            : selectedRecommendation.severity === "high"
                              ? "border-orange-200"
                              : "border-yellow-200"
                        }
                      >
                        <AlertTriangle className="h-4 w-4" />
                        <AlertTitle>Risk if Delayed</AlertTitle>
                        <AlertDescription>{selectedRecommendation.riskIfDelayed}</AlertDescription>
                      </Alert>
                    </div>

                    <Separator />

                    {/* Resource Requirements */}
                    <div className="space-y-3">
                      <h4 className="font-medium flex items-center">
                        <Users className="h-4 w-4 mr-2" />
                        Resource Requirements
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h5 className="text-sm font-medium mb-2">Required Skills</h5>
                          <div className="flex flex-wrap gap-1">
                            {selectedRecommendation.requiredSkills.map((skill, idx) => (
                              <Badge key={idx} variant="outline" className="text-xs">
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h5 className="text-sm font-medium mb-2">Estimated Resources</h5>
                          <div className="space-y-1 text-sm">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Duration:</span>
                              <span>{selectedRecommendation.estimatedDuration} hours</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Cost:</span>
                              <span>${selectedRecommendation.estimatedCost.toLocaleString()}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    {/* Tools and Parts */}
                    <div className="space-y-3">
                      <h4 className="font-medium">Required Tools & Parts</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h5 className="text-sm font-medium mb-2">Tools</h5>
                          <ul className="text-sm space-y-1">
                            {selectedRecommendation.tools.map((tool, idx) => (
                              <li key={idx} className="flex items-center">
                                <div className="w-1 h-1 bg-primary rounded-full mr-2" />
                                {tool}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h5 className="text-sm font-medium mb-2">Parts</h5>
                          <ul className="text-sm space-y-1">
                            {selectedRecommendation.parts.map((part, idx) => (
                              <li key={idx} className="flex items-center">
                                <div className="w-1 h-1 bg-primary rounded-full mr-2" />
                                {part}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    {/* Safety Notes */}
                    <div className="space-y-3">
                      <h4 className="font-medium text-red-600">Safety Considerations</h4>
                      <div className="space-y-2">
                        {selectedRecommendation.safetyNotes.map((note, idx) => (
                          <Alert key={idx} className="border-red-200">
                            <AlertTriangle className="h-4 w-4" />
                            <AlertDescription className="text-red-700">{note}</AlertDescription>
                          </Alert>
                        ))}
                      </div>
                    </div>

                    <Separator />

                    {/* Preventive Measures */}
                    <div className="space-y-3">
                      <h4 className="font-medium flex items-center">
                        <TrendingUp className="h-4 w-4 mr-2" />
                        Future Prevention
                      </h4>
                      <ul className="text-sm space-y-1">
                        {selectedRecommendation.preventiveMeasures.map((measure, idx) => (
                          <li key={idx} className="flex items-center">
                            <CheckCircle className="h-3 w-3 text-green-500 mr-2 flex-shrink-0" />
                            {measure}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex justify-between items-center pt-4 border-t">
                      <span className="text-xs text-muted-foreground">
                        Generated: {new Date(selectedRecommendation.generatedAt).toLocaleString()}
                      </span>
                      <Button>
                        <Calendar className="h-4 w-4 mr-2" />
                        Schedule Maintenance
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <Wrench className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Select a recommendation from the list to view detailed guidance</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="procedures" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Maintenance Procedures</CardTitle>
              <CardDescription>Step-by-step procedures for common maintenance tasks</CardDescription>
            </CardHeader>
            <CardContent>
              {selectedRecommendation ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">
                      {selectedRecommendation.component.charAt(0).toUpperCase() +
                        selectedRecommendation.component.slice(1)}{" "}
                      {selectedRecommendation.defectType.replace("_", " ")} Procedure
                    </h4>
                    <Badge variant="outline">{selectedRecommendation.procedures.length} steps</Badge>
                  </div>

                  <div className="space-y-3">
                    {selectedRecommendation.procedures.map((step, idx) => (
                      <div key={idx} className="flex items-start space-x-3 p-3 border rounded-lg">
                        <div className="flex-shrink-0 w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-medium">
                          {idx + 1}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm">{step}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <Alert>
                    <CheckCircle className="h-4 w-4" />
                    <AlertTitle>Completion Checklist</AlertTitle>
                    <AlertDescription>
                      <ul className="mt-2 space-y-1 text-sm">
                        <li>• All safety protocols followed</li>
                        <li>• Quality checks completed</li>
                        <li>• Documentation updated</li>
                        <li>• System tested and verified</li>
                      </ul>
                    </AlertDescription>
                  </Alert>
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Select a recommendation to view detailed procedures</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="knowledge" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Maintenance Knowledge Base</CardTitle>
              <CardDescription>Comprehensive database of maintenance procedures and best practices</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(maintenanceKnowledgeBase).map(([key, knowledge]) => (
                  <Card key={key} className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardHeader>
                      <CardTitle className="text-base capitalize">
                        {knowledge.component} - {key.replace("_", " ")}
                      </CardTitle>
                      <CardDescription>
                        {knowledge.procedures.length} procedures • {knowledge.tools.length} tools required
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Est. Cost:</span>
                          <span className="font-medium">${knowledge.estimatedCost.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Duration:</span>
                          <span className="font-medium">{knowledge.estimatedDuration}h</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Skills:</span>
                          <span className="font-medium">{knowledge.requiredSkills.length} required</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
