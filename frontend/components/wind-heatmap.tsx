"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Wind, RefreshCw, Activity, Layers } from "lucide-react"

const COLS = 12
const ROWS = 8

const ZONE_BASES = [
    { xMin: 0, xMax: 5, yMin: 0, yMax: 3, base: 13.0, label: "North Field Alpha", color: "#059669", accent: "#34d399" },
    { xMin: 6, xMax: 11, yMin: 0, yMax: 3, base: 11.5, label: "North Field Beta", color: "#0ea5e9", accent: "#38bdf8" },
    { xMin: 0, xMax: 5, yMin: 4, yMax: 7, base: 14.2, label: "South Ridge", color: "#8b5cf6", accent: "#a78bfa" },
    { xMin: 6, xMax: 11, yMin: 4, yMax: 7, base: 15.0, label: "East Valley", color: "#f59e0b", accent: "#fcd34d" },
]

const TURBINE_MARKERS = [
    { id: "WT-001", col: 1, row: 1, status: "operational" },
    { id: "WT-002", col: 3, row: 2, status: "operational" },
    { id: "WT-003", col: 8, row: 1, status: "maintenance" },
    { id: "WT-004", col: 2, row: 5, status: "operational" },
    { id: "WT-005", col: 4, row: 6, status: "fault" },
    { id: "WT-006", col: 9, row: 5, status: "operational" },
]

const TURBINE_STATUS_COLORS: Record<string, string> = {
    operational: "#10b981", maintenance: "#f59e0b", fault: "#ef4444",
}

function getZoneBase(col: number, row: number): number {
    for (const z of ZONE_BASES) {
        if (col >= z.xMin && col <= z.xMax && row >= z.yMin && row <= z.yMax) return z.base
    }
    return 10
}

function generateGrid(seed: number): number[][] {
    return Array.from({ length: ROWS }, (_, r) =>
        Array.from({ length: COLS }, (_, c) => {
            const base = getZoneBase(c, r)
            const noise = Math.sin(seed * 0.31 + c * 0.73 + r * 1.17) *
                Math.cos(seed * 0.19 + c * 0.51 - r * 0.93) * 3
            return Math.max(0, Math.min(20, base + noise))
        })
    )
}

function lerp(a: number, b: number, t: number) { return Math.round(a + (b - a) * t) }

function windColor(speed: number): string {
    const stops = [
        { at: 0, r: 30, g: 58, b: 138 },
        { at: 4, r: 2, g: 132, b: 199 },
        { at: 8, r: 5, g: 150, b: 105 },
        { at: 12, r: 217, g: 119, b: 6 },
        { at: 16, r: 220, g: 38, b: 38 },
        { at: 20, r: 153, g: 27, b: 27 },
    ]
    const clamped = Math.max(0, Math.min(20, speed))
    for (let i = 0; i < stops.length - 1; i++) {
        const lo = stops[i], hi = stops[i + 1]
        if (clamped >= lo.at && clamped <= hi.at) {
            const t = (clamped - lo.at) / (hi.at - lo.at)
            return `rgb(${lerp(lo.r, hi.r, t)},${lerp(lo.g, hi.g, t)},${lerp(lo.b, hi.b, t)})`
        }
    }
    return "#7f1d1d"
}

const LEGEND_STEPS = [0, 4, 8, 12, 16, 20]

