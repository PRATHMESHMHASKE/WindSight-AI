"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Zap, Activity, RefreshCw } from "lucide-react"

interface Turbine {
    id: number; name: string; status: string
    powerOutput: number; capacity: number
}

interface EnergyFlowProps { turbineData: Turbine[] }

const TURBINE_NODES = [
    { id: 1, cx: 85, cy: 75 },
    { id: 2, cx: 85, cy: 175 },
    { id: 3, cx: 85, cy: 275 },
    { id: 4, cx: 85, cy: 375 },
    { id: 5, cx: 190, cy: 125 },
    { id: 6, cx: 190, cy: 325 },
]
const SUBSTATION = { cx: 400, cy: 240 }
const GRID = { cx: 600, cy: 240 }
const HOMES = { cx: 730, cy: 130 }
const FACTORY = { cx: 730, cy: 350 }

const STATUS_COLOR: Record<string, string> = {
    operational: "#10b981",
    maintenance: "#f59e0b",
    fault: "#ef4444",
}

function useTick(active: boolean, ms = 60) {
    const [t, setT] = useState(0)
    useEffect(() => {
        if (!active) return
        const id = setInterval(() => setT((p) => (p + 1) % 200), ms)
        return () => clearInterval(id)
    }, [active, ms])
    return t
}

// Linearly interpolate between two points at fraction t
function lerp(a: number, b: number, t: number) { return a + (b - a) * t }

// Generate multiple particle dots along a line, staggered
function FlowParticles({
    x1, y1, x2, y2, color, power, maxPower, tick, count = 3,
}: {
    x1: number; y1: number; x2: number; y2: number
    color: string; power: number; maxPower: number; tick: number; count?: number
}) {
    if (power <= 0) return null
    const ratio = Math.min(power / maxPower, 1)
    const speed = 0.5 + ratio * 1.5 // fraction of path advanced per tick
    return (
        <>
            {Array.from({ length: count }, (_, i) => {
                const offset = ((tick * speed * 0.01) + i / count) % 1
                const px = lerp(x1, x2, offset)
                const py = lerp(y1, y2, offset)
                const alpha = Math.sin(offset * Math.PI) // fade in/out along path
                return (
                    <circle
                        key={i}
                        cx={px} cy={py}
                        r={3 + ratio * 2}
                        fill={color}
                        fillOpacity={0.6 + alpha * 0.4}
                        style={{ filter: `drop-shadow(0 0 4px ${color})` }}
                    />
                )
            })}
        </>
    )
}

function FlowLine({ x1, y1, x2, y2, color, power }: {
    x1: number; y1: number; x2: number; y2: number; color: string; power: number
}) {
    if (power <= 0) return null
    return (
        <line
            x1={x1} y1={y1} x2={x2} y2={y2}
            stroke={color}
            strokeWidth={1.5}
            strokeOpacity={0.2}
            strokeDasharray="6 6"
        />
    )
}

function GlowNode({
    cx, cy, r = 30, color, label, sub, glow = true,
}: {
    cx: number; cy: number; r?: number; color: string; label: string; sub?: string; glow?: boolean
}) {
    return (
        <g>
            {/* Outer glow ring */}
            {glow && (
                <>
                    <circle cx={cx} cy={cy} r={r + 14} fill={color} fillOpacity={0.05} />
                    <circle cx={cx} cy={cy} r={r + 8} fill={color} fillOpacity={0.1} />
                </>
            )}
            {/* Gradient fill */}
            <defs>
                <radialGradient id={`rg-${cx}-${cy}`} cx="35%" cy="30%">
                    <stop offset="0%" stopColor={color} stopOpacity={0.5} />
                    <stop offset="100%" stopColor={color} stopOpacity={0.15} />
                </radialGradient>
            </defs>
            <circle cx={cx} cy={cy} r={r} fill={`url(#rg-${cx}-${cy})`} stroke={color} strokeWidth={1.5} strokeOpacity={0.7} />
            {/* Inner highlight */}
            <circle cx={cx - r * 0.25} cy={cy - r * 0.3} r={r * 0.2} fill="#ffffff" fillOpacity={0.1} />
            <text x={cx} y={cy - 4} textAnchor="middle" dominantBaseline="middle" fontSize={10} fontWeight={700} fill={color}>
                {label}
            </text>
            {sub && (
                <text x={cx} y={cy + 11} textAnchor="middle" fontSize={8.5} fill={color} fillOpacity={0.85}>
                    {sub}
                </text>
            )}
        </g>
    )
}

