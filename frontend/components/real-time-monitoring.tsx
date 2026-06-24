"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { Wind, Zap, AlertTriangle, Activity, Pause, Play } from "lucide-react"

interface RealTimeData {
  timestamp: string
  turbineId: number
  powerOutput: number
  windSpeed: number
  temperature: number
  vibration: number
}

export function RealTimeMonitoring() {
  const [isLive, setIsLive] = useState(true)
  const [data, setData] = useState<RealTimeData[]>([])

  // Simulate real-time data updates
  useEffect(() => {
    if (!isLive) return

    const interval = setInterval(() => {
      const newDataPoint: RealTimeData = {
        timestamp: new Date().toLocaleTimeString(),
        turbineId: 1,
        powerOutput: 2800 + Math.random() * 200 - 100,
        windSpeed: 12 + Math.random() * 2 - 1,
        temperature: 45 + Math.random() * 4 - 2,
        vibration: 0.001 + Math.random() * 0.0005,
      }

      setData((prev) => {
        const updated = [...prev, newDataPoint]
        return updated.slice(-20) // Keep last 20 data points
      })
    }, 2000)

    return () => clearInterval(interval)
  }, [isLive])

  const currentData = data[data.length - 1]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Real-Time Monitoring</h2>
          <p className="text-muted-foreground">Live data stream from active turbines</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant={isLive ? "default" : "secondary"} className="flex items-center">
            <Activity className="h-3 w-3 mr-1" />
            {isLive ? "Live" : "Paused"}
          </Badge>
          <Button variant="outline" size="sm" onClick={() => setIsLive(!isLive)}>
            {isLive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
        </div>
      </div>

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
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{currentData.temperature.toFixed(1)}°C</div>
              <p className="text-xs text-muted-foreground">Normal operating range</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Vibration</CardTitle>
              <Activity className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{(currentData.vibration * 1000).toFixed(2)} mm/s</div>
              <p className="text-xs text-muted-foreground">Within normal limits</p>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Power Output Trend</CardTitle>
            <CardDescription>Real-time power generation</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="timestamp" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="powerOutput"
                  stroke="#059669"
                  strokeWidth={2}
                  dot={false}
                  name="Power (kW)"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Wind Speed Correlation</CardTitle>
            <CardDescription>Wind speed vs power output</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="timestamp" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="powerOutput"
                  stroke="#059669"
                  strokeWidth={2}
                  dot={false}
                  name="Power (kW)"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="windSpeed"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={false}
                  name="Wind Speed (m/s)"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>System Status</CardTitle>
          <CardDescription>Current operational status of all monitored systems</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="font-medium">Data Acquisition</span>
              </div>
              <Badge variant="default">Online</Badge>
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="font-medium">ML Processing</span>
              </div>
              <Badge variant="default">Active</Badge>
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="font-medium">Alert System</span>
              </div>
              <Badge variant="default">Monitoring</Badge>
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <span className="font-medium">Database Sync</span>
              </div>
              <Badge variant="secondary">Syncing</Badge>
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="font-medium">API Gateway</span>
              </div>
              <Badge variant="default">Healthy</Badge>
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="font-medium">Notification Service</span>
              </div>
              <Badge variant="default">Ready</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
