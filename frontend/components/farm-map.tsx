"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, Wind, Zap, TrendingUp, LocateFixed } from "lucide-react"

interface Turbine {
    id: number; name: string; location: string; status: string
    powerOutput: number; capacity: number; windSpeed: number
    temperature: number; efficiency: number; lastMaintenance: string
}

interface FarmMapProps {
    turbineData: Turbine[]
    onSelectTurbine?: (id: number) => void
}

const ZONES = [
    { id: "North Field Alpha", label: "North Field Alpha", x: 5, y: 5, w: 42, h: 38, color: "#059669", accent: "#34d399" },
    { id: "North Field Beta", label: "North Field Beta", x: 53, y: 5, w: 42, h: 38, color: "#0ea5e9", accent: "#38bdf8" },
    { id: "South Ridge", label: "South Ridge", x: 5, y: 53, w: 42, h: 38, color: "#8b5cf6", accent: "#a78bfa" },
    { id: "East Valley", label: "East Valley", x: 53, y: 53, w: 42, h: 38, color: "#f59e0b", accent: "#fcd34d" },
]

const TURBINE_POSITIONS: Record<string, { id: number; rx: number; ry: number }[]> = {
    "North Field Alpha": [{ id: 1, rx: 30, ry: 38 }, { id: 2, rx: 68, ry: 62 }],
    "North Field Beta": [{ id: 3, rx: 50, ry: 50 }],
    "South Ridge": [{ id: 4, rx: 32, ry: 42 }, { id: 5, rx: 68, ry: 65 }],
    "East Valley": [{ id: 6, rx: 50, ry: 48 }],
}

const STATUS_COLORS: Record<string, string> = {
    operational: "#10b981",
    maintenance: "#f59e0b",
    fault: "#ef4444",
}

// Random wind arrows for each zone
function WindArrow({ x, y, angle, color }: { x: number; y: number; angle: number; color: string }) {
    return (
        <div
            className="absolute pointer-events-none"
            style={{
                left: `${x}%`, top: `${y}%`,
                transform: `rotate(${angle}deg)`,
                color,
                opacity: 0.35,
                fontSize: 14,
                animation: `float-y ${2 + Math.random() * 2}s ease-in-out infinite`,
                animationDelay: `${Math.random() * 2}s`,
            }}
        >
            ➤
        </div>
    )
}

function TurbineNode({
    turbine, rx, ry, isHovered, onClick, onHover,
}: {
    turbine: Turbine; rx: number; ry: number
    isHovered: boolean; onClick: () => void; onHover: (v: boolean) => void
}) {
    const color = STATUS_COLORS[turbine.status] ?? "#6b7280"
    const spinClass = turbine.status === "operational"
        ? "turbine-blades-fast"
        : turbine.status === "maintenance"
            ? "turbine-blades-slow"
            : ""
    const kw = turbine.powerOutput > 0 ? `${(turbine.powerOutput / 1000).toFixed(1)}MW` : "OFFLINE"

    return (
        <div
            className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group z-10"
            style={{ left: `${rx}%`, top: `${ry}%` }}
            onMouseEnter={() => onHover(true)}
            onMouseLeave={() => onHover(false)}
            onClick={onClick}
        >
            {/* Pulsing outer ring */}
            <div
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{
                    background: color,
                    opacity: 0.18,
                    width: 56, height: 56,
                    left: "50%", top: "50%",
                    transform: "translate(-50%,-50%)",
                    animation: `ring-ping ${turbine.status === "fault" ? "1.2s" : "2.5s"} ease-out infinite`,
                }}
            />
            {/* Glow base */}
            <div
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{
                    width: 44, height: 44,
                    left: "50%", top: "50%",
                    transform: "translate(-50%,-50%)",
                    background: color,
                    opacity: 0.12,
                    filter: `blur(8px)`,
                    transition: "all 0.3s",
                }}
            />
            {/* Turbine SVG */}
            <svg
                viewBox="0 0 40 40" width={36} height={36}
                fill={color}
                style={{
                    filter: `drop-shadow(0 0 ${isHovered ? 10 : 5}px ${color}bb)`,
                    transition: "filter 0.3s",
                    transform: isHovered ? "scale(1.2)" : "scale(1)",
                }}
            >
                <rect x="19" y="22" width="2" height="14" rx="1" />
                <circle cx="20" cy="20" r="2.5" />
                <g className={spinClass} style={{ transformOrigin: "20px 20px" }}>
                    <ellipse cx="20" cy="11" rx="2" ry="9" />
                    <ellipse cx="20" cy="11" rx="2" ry="9" transform="rotate(120 20 20)" />
                    <ellipse cx="20" cy="11" rx="2" ry="9" transform="rotate(240 20 20)" />
                </g>
            </svg>
            {/* Name + power badge */}
            <div
                className="absolute top-full mt-1 left-1/2 -translate-x-1/2 whitespace-nowrap flex flex-col items-center gap-0.5 pointer-events-none"
                style={{ opacity: isHovered ? 1 : 0, transition: "opacity 0.2s" }}
            >
                <span className="text-[10px] font-bold bg-black/70 text-white px-1.5 py-0.5 rounded-full">
                    {turbine.name}
                </span>
                <span className="text-[9px] font-semibold rounded-full px-1.5 py-0.5"
                    style={{ background: color + "cc", color: "#fff" }}>
                    {kw}
                </span>
            </div>
        </div>
    )
}

function StatItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
    return (
        <div className="flex items-center justify-between py-1.5 border-b border-border/40 last:border-0">
            <div className="flex items-center gap-2 text-muted-foreground text-xs">{icon}{label}</div>
            <span className="font-bold text-sm">{value}</span>
        </div>
    )
}

export function FarmMap({ turbineData, onSelectTurbine }: FarmMapProps) {
    const [hoveredId, setHoveredId] = useState<number | null>(null)
    const turbineMap = Object.fromEntries(turbineData.map((t) => [t.id, t]))
    const hoveredTurbine = hoveredId != null ? turbineMap[hoveredId] : null

    // Wind arrows per zone
    const windArrows = ZONES.flatMap((z) =>
        Array.from({ length: 5 }, (_, i) => ({
            key: `${z.id}-${i}`,
            x: z.x + 8 + (i * (z.w / 5)),
            y: z.y + 12 + (i % 3) * 10,
            angle: 25 + i * 18,
            color: z.accent,
        }))
    )

    return (
        <div className="space-y-6 anim-slide-in-up">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                        <LocateFixed className="h-6 w-6 text-primary" />
                        Interactive Farm Map
                    </h2>
                    <p className="text-muted-foreground text-sm">Hover a turbine for live telemetry · Click to drill down</p>
                </div>
                <div className="flex items-center gap-3 text-xs flex-wrap">
                    {Object.entries(STATUS_COLORS).map(([s, c]) => (
                        <div key={s} className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full anim-pulse-glow" style={{ background: c, "--glow-color": c } as any} />
                            <span className="capitalize text-muted-foreground">{s}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Map */}
                <div className="lg:col-span-2">
                    <Card className="overflow-hidden border-border/60">
                        <CardHeader className="pb-2 border-b border-border/40">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-sm font-semibold">Wind Farm Spatial Layout</CardTitle>
                                <Badge variant="outline" className="text-xs gap-1">
                                    <Wind className="h-3 w-3" /> 4 Zones · {turbineData.length} Turbines
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="p-4">
                            <div
                                className="relative w-full rounded-2xl overflow-hidden border border-border/30"
                                style={{ paddingBottom: "62%", background: "linear-gradient(135deg, hsl(var(--card)) 0%, hsl(var(--muted)/0.3) 100%)" }}
                            >
                                {/* Grid background pattern */}
                                <div className="absolute inset-0" style={{
                                    backgroundImage: "radial-gradient(circle, #ffffff11 1px, transparent 1px)",
                                    backgroundSize: "20px 20px",
                                }} />

                                {/* Wind arrows (ambient) */}
                                {windArrows.map((a) => (
                                    <WindArrow key={a.key} x={a.x} y={a.y} angle={a.angle} color={a.color} />
                                ))}

                                {/* Zone rectangles */}
                                {ZONES.map((zone) => (
                                    <div
                                        key={zone.id}
                                        className="absolute rounded-2xl transition-all duration-500"
                                        style={{
                                            left: `${zone.x}%`, top: `${zone.y}%`,
                                            width: `${zone.w}%`, height: `${zone.h}%`,
                                            background: `linear-gradient(135deg, ${zone.color}14 0%, ${zone.accent}08 100%)`,
                                            border: `1.5px solid ${zone.color}33`,
                                            boxShadow: `inset 0 0 20px ${zone.color}08`,
                                        }}
                                    >
                                        <span
                                            className="absolute top-2.5 left-3 text-[10px] font-bold uppercase tracking-wider"
                                            style={{ color: zone.accent, textShadow: `0 0 8px ${zone.color}88` }}
                                        >
                                            {zone.label}
                                        </span>

                                        {/* Turbines */}
                                        {(TURBINE_POSITIONS[zone.id] ?? []).map(({ id, rx, ry }) => {
                                            const t = turbineMap[id]
                                            if (!t) return null
                                            return (
                                                <TurbineNode
                                                    key={id}
                                                    turbine={t}
                                                    rx={rx} ry={ry}
                                                    isHovered={hoveredId === id}
                                                    onClick={() => onSelectTurbine?.(id)}
                                                    onHover={(v) => setHoveredId(v ? id : null)}
                                                />
                                            )
                                        })}
                                    </div>
                                ))}

                                {/* Compass */}
                                <div className="absolute bottom-4 right-5 flex flex-col items-center text-muted-foreground/50 text-[9px] font-bold gap-0.5">
                                    <span>N</span>
                                    <div className="w-px h-5 bg-current" />
                                    <div className="flex items-center gap-1"><span>W</span><div className="h-px w-5 bg-current" /><div className="h-px w-5 bg-current" /><span>E</span></div>
                                    <div className="w-px h-5 bg-current" />
                                    <span>S</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Detail panel */}
                <div className="space-y-4">
                    {/* Hovered turbine card */}
                    {hoveredTurbine ? (
                        <Card className="anim-slide-in-up border-2 shadow-lg" style={{
                            borderColor: STATUS_COLORS[hoveredTurbine.status] + "66",
                            boxShadow: `0 0 24px ${STATUS_COLORS[hoveredTurbine.status]}22`,
                        }}>
                            <CardHeader className="pb-2">
                                <div className="flex items-center justify-between">
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <span
                                            className="w-2.5 h-2.5 rounded-full anim-pulse-glow"
                                            style={{ background: STATUS_COLORS[hoveredTurbine.status], "--glow-color": STATUS_COLORS[hoveredTurbine.status] } as any}
                                        />
                                        {hoveredTurbine.name}
                                    </CardTitle>
                                    <Badge className="capitalize text-xs" style={{
                                        background: STATUS_COLORS[hoveredTurbine.status] + "22",
                                        color: STATUS_COLORS[hoveredTurbine.status],
                                        border: `1px solid ${STATUS_COLORS[hoveredTurbine.status]}55`,
                                    }}>
                                        {hoveredTurbine.status}
                                    </Badge>
                                </div>
                                <CardDescription className="flex items-center gap-1 text-xs">
                                    <MapPin className="h-3 w-3" /> {hoveredTurbine.location}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-1 px-4 pb-4">
                                <StatItem icon={<Zap className="h-3.5 w-3.5 text-yellow-500" />} label="Power" value={`${hoveredTurbine.powerOutput.toFixed(0)} kW`} />
                                <StatItem icon={<Wind className="h-3.5 w-3.5 text-blue-400" />} label="Wind" value={`${hoveredTurbine.windSpeed.toFixed(1)} m/s`} />
                                <StatItem icon={<TrendingUp className="h-3.5 w-3.5 text-emerald-500" />} label="Efficiency" value={`${hoveredTurbine.efficiency.toFixed(1)}%`} />
                                {/* Animated capacity bar */}
                                <div className="pt-2">
                                    <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                                        <span>Capacity</span>
                                        <span className="font-bold">{((hoveredTurbine.powerOutput / hoveredTurbine.capacity) * 100).toFixed(1)}%</span>
                                    </div>
                                    <div className="w-full bg-muted/60 rounded-full h-2 overflow-hidden">
                                        <div
                                            className="h-2 rounded-full transition-all duration-700"
                                            style={{
                                                width: `${(hoveredTurbine.powerOutput / hoveredTurbine.capacity) * 100}%`,
                                                background: `linear-gradient(90deg, ${STATUS_COLORS[hoveredTurbine.status]}, ${STATUS_COLORS[hoveredTurbine.status]}aa)`,
                                                boxShadow: `0 0 8px ${STATUS_COLORS[hoveredTurbine.status]}88`,
                                            }}
                                        />
                                    </div>
                                </div>
                                <button
                                    onClick={() => onSelectTurbine?.(hoveredTurbine.id)}
                                    className="w-full mt-3 text-xs font-semibold rounded-lg py-2 transition-all duration-200 hover:scale-105"
                                    style={{
                                        background: `linear-gradient(135deg, ${STATUS_COLORS[hoveredTurbine.status]}22, ${STATUS_COLORS[hoveredTurbine.status]}11)`,
                                        border: `1px solid ${STATUS_COLORS[hoveredTurbine.status]}55`,
                                        color: STATUS_COLORS[hoveredTurbine.status],
                                    }}
                                >
                                    Open Detail View →
                                </button>
                            </CardContent>
                        </Card>
                    ) : (
                        <Card className="border-dashed border-2 transition-all duration-300">
                            <CardContent className="py-10 flex flex-col items-center justify-center text-muted-foreground gap-3">
                                <div className="w-12 h-12 rounded-full bg-muted/50 flex items-center justify-center anim-pulse-glow">
                                    <MapPin className="h-6 w-6 opacity-40" />
                                </div>
                                <p className="text-xs text-center max-w-[160px] leading-relaxed">Hover a turbine icon to inspect live telemetry</p>
                            </CardContent>
                        </Card>
                    )}

                    {/* Fleet summary */}
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm">Zone Summary</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2 px-4 pb-4">
                            {ZONES.map((zone) => {
                                const zt = turbineData.filter((t) => t.location === zone.id)
                                const active = zt.filter((t) => t.status === "operational").length
                                const pct = zt.length > 0 ? (active / zt.length) * 100 : 0
                                const totalPower = zt.reduce((s, t) => s + t.powerOutput, 0)
                                return (
                                    <div key={zone.id} className="space-y-1">
                                        <div className="flex justify-between text-xs">
                                            <div className="flex items-center gap-1.5">
                                                <span className="w-2 h-2 rounded-full" style={{ background: zone.color }} />
                                                <span className="text-muted-foreground truncate max-w-[110px]">{zone.label}</span>
                                            </div>
                                            <div className="flex gap-2 font-semibold">
                                                <span className="text-muted-foreground">{active}/{zt.length}</span>
                                                <span style={{ color: zone.accent }}>{totalPower.toFixed(0)} kW</span>
                                            </div>
                                        </div>
                                        <div className="w-full bg-muted/50 rounded-full h-1 overflow-hidden">
                                            <div className="h-1 rounded-full transition-all duration-700"
                                                style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${zone.color}, ${zone.accent})` }} />
                                        </div>
                                    </div>
                                )
                            })}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