export function EnergyFlow({ turbineData }: EnergyFlowProps) {
    const [isLive, setIsLive] = useState(true)
    const tick = useTick(isLive)

    const turbineMap = Object.fromEntries(turbineData.map((t) => [t.id, t]))
    const totalPower = turbineData.reduce((s, t) => s + t.powerOutput, 0)
    const maxPower = turbineData.reduce((s, t) => s + t.capacity, 0)
    const gridExport = totalPower * 0.72
    const homesLoad = totalPower * 0.18
    const factoryLoad = totalPower * 0.10

    // Lines from turbines → substation
    const turbineLines = TURBINE_NODES.map(({ id, cx, cy }) => {
        const t = turbineMap[id]
        return { id, cx, cy, power: t?.powerOutput ?? 0, color: STATUS_COLOR[t?.status ?? ""] ?? "#6b7280" }
    })

    return (
        <div className="space-y-6 anim-slide-in-up">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                        <Zap className="h-6 w-6 text-yellow-400" />
                        Live Energy Flow
                    </h2>
                    <p className="text-muted-foreground text-sm">Real-time animated power routing — dot size and speed ∝ output</p>
                </div>
                <div className="flex items-center gap-2">
                    <Badge variant={isLive ? "default" : "secondary"} className="flex items-center gap-1">
                        <Activity className="h-3 w-3" />
                        {isLive ? "Live" : "Paused"}
                    </Badge>
                    <Button variant="outline" size="sm" onClick={() => setIsLive(!isLive)}>
                        <RefreshCw className={`h-4 w-4 mr-2 ${isLive ? "animate-spin" : ""}`} />
                        {isLive ? "Pause" : "Resume"}
                    </Button>
                </div>
            </div>

            {/* KPI row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: "Generated", value: `${(totalPower / 1000).toFixed(2)} MW`, color: "#10b981", glow: "#10b98133" },
                    { label: "Grid Export", value: `${(gridExport / 1000).toFixed(2)} MW`, color: "#0ea5e9", glow: "#0ea5e933" },
                    { label: "Homes", value: `${(homesLoad / 1000).toFixed(2)} MW`, color: "#8b5cf6", glow: "#8b5cf633" },
                    { label: "Industrial", value: `${(factoryLoad / 1000).toFixed(2)} MW`, color: "#f59e0b", glow: "#f59e0b33" },
                ].map(({ label, value, color, glow }) => (
                    <Card key={label} className="relative overflow-hidden transition-all duration-300 hover:scale-105"
                        style={{ boxShadow: `0 0 20px ${glow}` }}>
                        {/* Shimmer overlay */}
                        <div className="absolute inset-0 pointer-events-none anim-shimmer" />
                        <CardContent className="pt-4 relative z-10">
                            <p className="text-xs text-muted-foreground font-medium">{label}</p>
                            <p className="text-xl font-bold mt-0.5" style={{ color }}>{value}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* SVG Diagram */}
            <Card className="overflow-hidden border-border/60">
                <CardHeader className="pb-2 border-b border-border/40">
                    <CardTitle className="text-sm">Power Flow Diagram</CardTitle>
                    <CardDescription className="text-xs">Animated particles travel from source to consumer — particle size ∝ power output</CardDescription>
                </CardHeader>
                <CardContent className="p-2 sm:p-4">
                    <svg
                        viewBox="0 0 820 470"
                        className="w-full"
                        style={{ maxHeight: 420 }}
                    >
                        {/* ── Background grid ── */}
                        <defs>
                            <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
                                <path d="M 30 0 L 0 0 0 30" fill="none" stroke="currentColor" strokeWidth="0.3" strokeOpacity="0.12" />
                            </pattern>
                        </defs>
                        <rect width="820" height="470" fill="url(#grid)" />

                        {/* ── Static dashed guide lines ── */}
                        {turbineLines.map(({ id, cx, cy, power, color }) => (
                            <FlowLine key={id}
                                x1={cx + 26} y1={cy}
                                x2={SUBSTATION.cx - 38} y2={SUBSTATION.cy}
                                color={color} power={power}
                            />
                        ))}
                        <FlowLine x1={SUBSTATION.cx + 38} y1={SUBSTATION.cy} x2={GRID.cx - 30} y2={GRID.cy} color="#059669" power={gridExport} />
                        <FlowLine x1={GRID.cx + 30} y1={GRID.cy - 8} x2={HOMES.cx - 28} y2={HOMES.cy} color="#8b5cf6" power={homesLoad} />
                        <FlowLine x1={GRID.cx + 30} y1={GRID.cy + 8} x2={FACTORY.cx - 28} y2={FACTORY.cy} color="#f59e0b" power={factoryLoad} />

                        {/* ── Animated particles ── */}
                        {isLive && turbineLines.map(({ id, cx, cy, power, color }) => (
                            <FlowParticles key={id}
                                x1={cx + 26} y1={cy}
                                x2={SUBSTATION.cx - 38} y2={SUBSTATION.cy}
                                color={color} power={power} maxPower={3000} tick={tick} count={4}
                            />
                        ))}
                        {isLive && <FlowParticles x1={SUBSTATION.cx + 38} y1={SUBSTATION.cy} x2={GRID.cx - 30} y2={GRID.cy} color="#059669" power={gridExport} maxPower={maxPower} tick={tick} count={5} />}
                        {isLive && <FlowParticles x1={GRID.cx + 30} y1={GRID.cy - 8} x2={HOMES.cx - 28} y2={HOMES.cy} color="#8b5cf6" power={homesLoad} maxPower={maxPower} tick={tick} count={3} />}
                        {isLive && <FlowParticles x1={GRID.cx + 30} y1={GRID.cy + 8} x2={FACTORY.cx - 28} y2={FACTORY.cy} color="#f59e0b" power={factoryLoad} maxPower={maxPower} tick={tick} count={3} />}

                        {/* ── Turbine nodes ── */}
                        {turbineLines.map(({ id, cx, cy, power, color }) => {
                            const t = turbineMap[id]
                            if (!t) return null
                            const kw = power > 0 ? `${(power / 1000).toFixed(1)}MW` : "OFF"
                            return <GlowNode key={id} cx={cx} cy={cy} r={24} color={color} label={t.name} sub={kw} glow={power > 0} />
                        })}

                        {/* ── Substation (bigger) ── */}
                        <GlowNode cx={SUBSTATION.cx} cy={SUBSTATION.cy} r={42} color="#059669"
                            label="Substation" sub={`${(totalPower / 1000).toFixed(2)} MW`} />

                        {/* ── Grid ── */}
                        <GlowNode cx={GRID.cx} cy={GRID.cy} r={34} color="#0ea5e9"
                            label="Grid" sub={`${(gridExport / 1000).toFixed(2)} MW`} />

                        {/* ── Consumers ── */}
                        <GlowNode cx={HOMES.cx} cy={HOMES.cy} r={28} color="#8b5cf6" label="Homes" sub={`${(homesLoad / 1000).toFixed(2)} MW`} />
                        <GlowNode cx={FACTORY.cx} cy={FACTORY.cy} r={28} color="#f59e0b" label="Industry" sub={`${(factoryLoad / 1000).toFixed(2)} MW`} />

                        {/* Section labels */}
                        {[
                            { x: 130, y: 455, t: "Wind Farm" },
                            { x: 400, y: 455, t: "Substation" },
                            { x: 600, y: 455, t: "National Grid" },
                            { x: 730, y: 455, t: "Consumers" },
                        ].map(({ x, y, t }) => (
                            <text key={t} x={x} y={y} textAnchor="middle" fontSize={9} fill="currentColor" fillOpacity={0.35} fontWeight={700} letterSpacing={1}>
                                {t.toUpperCase()}
                            </text>
                        ))}
                    </svg>
                </CardContent>
            </Card>

            {/* Per-turbine contribution */}
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Turbine Contribution</CardTitle>
                    <CardDescription className="text-xs">Real-time power share by turbine</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 pb-4">
                    {turbineData.map((t) => {
                        const share = totalPower > 0 ? (t.powerOutput / totalPower) * 100 : 0
                        const color = STATUS_COLOR[t.status] ?? "#6b7280"
                        return (
                            <div key={t.id} className="flex items-center gap-3 text-sm group">
                                <span className="w-14 font-semibold shrink-0">{t.name}</span>
                                <div className="flex-1 bg-muted/60 rounded-full h-2.5 overflow-hidden relative">
                                    <div
                                        className="h-2.5 rounded-full transition-all duration-700 relative"
                                        style={{
                                            width: `${share}%`,
                                            background: `linear-gradient(90deg, ${color}, ${color}88)`,
                                            boxShadow: `0 0 8px ${color}66`,
                                        }}
                                    />
                                </div>
                                <span className="w-20 text-right font-bold text-xs" style={{ color }}>
                                    {t.powerOutput > 0 ? `${t.powerOutput.toFixed(0)} kW` : "Offline"}
                                </span>
                                <span className="w-10 text-right text-xs text-muted-foreground">{share.toFixed(1)}%</span>
                            </div>
                        )
                    })}
                </CardContent>
            </Card>
        </div>
    )
}