export function WindHeatmap() {
    const [seed, setSeed] = useState(0)
    const [prevGrid, setPrevGrid] = useState<number[][] | null>(null)
    const [grid, setGrid] = useState(() => generateGrid(0))
    const [isLive, setIsLive] = useState(true)
    const [hovered, setHovered] = useState<{ col: number; row: number; speed: number } | null>(null)
    const [scanPos, setScanPos] = useState(0)

    useEffect(() => {
        if (!isLive) return
        const id = setInterval(() => {
            setSeed((s) => {
                const next = s + 1
                setPrevGrid(grid)
                setGrid(generateGrid(next))
                return next
            })
        }, 3000)
        return () => clearInterval(id)
    }, [isLive, grid])

    // Scan line animation (0→100% every 3s)
    useEffect(() => {
        if (!isLive) return
        setScanPos(0)
        const duration = 3000
        const startTime = performance.now()
        let raf: number
        const animate = (now: number) => {
            const pct = Math.min(((now - startTime) / duration) * 100, 100)
            setScanPos(pct)
            if (pct < 100) raf = requestAnimationFrame(animate)
        }
        raf = requestAnimationFrame(animate)
        return () => cancelAnimationFrame(raf)
    }, [seed, isLive])

    const avgSpeed = grid.flat().reduce((s, v) => s + v, 0) / (ROWS * COLS)
    const maxSpeed = Math.max(...grid.flat())
    const minSpeed = Math.min(...grid.flat())
    const coverageAbove10 = (grid.flat().filter((v) => v >= 10).length / (ROWS * COLS) * 100).toFixed(0)

    return (
        <div className="space-y-6 anim-slide-in-up">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                        <Wind className="h-6 w-6 text-blue-400" />
                        Wind Speed Heatmap
                    </h2>
                    <p className="text-muted-foreground text-sm">Live spatial wind intensity — scan line shows active update cycle</p>
                </div>
                <div className="flex items-center gap-2">
                    <Badge variant={isLive ? "default" : "secondary"} className="flex items-center gap-1">
                        <Activity className="h-3 w-3" />
                        {isLive ? "Live · 3s" : "Paused"}
                    </Badge>
                    <Button variant="outline" size="sm" onClick={() => setIsLive((v) => !v)}>
                        <RefreshCw className={`h-4 w-4 mr-2 ${isLive ? "animate-spin" : ""}`} />
                        {isLive ? "Pause" : "Resume"}
                    </Button>
                    {!isLive && (
                        <Button size="sm" onClick={() => {
                            const next = seed + 1; setSeed(next); setGrid(generateGrid(next))
                        }}>Step</Button>
                    )}
                </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: "Avg Speed", value: `${avgSpeed.toFixed(1)} m/s`, color: "#0ea5e9" },
                    { label: "Peak Speed", value: `${maxSpeed.toFixed(1)} m/s`, color: "#ef4444" },
                    { label: "Min Speed", value: `${minSpeed.toFixed(1)} m/s`, color: "#6366f1" },
                    { label: ">10 m/s Zone", value: `${coverageAbove10}%`, color: "#10b981" },
                ].map(({ label, value, color }) => (
                    <Card key={label} className="hover:scale-105 transition-transform duration-200">
                        <CardContent className="pt-4">
                            <p className="text-xs text-muted-foreground">{label}</p>
                            <p className="text-xl font-bold mt-0.5" style={{ color }}>{value}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Card className="overflow-hidden">
                <CardHeader className="pb-3 border-b border-border/40">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                        <div>
                            <CardTitle className="text-sm">Spatial Wind Map — {COLS}×{ROWS} Sector Grid</CardTitle>
                            <CardDescription className="text-xs mt-0.5">
                                Each cell ≈ 200m² · ⊕ marks turbine positions
                                {hovered && (
                                    <span className="ml-2 font-semibold text-foreground">
                                        · Sector ({hovered.col + 1},{hovered.row + 1}): <span style={{ color: windColor(hovered.speed) }}>{hovered.speed.toFixed(1)} m/s</span>
                                    </span>
                                )}
                            </CardDescription>
                        </div>
                        <Layers className="h-4 w-4 text-muted-foreground" />
                    </div>
                </CardHeader>
                <CardContent className="p-4 space-y-4">
                    {/* Heatmap grid */}
                    <div className="relative rounded-xl overflow-hidden" style={{ border: "1px solid rgba(255,255,255,0.08)" }}>
                        {/* Scan line */}
                        {isLive && (
                            <div
                                className="absolute left-0 w-full pointer-events-none z-20"
                                style={{
                                    top: `${scanPos}%`,
                                    height: 2,
                                    background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.7) 50%, transparent 100%)",
                                    boxShadow: "0 0 8px 2px rgba(255,255,255,0.4)",
                                    transition: "top 0.05s linear",
                                }}
                            />
                        )}

                        <div
                            className="grid gap-0.5"
                            style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}
                        >
                            {grid.map((row, r) =>
                                row.map((speed, c) => {
                                    const turbine = TURBINE_MARKERS.find((m) => m.col === c && m.row === r)
                                    const isHov = hovered?.col === c && hovered?.row === r
                                    const zoneColor = ZONE_BASES.find(
                                        (z) => c >= z.xMin && c <= z.xMax && r >= z.yMin && r <= z.yMax
                                    )
                                    return (
                                        <div
                                            key={`${r}-${c}`}
                                            className="relative cursor-crosshair"
                                            style={{
                                                background: windColor(speed),
                                                paddingBottom: "100%",
                                                transition: "background 1.2s ease, transform 0.15s",
                                                transform: isHov ? "scale(1.08)" : "scale(1)",
                                                zIndex: isHov ? 10 : 1,
                                                outline: isHov ? "2px solid rgba(255,255,255,0.8)" : "none",
                                                boxShadow: isHov ? "0 0 12px rgba(255,255,255,0.3)" : "none",
                                            }}
                                            onMouseEnter={() => setHovered({ col: c, row: r, speed })}
                                            onMouseLeave={() => setHovered(null)}
                                        >
                                            {turbine && (
                                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                                    <div className="relative">
                                                        {/* Turbine ping ring */}
                                                        <div
                                                            className="absolute rounded-full"
                                                            style={{
                                                                width: 18, height: 18, left: "50%", top: "50%",
                                                                transform: "translate(-50%,-50%)",
                                                                background: TURBINE_STATUS_COLORS[turbine.status],
                                                                opacity: 0.25,
                                                                animation: `ring-ping ${turbine.status === "fault" ? "1s" : "2s"} ease-out infinite`,
                                                            }}
                                                        />
                                                        <span
                                                            className="text-[10px] font-black relative z-10"
                                                            style={{
                                                                color: TURBINE_STATUS_COLORS[turbine.status],
                                                                textShadow: "0 0 6px #000, 0 0 10px #000",
                                                            }}
                                                        >
                                                            ⊕
                                                        </span>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )
                                })
                            )}
                        </div>
                    </div>

                    {/* Gradient legend bar */}
                    <div className="space-y-1.5">
                        <div className="flex justify-between text-[10px] text-muted-foreground font-medium">
                            {LEGEND_STEPS.map((s) => <span key={s}>{s} m/s</span>)}
                        </div>
                        <div
                            className="h-3 w-full rounded-full"
                            style={{
                                background: `linear-gradient(to right, ${LEGEND_STEPS.map(windColor).join(", ")})`,
                                boxShadow: "0 0 10px rgba(5,150,105,0.3)",
                            }}
                        />
                    </div>

                    {/* Zone averages */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-1">
                        {ZONE_BASES.map((z) => {
                            const cells = grid.slice(z.yMin, z.yMax + 1).flatMap((row) => row.slice(z.xMin, z.xMax + 1))
                            const avg = cells.reduce((s, v) => s + v, 0) / cells.length
                            const domColor = windColor(avg)
                            return (
                                <div key={z.label}
                                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition-all duration-300"
                                    style={{ background: domColor + "18", border: `1px solid ${domColor}33` }}
                                >
                                    <span className="w-2 h-2 rounded-full shrink-0" style={{ background: z.color }} />
                                    <span className="text-muted-foreground truncate">{z.label.split(" ")[0]} {z.label.split(" ")[1]}</span>
                                    <span className="ml-auto font-bold" style={{ color: domColor }}>{avg.toFixed(1)}</span>
                                </div>
                            )
                        })}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
