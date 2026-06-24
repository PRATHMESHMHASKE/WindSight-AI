"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertTriangle, CheckCircle, ChevronDown, ChevronUp, Zap, Thermometer, Activity } from "lucide-react"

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

interface AnomalyDetectorProps {
    turbineData: Turbine[]
}

interface Anomaly {
    turbineId: number
    turbineName: string
    metric: string
    currentValue: number
    avgValue: number
    deviationPct: number
    severity: "critical" | "warning"
    icon: React.ReactNode
    unit: string
}

function generateHistory(currentValue: number, days = 7, noiseFactor = 0.08): number[] {
    return Array.from({ length: days }, () => currentValue * (1 + (Math.random() - 0.5) * noiseFactor))
}

function avg(arr: number[]) {
    return arr.reduce((s, v) => s + v, 0) / arr.length
}

export function AnomalyDetector({ turbineData }: AnomalyDetectorProps) {
    const [threshold, setThreshold] = useState(20)
    const [expanded, setExpanded] = useState(true)

    const anomalies: Anomaly[] = useMemo(() => {
        const results: Anomaly[] = []
        for (const turbine of turbineData) {
            // Only check operational turbines for meaningful anomalies
            if (turbine.status !== "operational" && turbine.status !== "fault") continue

            const checks = [
                {
                    metric: "Temperature",
                    current: turbine.temperature,
                    history: generateHistory(turbine.status === "fault" ? turbine.temperature * 0.72 : turbine.temperature),
                    icon: <Thermometer className="h-4 w-4" />,
                    unit: "°C",
                    // High temp is bad
                    invert: false,
                },
                {
                    metric: "Efficiency",
                    current: turbine.efficiency,
                    history: generateHistory(turbine.status === "fault" ? turbine.efficiency * 1.6 : turbine.efficiency),
                    icon: <Zap className="h-4 w-4" />,
                    unit: "%",
                    invert: true, // Low efficiency is bad
                },
                {
                    metric: "Power Output",
                    current: turbine.powerOutput,
                    history: generateHistory(turbine.status === "fault" ? turbine.powerOutput * 2.1 : turbine.powerOutput),
                    icon: <Activity className="h-4 w-4" />,
                    unit: " kW",
                    invert: true,
                },
            ]

            for (const check of checks) {
                const mean = avg(check.history)
                if (mean === 0) continue
                const deviation = ((check.current - mean) / mean) * 100
                // For temperature: positive deviation (higher than avg) is bad
                // For efficiency/power: negative deviation (lower than avg) is bad
                const deviationMagnitude = check.invert ? -deviation : deviation
                if (deviationMagnitude > threshold) {
                    results.push({
                        turbineId: turbine.id,
                        turbineName: turbine.name,
                        metric: check.metric,
                        currentValue: check.current,
                        avgValue: mean,
                        deviationPct: Math.abs(deviation),
                        severity: Math.abs(deviation) > threshold * 1.5 ? "critical" : "warning",
                        icon: check.icon,
                        unit: check.unit,
                    })
                }
            }
        }
        return results.sort((a, b) => b.deviationPct - a.deviationPct)
    }, [turbineData, threshold])

    const criticalCount = anomalies.filter((a) => a.severity === "critical").length
    const warningCount = anomalies.filter((a) => a.severity === "warning").length

    return (
        <Card className={`border-2 ${anomalies.length > 0 ? "border-red-300 dark:border-red-800" : "border-emerald-300 dark:border-emerald-800"}`}>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        {anomalies.length > 0 ? (
                            <AlertTriangle className="h-5 w-5 text-red-500" />
                        ) : (
                            <CheckCircle className="h-5 w-5 text-emerald-500" />
                        )}
                        <div>
                            <CardTitle>Anomaly Detection</CardTitle>
                            <CardDescription>
                                Auto-flagging turbines deviating &gt;{threshold}% from 7-day average
                            </CardDescription>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {criticalCount > 0 && <Badge variant="destructive">{criticalCount} Critical</Badge>}
                        {warningCount > 0 && <Badge variant="secondary">{warningCount} Warning</Badge>}
                        {anomalies.length === 0 && <Badge variant="default">All Normal</Badge>}
                        <Button variant="ghost" size="sm" onClick={() => setExpanded(!expanded)}>
                            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </Button>
                    </div>
                </div>
            </CardHeader>

            {expanded && (
                <CardContent className="space-y-4">
                    {/* Threshold slider */}
                    <div className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
                        <span className="text-sm font-medium whitespace-nowrap">Sensitivity threshold</span>
                        <div className="flex-1">
                            <Slider
                                min={5}
                                max={50}
                                step={5}
                                value={[threshold]}
                                onValueChange={([v]) => setThreshold(v)}
                                className="w-full"
                            />
                        </div>
                        <span className="text-sm font-bold text-primary w-10 text-right">{threshold}%</span>
                    </div>

                    {anomalies.length === 0 ? (
                        <div className="flex items-center justify-center py-8 text-center">
                            <div>
                                <CheckCircle className="h-12 w-12 text-emerald-500 mx-auto mb-3" />
                                <p className="font-semibold text-emerald-600 dark:text-emerald-400">All systems within normal range</p>
                                <p className="text-sm text-muted-foreground">No turbines deviating beyond {threshold}% threshold</p>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {anomalies.map((anomaly, idx) => (
                                <Alert
                                    key={`${anomaly.turbineId}-${anomaly.metric}-${idx}`}
                                    className={anomaly.severity === "critical" ? "border-red-300 bg-red-50 dark:bg-red-950/20" : "border-yellow-300 bg-yellow-50 dark:bg-yellow-950/20"}
                                >
                                    <div className={anomaly.severity === "critical" ? "text-red-500" : "text-yellow-500"}>
                                        {anomaly.icon}
                                    </div>
                                    <AlertTitle className="flex items-center justify-between">
                                        <span className="flex items-center gap-2">
                                            {anomaly.turbineName} — {anomaly.metric}
                                            <Badge variant={anomaly.severity === "critical" ? "destructive" : "secondary"} className="text-xs">
                                                {anomaly.severity}
                                            </Badge>
                                        </span>
                                        <span className={`text-sm font-bold ${anomaly.severity === "critical" ? "text-red-600" : "text-yellow-600"}`}>
                                            +{anomaly.deviationPct.toFixed(1)}% deviation
                                        </span>
                                    </AlertTitle>
                                    <AlertDescription className="flex items-center justify-between mt-1">
                                        <span className="text-sm">
                                            Current: <strong>{anomaly.currentValue.toFixed(1)}{anomaly.unit}</strong>
                                            {" "}·{" "}
                                            7-day avg: <strong>{anomaly.avgValue.toFixed(1)}{anomaly.unit}</strong>
                                        </span>
                                    </AlertDescription>
                                </Alert>
                            ))}
                        </div>
                    )}
                </CardContent>
            )}
        </Card>
    )
}
