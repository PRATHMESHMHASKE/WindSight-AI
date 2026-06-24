"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts"
import {
  BarChart3,
  TrendingUp,
  Activity,
  Zap,
  Wind,
  Thermometer,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
} from "lucide-react"

// Mock real-time data generation
const generateRealTimeData = () => ({
  timestamp: new Date().toLocaleTimeString(),
  powerOutput: 2800 + Math.random() * 400 - 200,
  windSpeed: 12 + Math.random() * 4 - 2,
  temperature: 45 + Math.random() * 8 - 4,
  vibrationX: 0.001 + Math.random() * 0.001,
  vibrationY: 0.0008 + Math.random() * 0.0008,
  vibrationZ: 0.0015 + Math.random() * 0.001,
  efficiency: 90 + Math.random() * 10,
  rotorSpeed: 18 + Math.random() * 4 - 2,
})

// Performance comparison data
const performanceComparisonData = [
  { turbine: "WT-001", actual: 95.2, target: 94.0, capacity: 3000 },
  { turbine: "WT-002", actual: 92.7, target: 94.0, capacity: 3000 },
  { turbine: "WT-003", actual: 0, target: 94.0, capacity: 2500 },
  { turbine: "WT-004", actual: 93.5, target: 94.0, capacity: 2300 },
  { turbine: "WT-005", actual: 37.0, target: 94.0, capacity: 2300 },
  { turbine: "WT-006", actual: 96.7, target: 94.0, capacity: 2400 },
]

// Wind rose data
const windRoseData = [
  { direction: "N", frequency: 12, avgSpeed: 8.5 },
  { direction: "NE", frequency: 15, avgSpeed: 9.2 },
  { direction: "E", frequency: 8, avgSpeed: 7.1 },
  { direction: "SE", frequency: 6, avgSpeed: 6.8 },
  { direction: "S", frequency: 10, avgSpeed: 8.9 },
  { direction: "SW", frequency: 18, avgSpeed: 11.2 },
  { direction: "W", frequency: 22, avgSpeed: 12.8 },
  { direction: "NW", frequency: 9, avgSpeed: 9.7 },
]

// Power curve data
const powerCurveData = [
  { windSpeed: 3, theoretical: 0, actual: 0 },
  { windSpeed: 4, theoretical: 150, actual: 140 },
  { windSpeed: 5, theoretical: 400, actual: 380 },
  { windSpeed: 6, theoretical: 750, actual: 720 },
  { windSpeed: 7, theoretical: 1200, actual: 1150 },
  { windSpeed: 8, theoretical: 1750, actual: 1680 },
  { windSpeed: 9, theoretical: 2300, actual: 2200 },
  { windSpeed: 10, theoretical: 2700, actual: 2580 },
  { windSpeed: 11, theoretical: 2900, actual: 2780 },
  { windSpeed: 12, theoretical: 3000, actual: 2850 },
  { windSpeed: 13, theoretical: 3000, actual: 2900 },
  { windSpeed: 14, theoretical: 3000, actual: 2950 },
  { windSpeed: 15, theoretical: 3000, actual: 2980 },
]

// Vibration analysis data
const vibrationAnalysisData = [
  { frequency: 1, amplitude: 0.5, component: "1X" },
  { frequency: 2, amplitude: 0.3, component: "2X" },
  { frequency: 3, amplitude: 0.8, component: "3X" },
  { frequency: 4, amplitude: 0.2, component: "4X" },
  { frequency: 5, amplitude: 0.1, component: "5X" },
  { frequency: 6, amplitude: 0.4, component: "6X" },
  { frequency: 7, amplitude: 0.15, component: "7X" },
  { frequency: 8, amplitude: 0.25, component: "8X" },
]

const COLORS = ["#059669", "#10b981", "#475569", "#f1f5f9", "#be123c"]

