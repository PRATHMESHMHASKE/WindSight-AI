"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Brain, TrendingUp, AlertTriangle, Calendar, RefreshCw } from "lucide-react"

interface MLPrediction {
  type: "defect" | "maintenance" | "performance"
  turbineId: number
  confidence: number
  timestamp: string
  data: any
}

export function MLPredictionsPanel() {
  const [predictions, setPredictions] = useState<MLPrediction[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedTurbine, setSelectedTurbine] = useState(1)

  const runDefectPrediction = async () => {
    setLoading(true)
    try {
     const response = await fetch("http://127.0.0.1:5000/api/predict", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    temperature: 70,
    vibration: 5.0,
    wind_speed: 25,
    rpm: 1800,
    power_output: 400,
  }),
})

      const result = await response.json()
      alert(result.prediction)

      setPredictions((prev) => [
        ...prev.filter((p) => !(p.type === "defect" && p.turbineId === selectedTurbine)),
        {
          type: "defect",
          turbineId: selectedTurbine,
          confidence: result.confidence,
          timestamp: result.timestamp,
          data: result,
        },
      ])
    } catch (error) {
      console.error("Error running defect prediction:", error)
    } finally {
      setLoading(false)
    }
  }

  const runMaintenancePrediction = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/ml/predict-maintenance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          turbineId: selectedTurbine,
          operatingHours: 8760,
          lastMaintenanceDate: "2024-01-15",
          sensorData: {
            temperature: 45.3,
            vibration: { x: 0.0012, y: 0.0008, z: 0.0015 },
            powerOutput: 2850.5,
            efficiency: 95.0,
          },
          historicalData: {
            averageTemperature: 44.2,
            averageVibration: 0.0011,
            averageEfficiency: 94.5,
          },
        }),
      })

      const result = await response.json()

      setPredictions((prev) => [
        ...prev.filter((p) => !(p.type === "maintenance" && p.turbineId === selectedTurbine)),
        {
          type: "maintenance",
          turbineId: selectedTurbine,
          confidence: result.confidence,
          timestamp: result.timestamp,
          data: result,
        },
      ])
    } catch (error) {
      console.error("Error running maintenance prediction:", error)
    } finally {
      setLoading(false)
    }
  }

  const runPerformanceForecast = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/ml/performance-forecast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          turbineId: selectedTurbine,
          forecastDays: 7,
          currentConditions: {
            windSpeed: 12.5,
            temperature: 15.2,
            humidity: 65,
            pressure: 1013,
          },
          turbineSpecs: {
            capacity: 3000,
            cutInSpeed: 3,
            cutOutSpeed: 25,
            ratedSpeed: 12,
          },
        }),
      })

      const result = await response.json()

      setPredictions((prev) => [
        ...prev.filter((p) => !(p.type === "performance" && p.turbineId === selectedTurbine)),
        {
          type: "performance",
          turbineId: selectedTurbine,
          confidence: result.confidence,
          timestamp: result.timestamp,
          data: result,
        },
      ])
    } catch (error) {
      console.error("Error running performance forecast:", error)
    } finally {
      setLoading(false)
    }
  }

  const defectPrediction = predictions.find((p) => p.type === "defect" && p.turbineId === selectedTurbine)
  const maintenancePrediction = predictions.find((p) => p.type === "maintenance" && p.turbineId === selectedTurbine)
  const performanceForecast = predictions.find((p) => p.type === "performance" && p.turbineId === selectedTurbine)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center">
            <Brain className="h-6 w-6 mr-2 text-primary" />
            ML Predictions & Analytics
          </h2>
          <p className="text-muted-foreground">AI-powered insights for predictive maintenance</p>
        </div>
        <div className="flex items-center space-x-2">
          <select
            value={selectedTurbine}
            onChange={(e) => setSelectedTurbine(Number(e.target.value))}
            className="px-3 py-2 border rounded-md"
          >
            <option value={1}>WT-001</option>
            <option value={2}>WT-002</option>
            <option value={3}>WT-003</option>
            <option value={4}>WT-004</option>
            <option value={5}>WT-005</option>
            <option value={6}>WT-006</option>
          </select>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              runDefectPrediction()
              runMaintenancePrediction()
              runPerformanceForecast()
            }}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Run All Predictions
          </Button>
        </div>
      </div>

      <Tabs defaultValue="defect" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="defect">Defect Detection</TabsTrigger>
          <TabsTrigger value="maintenance">Maintenance Prediction</TabsTrigger>
          <TabsTrigger value="performance">Performance Forecast</TabsTrigger>
        </TabsList>

        <TabsContent value="defect" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center">
                  <AlertTriangle className="h-5 w-5 mr-2" />
                  Defect Detection Analysis
                </span>
                <Button variant="outline" size="sm" onClick={runDefectPrediction} disabled={loading}>
                  <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
                  Analyze
                </Button>
              </CardTitle>
              <CardDescription>Real-time anomaly detection using sensor data</CardDescription>
            </CardHeader>
            <CardContent>
              {defectPrediction ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div
                        className={`w-3 h-3 rounded-full ${
                          defectPrediction.data.hasDefect ? "bg-red-500" : "bg-emerald-500"
                        }`}
                      />
                      <span className="font-medium">
                        {defectPrediction.data.hasDefect ? "Defect Detected" : "System Healthy"}
                      </span>
                    </div>
                    <Badge variant={defectPrediction.data.hasDefect ? "destructive" : "default"}>
                      {Math.round(defectPrediction.confidence * 100)}% confidence
                    </Badge>
                  </div>

                  {defectPrediction.data.hasDefect && (
                    <Alert className="border-red-200">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertTitle>
                        {defectPrediction.data.defectType} - {defectPrediction.data.affectedComponent}
                      </AlertTitle>
                      <AlertDescription>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span>Severity:</span>
                            <Badge
                              variant={
                                defectPrediction.data.severity === "critical"
                                  ? "destructive"
                                  : defectPrediction.data.severity === "high"
                                    ? "destructive"
                                    : defectPrediction.data.severity === "medium"
                                      ? "secondary"
                                      : "default"
                              }
                            >
                              {defectPrediction.data.severity}
                            </Badge>
                          </div>
                          <div className="mt-3">
                            <h4 className="font-medium mb-2">Recommendations:</h4>
                            <ul className="list-disc list-inside space-y-1 text-sm">
                              {defectPrediction.data.recommendations.map((rec: string, idx: number) => (
                                <li key={idx}>{rec}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </AlertDescription>
                    </Alert>
                  )}

                  <div className="text-xs text-muted-foreground">
                    Last updated: {new Date(defectPrediction.timestamp).toLocaleString()}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">Click "Analyze" to run defect detection</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="maintenance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center">
                  <Calendar className="h-5 w-5 mr-2" />
                  Maintenance Prediction
                </span>
                <Button variant="outline" size="sm" onClick={runMaintenancePrediction} disabled={loading}>
                  <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
                  Predict
                </Button>
              </CardTitle>
              <CardDescription>Predictive maintenance scheduling based on operational data</CardDescription>
            </CardHeader>
            <CardContent>
              {maintenancePrediction ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <h4 className="font-medium">Next Maintenance</h4>
                      <p className="text-2xl font-bold">{maintenancePrediction.data.daysUntilMaintenance} days</p>
                      <p className="text-sm text-muted-foreground">
                        {maintenancePrediction.data.predictedMaintenanceDate}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-medium">Priority Level</h4>
                      <Badge
                        variant={
                          maintenancePrediction.data.priority === "critical"
                            ? "destructive"
                            : maintenancePrediction.data.priority === "high"
                              ? "destructive"
                              : maintenancePrediction.data.priority === "medium"
                                ? "secondary"
                                : "default"
                        }
                      >
                        {maintenancePrediction.data.priority}
                      </Badge>
                      <p className="text-sm text-muted-foreground">
                        {maintenancePrediction.data.maintenanceType} maintenance
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <h4 className="font-medium">Estimated Cost</h4>
                      <p className="text-lg font-semibold">
                        ${maintenancePrediction.data.estimatedCost.toLocaleString()}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-medium">Estimated Downtime</h4>
                      <p className="text-lg font-semibold">{maintenancePrediction.data.estimatedDowntime} hours</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-medium">Affected Components</h4>
                    <div className="flex flex-wrap gap-2">
                      {maintenancePrediction.data.affectedComponents.map((component: string, idx: number) => (
                        <Badge key={idx} variant="outline">
                          {component}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {maintenancePrediction.data.riskFactors.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="font-medium">Risk Factors</h4>
                      <ul className="list-disc list-inside space-y-1 text-sm">
                        {maintenancePrediction.data.riskFactors.map((factor: string, idx: number) => (
                          <li key={idx}>{factor}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="space-y-2">
                    <h4 className="font-medium">Recommendations</h4>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      {maintenancePrediction.data.recommendations.map((rec: string, idx: number) => (
                        <li key={idx}>{rec}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      Confidence: {Math.round(maintenancePrediction.confidence * 100)}%
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Generated: {new Date(maintenancePrediction.timestamp).toLocaleString()}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  Click "Predict" to generate maintenance forecast
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2" />
                  Performance Forecast
                </span>
                <Button variant="outline" size="sm" onClick={runPerformanceForecast} disabled={loading}>
                  <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
                  Forecast
                </Button>
              </CardTitle>
              <CardDescription>7-day performance prediction based on weather forecast</CardDescription>
            </CardHeader>
            <CardContent>
              {performanceForecast ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <h4 className="font-medium">Total Energy</h4>
                      <p className="text-2xl font-bold">{performanceForecast.data.summary.totalEnergyGeneration} MWh</p>
                      <p className="text-sm text-muted-foreground">Next 7 days</p>
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-medium">Avg Efficiency</h4>
                      <p className="text-2xl font-bold">{performanceForecast.data.summary.averageEfficiency}%</p>
                      <Progress value={performanceForecast.data.summary.averageEfficiency} className="mt-1" />
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-medium">Operating Hours</h4>
                      <p className="text-2xl font-bold">{performanceForecast.data.summary.totalOperatingHours}h</p>
                      <p className="text-sm text-muted-foreground">
                        {Math.round((performanceForecast.data.summary.totalOperatingHours / 168) * 100)}% uptime
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-medium">Daily Forecast</h4>
                    <div className="space-y-2">
                      {performanceForecast.data.predictions.slice(0, 7).map((day: any, idx: number) => (
                        <div key={idx} className="flex items-center justify-between p-2 border rounded">
                          <div className="flex items-center space-x-3">
                            <span className="text-sm font-medium">{day.date}</span>
                            <span className="text-xs text-muted-foreground">
                              {day.weatherConditions.windSpeed}m/s, {day.weatherConditions.temperature}°C
                            </span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm">{day.expectedPowerOutput}kW</span>
                            <Badge variant={day.expectedEfficiency > 80 ? "default" : "secondary"}>
                              {day.expectedEfficiency}%
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-medium">Recommendations</h4>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      {performanceForecast.data.recommendations.map((rec: string, idx: number) => (
                        <li key={idx}>{rec}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      Forecast confidence: {Math.round(performanceForecast.confidence * 100)}%
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Generated: {new Date(performanceForecast.timestamp).toLocaleString()}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  Click "Forecast" to generate performance prediction
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
