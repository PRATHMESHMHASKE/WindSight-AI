"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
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
} from "recharts"
import {
  Wind,
  Zap,
  AlertTriangle,
  CheckCircle,
  Settings,
  TrendingUp,
  Activity,
  RotateCcw,
  ArrowLeft,
} from "lucide-react"

interface TurbineDetailViewProps {
  turbineId: number
  onBack: () => void
}

// Mock historical data for charts
const powerOutputData = [
  { time: "00:00", power: 2800, wind: 12.1 },
  { time: "04:00", power: 2650, wind: 11.8 },
  { time: "08:00", power: 2900, wind: 12.8 },
  { time: "12:00", power: 2750, wind: 12.2 },
  { time: "16:00", power: 2850, wind: 12.5 },
  { time: "20:00", power: 2700, wind: 11.9 },
]

const vibrationData = [
  { time: "00:00", x: 0.0012, y: 0.0008, z: 0.0015 },
  { time: "04:00", x: 0.0011, y: 0.0009, z: 0.0014 },
  { time: "08:00", x: 0.0013, y: 0.0007, z: 0.0016 },
  { time: "12:00", x: 0.001, y: 0.0008, z: 0.0013 },
  { time: "16:00", x: 0.0012, y: 0.0008, z: 0.0015 },
  { time: "20:00", x: 0.0011, y: 0.0009, z: 0.0014 },
]

const temperatureData = [
  { time: "00:00", nacelle: 44.8, gearbox: 51.3, generator: 47.9 },
  { time: "04:00", nacelle: 45.1, gearbox: 51.8, generator: 48.2 },
  { time: "08:00", nacelle: 46.1, gearbox: 53.2, generator: 49.5 },
  { time: "12:00", nacelle: 45.8, gearbox: 52.7, generator: 49.1 },
  { time: "16:00", nacelle: 45.3, gearbox: 52.1, generator: 48.7 },
  { time: "20:00", nacelle: 44.9, gearbox: 51.5, generator: 48.3 },
]

const efficiencyData = [
  { component: "Rotor", efficiency: 96.2, target: 95.0 },
  { component: "Gearbox", efficiency: 94.8, target: 95.0 },
  { component: "Generator", efficiency: 97.1, target: 96.0 },
  { component: "Power Electronics", efficiency: 98.3, target: 98.0 },
  { component: "Overall", efficiency: 95.0, target: 94.0 },
]