export function AdvancedAnalyticsDashboard() {
  const [realTimeData, setRealTimeData] = useState<any[]>([])
  const [isLive, setIsLive] = useState(true)
  const [selectedMetric, setSelectedMetric] = useState("powerOutput")

  // Simulate real-time data updates
  useEffect(() => {
    if (!isLive) return

    const interval = setInterval(() => {
      const newData = generateRealTimeData()
      setRealTimeData((prev) => {
        const updated = [...prev, newData]
        return updated.slice(-50) // Keep last 50 data points
      })
    }, 2000)

    return () => clearInterval(interval)
  }, [isLive])

  const currentData = realTimeData[realTimeData.length - 1]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center">
            <BarChart3 className="h-6 w-6 mr-2 text-primary" />
            Advanced Analytics Dashboard
          </h2>
          <p className="text-muted-foreground">Comprehensive data visualization and performance analysis</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant={isLive ? "default" : "secondary"} className="flex items-center">
            <Activity className="h-3 w-3 mr-1" />
            {isLive ? "Live" : "Paused"}
          </Badge>
          <Button variant="outline" size="sm" onClick={() => setIsLive(!isLive)}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isLive ? "animate-spin" : ""}`} />
            {isLive ? "Pause" : "Resume"}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="realtime" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="realtime">Real-time</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="environmental">Environmental</TabsTrigger>
          <TabsTrigger value="vibration">Vibration</TabsTrigger>
          <TabsTrigger value="comparison">Comparison</TabsTrigger>
        </TabsList>

        <TabsContent value="realtime" className="space-y-6">
          {/* Real-time Metrics */}
          {currentData && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Power Output</CardTitle>
                  <Zap className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{currentData.powerOutput.toFixed(1)} kW</div>
                  <p className="text-xs text-muted-foreground">
                    {((currentData.powerOutput / 3000) * 100).toFixed(1)}% of capacity
                  </p>
                  <Progress value={(currentData.powerOutput / 3000) * 100} className="mt-2" />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Wind Speed</CardTitle>
                  <Wind className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{currentData.windSpeed.toFixed(1)} m/s</div>
                  <p className="text-xs text-muted-foreground">Optimal range: 10-15 m/s</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Temperature</CardTitle>
                  <Thermometer className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{currentData.temperature.toFixed(1)}°C</div>
                  <p className="text-xs text-muted-foreground">Normal operating range</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Efficiency</CardTitle>
                  <TrendingUp className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{currentData.efficiency.toFixed(1)}%</div>
                  <p className="text-xs text-muted-foreground">Above target (94.0%)</p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Real-time Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Multi-Parameter Monitoring</CardTitle>
                <CardDescription>Real-time sensor data streams</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <select
                    value={selectedMetric}
                    onChange={(e) => setSelectedMetric(e.target.value)}
                    className="px-3 py-2 border rounded-md"
                  >
                    <option value="powerOutput">Power Output</option>
                    <option value="windSpeed">Wind Speed</option>
                    <option value="temperature">Temperature</option>
                    <option value="efficiency">Efficiency</option>
                    <option value="rotorSpeed">Rotor Speed</option>
                  </select>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={realTimeData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="timestamp" />
                    <YAxis />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey={selectedMetric}
                      stroke="#059669"
                      strokeWidth={2}
                      dot={false}
                      name={selectedMetric.charAt(0).toUpperCase() + selectedMetric.slice(1)}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Vibration Analysis</CardTitle>
                <CardDescription>3-axis vibration monitoring</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={realTimeData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="timestamp" />
                    <YAxis />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="vibrationX"
                      stroke="#059669"
                      strokeWidth={2}
                      dot={false}
                      name="X-axis"
                    />
                    <Line
                      type="monotone"
                      dataKey="vibrationY"
                      stroke="#10b981"
                      strokeWidth={2}
                      dot={false}
                      name="Y-axis"
                    />
                    <Line
                      type="monotone"
                      dataKey="vibrationZ"
                      stroke="#475569"
                      strokeWidth={2}
                      dot={false}
                      name="Z-axis"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Power vs Wind Correlation */}
          <Card>
            <CardHeader>
              <CardTitle>Power vs Wind Speed Correlation</CardTitle>
              <CardDescription>Real-time power generation efficiency analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <ScatterChart data={realTimeData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="windSpeed" name="Wind Speed" unit=" m/s" />
                  <YAxis dataKey="powerOutput" name="Power Output" unit=" kW" />
                  <Tooltip cursor={{ strokeDasharray: "3 3" }} />
                  <Scatter dataKey="powerOutput" fill="#059669" />
                </ScatterChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Fleet Performance Comparison</CardTitle>
                <CardDescription>Efficiency vs target performance</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={performanceComparisonData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="turbine" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="actual" fill="#059669" name="Actual %" />
                    <Bar dataKey="target" fill="#10b981" name="Target %" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Power Curve Analysis</CardTitle>
                <CardDescription>Theoretical vs actual power output</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={powerCurveData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="windSpeed" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="theoretical" stroke="#475569" strokeWidth={2} name="Theoretical" />
                    <Line type="monotone" dataKey="actual" stroke="#059669" strokeWidth={2} name="Actual" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Performance Radar Chart</CardTitle>
              <CardDescription>Multi-dimensional performance analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <RadarChart
                  data={[
                    { metric: "Power Output", value: 95, fullMark: 100 },
                    { metric: "Efficiency", value: 92, fullMark: 100 },
                    { metric: "Availability", value: 98, fullMark: 100 },
                    { metric: "Reliability", value: 94, fullMark: 100 },
                    { metric: "Maintenance", value: 88, fullMark: 100 },
                    { metric: "Safety", value: 100, fullMark: 100 },
                  ]}
                >
                  <PolarGrid />
                  <PolarAngleAxis dataKey="metric" />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} />
                  <Radar name="Performance" dataKey="value" stroke="#059669" fill="#059669" fillOpacity={0.3} />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="environmental" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Wind Rose Analysis</CardTitle>
                <CardDescription>Wind direction frequency and speed distribution</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={windRoseData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="direction" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="frequency" fill="#059669" name="Frequency %" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Environmental Conditions</CardTitle>
                <CardDescription>Temperature and humidity trends</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={realTimeData.slice(-20)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="timestamp" />
                    <YAxis />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="temperature"
                      stroke="#059669"
                      fill="#059669"
                      fillOpacity={0.6}
                      name="Temperature (°C)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Wind Speed Distribution</CardTitle>
              <CardDescription>Historical wind speed frequency analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={[
                    { range: "0-3", frequency: 5, color: "#be123c" },
                    { range: "3-6", frequency: 15, color: "#f59e0b" },
                    { range: "6-9", frequency: 25, color: "#10b981" },
                    { range: "9-12", frequency: 30, color: "#059669" },
                    { range: "12-15", frequency: 20, color: "#0ea5e9" },
                    { range: "15+", frequency: 5, color: "#8b5cf6" },
                  ]}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="range" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="frequency" fill="#059669" name="Frequency %" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="vibration" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Frequency Spectrum Analysis</CardTitle>
                <CardDescription>Vibration frequency components</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={vibrationAnalysisData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="frequency" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="amplitude" fill="#059669" name="Amplitude" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Vibration Trend Analysis</CardTitle>
                <CardDescription>Long-term vibration monitoring</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={realTimeData.slice(-30)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="timestamp" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="vibrationX" stroke="#059669" strokeWidth={2} name="X-axis" />
                    <Line type="monotone" dataKey="vibrationY" stroke="#10b981" strokeWidth={2} name="Y-axis" />
                    <Line type="monotone" dataKey="vibrationZ" stroke="#475569" strokeWidth={2} name="Z-axis" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Vibration Health Assessment</CardTitle>
              <CardDescription>Component health based on vibration analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-emerald-500" />
                    <div>
                      <div className="font-medium">Main Bearing</div>
                      <div className="text-sm text-muted-foreground">Healthy</div>
                    </div>
                  </div>
                  <Badge variant="default">98%</Badge>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <AlertTriangle className="h-5 w-5 text-yellow-500" />
                    <div>
                      <div className="font-medium">Gearbox</div>
                      <div className="text-sm text-muted-foreground">Monitor</div>
                    </div>
                  </div>
                  <Badge variant="secondary">85%</Badge>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-emerald-500" />
                    <div>
                      <div className="font-medium">Generator</div>
                      <div className="text-sm text-muted-foreground">Healthy</div>
                    </div>
                  </div>
                  <Badge variant="default">96%</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="comparison" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Fleet Performance Matrix</CardTitle>
              <CardDescription>Comprehensive comparison across all turbines</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {performanceComparisonData.map((turbine, idx) => (
                  <div key={idx} className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-3 h-3 rounded-full ${
                          turbine.actual > 90 ? "bg-emerald-500" : turbine.actual > 50 ? "bg-yellow-500" : "bg-red-500"
                        }`}
                      />
                      <span className="font-medium">{turbine.turbine}</span>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Efficiency</div>
                      <div className="font-medium">{turbine.actual.toFixed(1)}%</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">vs Target</div>
                      <div
                        className={`font-medium ${
                          turbine.actual >= turbine.target ? "text-emerald-600" : "text-red-600"
                        }`}
                      >
                        {turbine.actual >= turbine.target ? "+" : ""}
                        {(turbine.actual - turbine.target).toFixed(1)}%
                      </div>
                    </div>
                    <div>
                      <Progress value={turbine.actual} className="mt-1" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Capacity Utilization</CardTitle>
                <CardDescription>Power output distribution across fleet</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={performanceComparisonData.map((t) => ({
                        name: t.turbine,
                        value: (t.actual / 100) * t.capacity,
                      }))}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                      label
                    >
                      {performanceComparisonData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Performance Ranking</CardTitle>
                <CardDescription>Turbines ranked by efficiency</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {performanceComparisonData
                    .sort((a, b) => b.actual - a.actual)
                    .map((turbine, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2 border rounded">
                        <div className="flex items-center space-x-3">
                          <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-medium">
                            {idx + 1}
                          </div>
                          <span className="font-medium">{turbine.turbine}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm">{turbine.actual.toFixed(1)}%</span>
                          <Badge
                            variant={
                              turbine.actual > 90 ? "default" : turbine.actual > 50 ? "secondary" : "destructive"
                            }
                          >
                            {turbine.actual > turbine.target ? "Above" : "Below"} Target
                          </Badge>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
