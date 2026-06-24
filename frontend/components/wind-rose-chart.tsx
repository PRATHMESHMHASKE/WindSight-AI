"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
    RadarChart,
    PolarGrid,
    PolarAngleAxis,
    Radar,
    ResponsiveContainer,
    Tooltip,
    Legend,
} from "recharts"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Compass } from "lucide-react"

const windData: Record<string, { direction: string; frequency: number; avgSpeed: number }[]> = {
    "North Field Alpha": [
        { direction: "N", frequency: 22, avgSpeed: 13.2 },
        { direction: "NE", frequency: 14, avgSpeed: 10.5 },
        { direction: "E", frequency: 8, avgSpeed: 8.1 },
        { direction: "SE", frequency: 5, avgSpeed: 6.9 },
        { direction: "S", frequency: 10, avgSpeed: 9.3 },
        { direction: "SW", frequency: 18, avgSpeed: 12.1 },
        { direction: "W", frequency: 15, avgSpeed: 11.4 },
        { direction: "NW", frequency: 8, avgSpeed: 9.8 },
    ],
    "North Field Beta": [
        { direction: "N", frequency: 18, avgSpeed: 11.5 },
        { direction: "NE", frequency: 20, avgSpeed: 13.0 },
        { direction: "E", frequency: 12, avgSpeed: 9.4 },
        { direction: "SE", frequency: 7, avgSpeed: 7.2 },
        { direction: "S", frequency: 8, avgSpeed: 8.8 },
        { direction: "SW", frequency: 12, avgSpeed: 10.3 },
        { direction: "W", frequency: 14, avgSpeed: 11.0 },
        { direction: "NW", frequency: 9, avgSpeed: 9.1 },
    ],
    "South Ridge": [
        { direction: "N", frequency: 10, avgSpeed: 9.1 },
        { direction: "NE", frequency: 8, avgSpeed: 8.4 },
        { direction: "E", frequency: 7, avgSpeed: 7.9 },
        { direction: "SE", frequency: 12, avgSpeed: 10.2 },
        { direction: "S", frequency: 25, avgSpeed: 14.5 },
        { direction: "SW", frequency: 20, avgSpeed: 13.2 },
        { direction: "W", frequency: 11, avgSpeed: 9.9 },
        { direction: "NW", frequency: 7, avgSpeed: 8.3 },
    ],
    "East Valley": [
        { direction: "N", frequency: 8, avgSpeed: 8.0 },
        { direction: "NE", frequency: 10, avgSpeed: 9.5 },
        { direction: "E", frequency: 28, avgSpeed: 15.1 },
        { direction: "SE", frequency: 16, avgSpeed: 12.0 },
        { direction: "S", frequency: 9, avgSpeed: 8.8 },
        { direction: "SW", frequency: 7, avgSpeed: 7.5 },
        { direction: "W", frequency: 13, avgSpeed: 10.2 },
        { direction: "NW", frequency: 9, avgSpeed: 9.0 },
    ],
}

const locations = Object.keys(windData)

export function WindRoseChart() {
    const [location, setLocation] = useState(locations[0])

    const data = windData[location]
    const dominant = [...data].sort((a, b) => b.frequency - a.frequency)[0]

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                        <Compass className="h-6 w-6 text-primary" />
                        Wind Rose Analysis
                    </h2>
                    <p className="text-muted-foreground">Dominant wind directions and speeds by farm location</p>
                </div>
                <Select value={location} onValueChange={setLocation}>
                    <SelectTrigger className="w-52">
                        <SelectValue placeholder="Select location" />
                    </SelectTrigger>
                    <SelectContent>
                        {locations.map((loc) => (
                            <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Frequency radar */}
                <Card>
                    <CardHeader>
                        <CardTitle>Wind Frequency (%)</CardTitle>
                        <CardDescription>How often wind blows from each direction</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <RadarChart data={data}>
                                <PolarGrid />
                                <PolarAngleAxis dataKey="direction" tick={{ fontSize: 13, fontWeight: 600 }} />
                                <Radar
                                    name="Frequency %"
                                    dataKey="frequency"
                                    stroke="#059669"
                                    fill="#059669"
                                    fillOpacity={0.35}
                                />
                                <Tooltip formatter={(v) => [`${v}%`, "Frequency"]} />
                                <Legend />
                            </RadarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Speed radar */}
                <Card>
                    <CardHeader>
                        <CardTitle>Average Wind Speed (m/s)</CardTitle>
                        <CardDescription>Mean wind speed from each direction</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <RadarChart data={data}>
                                <PolarGrid />
                                <PolarAngleAxis dataKey="direction" tick={{ fontSize: 13, fontWeight: 600 }} />
                                <Radar
                                    name="Avg Speed m/s"
                                    dataKey="avgSpeed"
                                    stroke="#10b981"
                                    fill="#10b981"
                                    fillOpacity={0.30}
                                />
                                <Tooltip formatter={(v) => [`${v} m/s`, "Avg Speed"]} />
                                <Legend />
                            </RadarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>

            {/* Summary stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="pt-4">
                        <p className="text-xs text-muted-foreground">Dominant Direction</p>
                        <p className="text-2xl font-bold text-primary">{dominant.direction}</p>
                        <p className="text-xs text-muted-foreground">{dominant.frequency}% of time</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-4">
                        <p className="text-xs text-muted-foreground">Peak Speed</p>
                        <p className="text-2xl font-bold text-primary">
                            {Math.max(...data.map((d) => d.avgSpeed)).toFixed(1)} m/s
                        </p>
                        <p className="text-xs text-muted-foreground">From {[...data].sort((a, b) => b.avgSpeed - a.avgSpeed)[0].direction}</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-4">
                        <p className="text-xs text-muted-foreground">Avg Fleet Speed</p>
                        <p className="text-2xl font-bold">
                            {(data.reduce((s, d) => s + d.avgSpeed, 0) / data.length).toFixed(1)} m/s
                        </p>
                        <p className="text-xs text-muted-foreground">All directions</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-4">
                        <p className="text-xs text-muted-foreground">Calm Periods</p>
                        <p className="text-2xl font-bold">
                            {Math.min(...data.map((d) => d.frequency))}%
                        </p>
                        <p className="text-xs text-muted-foreground">Least frequent direction</p>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
