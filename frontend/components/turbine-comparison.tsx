"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
} from "recharts"
import { GitCompareArrows, X, Info } from "lucide-react"

interface Turbine {
  id: number
  name: string
  location: string
  status: string
  powerOutput: number
  capacity: number
  windSpeed: number
  temperature: number
  efficiency: number
  lastMaintenance: string
}

interface TurbineComparisonProps {
  turbineData: Turbine[]
}

const COLORS = ["#059669", "#10b981", "#34d399", "#6ee7b7"]

export function TurbineComparison({ turbineData }: TurbineComparisonProps) {
  const [selected, setSelected] = useState<number[]>([])

  const toggleSelect = (id: number) => {
    setSelected((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length < 3
        ? [...prev, id]
        : prev
    )
  }

  const selectedTurbines = turbineData.filter((t) => selected.includes(t.id))

  const barData = [
    {
      metric: "Power Output (kW)",
      ...Object.fromEntries(selectedTurbines.map((t) => [t.name, t.powerOutput])),
    },
    {
      metric: "Efficiency (%)",
      ...Object.fromEntries(selectedTurbines.map((t) => [t.name, t.efficiency])),
    },
    {
      metric: "Wind Speed (m/s)",
      ...Object.fromEntries(selectedTurbines.map((t) => [t.name, t.windSpeed])),
    },
    {
      metric: "Temperature (°C)",
      ...Object.fromEntries(selectedTurbines.map((t) => [t.name, t.temperature])),
    },
  ]

  const radarData = [
    { subject: "Power", fullMark: 100 },
    { subject: "Efficiency", fullMark: 100 },
    { subject: "Wind Speed", fullMark: 20 },
    { subject: "Uptime", fullMark: 100 },
    { subject: "Health", fullMark: 100 },
  ].map((d) => ({
    ...d,
    ...Object.fromEntries(
      selectedTurbines.map((t) => [
        t.name,
        d.subject === "Power"
          ? (t.powerOutput / t.capacity) * 100
          : d.subject === "Efficiency"
          ? t.efficiency
          : d.subject === "Wind Speed"
          ? (t.windSpeed / 20) * 100
          : d.subject === "Uptime"
          ? t.status === "operational" ? 98 : t.status === "maintenance" ? 30 : 15
          : 100 - (t.temperature - 40) * 2,
      ])
    ),
  }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <GitCompareArrows className="h-6 w-6 text-primary" />
            Turbine Comparison
          </h2>
          <p className="text-muted-foreground">Select up to 3 turbines to compare side-by-side</p>
        </div>
        {selected.length > 0 && (
          <Button variant="outline" size="sm" onClick={() => setSelected([])}>
            <X className="h-4 w-4 mr-1" /> Clear Selection
          </Button>
        )}
      </div>

      {/* Selection grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {turbineData.map((turbine) => {
          const isSelected = selected.includes(turbine.id)
          const isDisabled = !isSelected && selected.length >= 3
          return (
            <Card
              key={turbine.id}
              className={`cursor-pointer transition-all border-2 ${
                isSelected
                  ? "border-primary bg-primary/5"
                  : isDisabled
                  ? "opacity-40 cursor-not-allowed border-transparent"
                  : "border-transparent hover:border-primary/40"
              }`}
              onClick={() => !isDisabled && toggleSelect(turbine.id)}
            >
              <CardContent className="pt-4 pb-3">
                <div className="flex items-center gap-3">
                  <Checkbox
                    checked={isSelected}
                    disabled={isDisabled}
                    onCheckedChange={() => !isDisabled && toggleSelect(turbine.id)}
                    className="pointer-events-none"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm">{turbine.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{turbine.location}</p>
                  </div>
                  <Badge
                    variant={
                      turbine.status === "operational"
                        ? "default"
                        : turbine.status === "maintenance"
                        ? "secondary"
                        : "destructive"
                    }
                    className="text-xs"
                  >
                    {turbine.status}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {selected.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Info className="h-8 w-8 text-muted-foreground mb-3" />
            <p className="text-muted-foreground">Select 2 or 3 turbines above to start comparing</p>
          </CardContent>
        </Card>
      )}

      {selected.length >= 2 && (
        <>
          {/* Bar chart comparison */}
          <Card>
            <CardHeader>
              <CardTitle>Metrics Comparison</CardTitle>
              <CardDescription>Key performance indicators across selected turbines</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={barData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="metric" tick={{ fontSize: 12 }} />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  {selectedTurbines.map((t, i) => (
                    <Bar key={t.id} dataKey={t.name} fill={COLORS[i]} radius={[4, 4, 0, 0]} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Radar chart */}
          <Card>
            <CardHeader>
              <CardTitle>Performance Radar</CardTitle>
              <CardDescription>Overall performance profile — normalized to 100</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="subject" />
                  {selectedTurbines.map((t, i) => (
                    <Radar
                      key={t.id}
                      name={t.name}
                      dataKey={t.name}
                      stroke={COLORS[i]}
                      fill={COLORS[i]}
                      fillOpacity={0.18}
                    />
                  ))}
                  <Legend />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Stats table */}
          <Card>
            <CardHeader>
              <CardTitle>Side-by-Side Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 pr-4 text-muted-foreground font-medium">Metric</th>
                      {selectedTurbines.map((t) => (
                        <th key={t.id} className="text-right py-2 px-4 font-semibold">{t.name}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {[
                      { label: "Power Output", key: "powerOutput", unit: " kW", decimals: 1 },
                      { label: "Capacity", key: "capacity", unit: " kW", decimals: 0 },
                      { label: "Efficiency", key: "efficiency", unit: "%", decimals: 1 },
                      { label: "Wind Speed", key: "windSpeed", unit: " m/s", decimals: 1 },
                      { label: "Temperature", key: "temperature", unit: "°C", decimals: 1 },
                    ].map((row) => (
                      <tr key={row.key} className="hover:bg-muted/30 transition-colors">
                        <td className="py-2 pr-4 text-muted-foreground">{row.label}</td>
                        {selectedTurbines.map((t) => (
                          <td key={t.id} className="text-right py-2 px-4 font-medium">
                            {Number((t as any)[row.key]).toFixed(row.decimals)}{row.unit}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