export function TurbineDetailView({ turbineId, onBack }: TurbineDetailViewProps) {
  const [selectedTimeRange, setSelectedTimeRange] = useState("24h")

  // Mock turbine data - in production this would be fetched based on turbineId
  const turbine = {
    id: turbineId,
    name: `WT-${turbineId.toString().padStart(3, "0")}`,
    location: "North Field Alpha",
    model: "Vestas V90-3.0",
    capacity: 3000,
    status: "operational",
    powerOutput: 2850.5,
    windSpeed: 12.5,
    windDirection: 245,
    rotorSpeed: 18.2,
    nacelle: { temperature: 45.3, yawAngle: 245.2 },
    gearbox: { temperature: 52.1, oilPressure: 2.8 },
    generator: { temperature: 48.7, voltage: 690 },
    blade: { pitchAngle: 8.5, iceDetection: false },
    vibration: { x: 0.0012, y: 0.0008, z: 0.0015 },
    efficiency: 95.0,
    operatingHours: 8760,
    lastMaintenance: "2024-01-15",
    nextMaintenance: "2024-04-15",
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Overview
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">{turbine.name}</h1>
            <p className="text-muted-foreground">
              {turbine.location} • {turbine.model}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant={turbine.status === "operational" ? "default" : "destructive"}>
            {turbine.status === "operational" ? (
              <CheckCircle className="h-3 w-3 mr-1" />
            ) : (
              <AlertTriangle className="h-3 w-3 mr-1" />
            )}
            {turbine.status}
          </Badge>
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4 mr-2" />
            Configure
          </Button>
        </div>
      </div>

      {/* Real-time Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Power Output</CardTitle>
            <Zap className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{turbine.powerOutput.toFixed(1)} kW</div>
            <p className="text-xs text-muted-foreground">
              {((turbine.powerOutput / turbine.capacity) * 100).toFixed(1)}% of capacity
            </p>
            <Progress value={(turbine.powerOutput / turbine.capacity) * 100} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Wind Speed</CardTitle>
            <Wind className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{turbine.windSpeed.toFixed(1)} m/s</div>
            <p className="text-xs text-muted-foreground">Direction: {turbine.windDirection}°</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rotor Speed</CardTitle>
            <RotateCcw className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{turbine.rotorSpeed.toFixed(1)} RPM</div>
            <p className="text-xs text-muted-foreground">Pitch: {turbine.blade.pitchAngle}°</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Efficiency</CardTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{turbine.efficiency.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">Above target (94.0%)</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="performance" className="space-y-6">
        <div className="flex items-center justify-between">
          <TabsList className="grid w-full max-w-md grid-cols-4">
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="health">Health</TabsTrigger>
            <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground">Time Range:</span>
            <Button
              variant={selectedTimeRange === "24h" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedTimeRange("24h")}
            >
              24h
            </Button>
            <Button
              variant={selectedTimeRange === "7d" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedTimeRange("7d")}
            >
              7d
            </Button>
            <Button
              variant={selectedTimeRange === "30d" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedTimeRange("30d")}
            >
              30d
            </Button>
          </div>
        </div>

        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Power Output & Wind Speed</CardTitle>
                <CardDescription>Real-time power generation vs wind conditions</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={powerOutputData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="power"
                      stroke="#059669"
                      strokeWidth={2}
                      name="Power (kW)"
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="wind"
                      stroke="#10b981"
                      strokeWidth={2}
                      name="Wind Speed (m/s)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Component Efficiency</CardTitle>
                <CardDescription>Performance vs target efficiency</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={efficiencyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="component" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="efficiency" fill="#059669" name="Current %" />
                    <Bar dataKey="target" fill="#10b981" name="Target %" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Temperature Monitoring</CardTitle>
              <CardDescription>Critical component temperatures over time</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={temperatureData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="nacelle"
                    stackId="1"
                    stroke="#059669"
                    fill="#059669"
                    fillOpacity={0.6}
                    name="Nacelle (°C)"
                  />
                  <Area
                    type="monotone"
                    dataKey="gearbox"
                    stackId="2"
                    stroke="#10b981"
                    fill="#10b981"
                    fillOpacity={0.6}
                    name="Gearbox (°C)"
                  />
                  <Area
                    type="monotone"
                    dataKey="generator"
                    stackId="3"
                    stroke="#475569"
                    fill="#475569"
                    fillOpacity={0.6}
                    name="Generator (°C)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="health" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Vibration Analysis</CardTitle>
                <CardDescription>Multi-axis vibration monitoring</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={vibrationData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="x" stroke="#059669" strokeWidth={2} name="X-axis" />
                    <Line type="monotone" dataKey="y" stroke="#10b981" strokeWidth={2} name="Y-axis" />
                    <Line type="monotone" dataKey="z" stroke="#475569" strokeWidth={2} name="Z-axis" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Component Health Status</CardTitle>
                <CardDescription>Real-time health indicators</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 rounded-full bg-emerald-500" />
                    <span className="font-medium">Main Bearing</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">Healthy</div>
                    <div className="text-xs text-muted-foreground">98% confidence</div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 rounded-full bg-yellow-500" />
                    <span className="font-medium">Gearbox</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">Monitor</div>
                    <div className="text-xs text-muted-foreground">85% confidence</div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 rounded-full bg-emerald-500" />
                    <span className="font-medium">Generator</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">Healthy</div>
                    <div className="text-xs text-muted-foreground">96% confidence</div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 rounded-full bg-emerald-500" />
                    <span className="font-medium">Blade System</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">Healthy</div>
                    <div className="text-xs text-muted-foreground">94% confidence</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>System Diagnostics</CardTitle>
              <CardDescription>Detailed component parameters</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-3">
                  <h4 className="font-medium text-sm text-muted-foreground">NACELLE</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Temperature</span>
                      <span className="text-sm font-medium">{turbine.nacelle.temperature}°C</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Yaw Angle</span>
                      <span className="text-sm font-medium">{turbine.nacelle.yawAngle}°</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium text-sm text-muted-foreground">GEARBOX</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Temperature</span>
                      <span className="text-sm font-medium">{turbine.gearbox.temperature}°C</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Oil Pressure</span>
                      <span className="text-sm font-medium">{turbine.gearbox.oilPressure} bar</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium text-sm text-muted-foreground">GENERATOR</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Temperature</span>
                      <span className="text-sm font-medium">{turbine.generator.temperature}°C</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Voltage</span>
                      <span className="text-sm font-medium">{turbine.generator.voltage}V</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="maintenance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Maintenance Schedule</CardTitle>
                <CardDescription>Upcoming and recent maintenance activities</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert>
                  <Settings className="h-4 w-4" />
                  <AlertTitle>Next Scheduled Maintenance</AlertTitle>
                  <AlertDescription>
                    Quarterly inspection and blade cleaning scheduled for {turbine.nextMaintenance}
                    <div className="mt-2">
                      <Badge variant="outline">Preventive</Badge>
                    </div>
                  </AlertDescription>
                </Alert>

                <div className="space-y-3">
                  <h4 className="font-medium">Recent Activities</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-2 border rounded">
                      <div>
                        <div className="text-sm font-medium">Gearbox Oil Change</div>
                        <div className="text-xs text-muted-foreground">{turbine.lastMaintenance}</div>
                      </div>
                      <Badge variant="default">Completed</Badge>
                    </div>
                    <div className="flex items-center justify-between p-2 border rounded">
                      <div>
                        <div className="text-sm font-medium">Brake System Inspection</div>
                        <div className="text-xs text-muted-foreground">2024-01-10</div>
                      </div>
                      <Badge variant="default">Completed</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Operating Statistics</CardTitle>
                <CardDescription>Lifetime performance metrics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Operating Hours</p>
                    <p className="text-2xl font-bold">{turbine.operatingHours.toLocaleString()}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Availability</p>
                    <p className="text-2xl font-bold">97.8%</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Energy Generated</p>
                    <p className="text-2xl font-bold">24.5 GWh</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Capacity Factor</p>
                    <p className="text-2xl font-bold">42.3%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Predictive Analytics</CardTitle>
              <CardDescription>ML-powered insights and predictions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <TrendingUp className="h-4 w-4" />
                <AlertTitle>Performance Prediction</AlertTitle>
                <AlertDescription>
                  Based on current weather forecasts, expected power output for next 7 days: 18.2 MWh
                  <div className="mt-2">
                    <Badge variant="outline">87% confidence</Badge>
                  </div>
                </AlertDescription>
              </Alert>

              <Alert>
                <Activity className="h-4 w-4" />
                <AlertTitle>Health Trend Analysis</AlertTitle>
                <AlertDescription>
                  Gearbox temperature trending upward. Recommend monitoring oil quality and scheduling inspection within
                  30 days.
                  <div className="mt-2">
                    <Badge variant="secondary">Medium Priority</Badge>
                  </div>
                </AlertDescription>
              </Alert>

              <Alert>
                <CheckCircle className="h-4 w-4" />
                <AlertTitle>Optimization Opportunity</AlertTitle>
                <AlertDescription>
                  Blade pitch angle optimization could improve efficiency by 2.1% under current wind conditions.
                  <div className="mt-2">
                    <Badge variant="default">Actionable</Badge>
                  </div>
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
