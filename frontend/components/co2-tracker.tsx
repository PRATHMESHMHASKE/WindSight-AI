"use client"

import { useEffect, useRef, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from "recharts"
import { Leaf, Wind, Zap, Home, Car, TrendingUp } from "lucide-react"

interface Turbine { id: number; name: string; status: string; powerOutput: number; capacity: number }
interface CO2TrackerProps { turbineData: Turbine[] }

const KG_CO2_PER_KWH = 0.42
const HOURS_PER_MONTH = 730
const CF_PROFILE = [0.38, 0.41, 0.44, 0.36, 0.30, 0.27, 0.29, 0.31, 0.38, 0.42, 0.45, 0.40]
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

// Animated counter hook: counts from 0 → target over ~1.4s
function useAnimatedCounter(target: number, duration = 1400) {
    const [value, setValue] = useState(0)
    const rafRef = useRef<number>()
    useEffect(() => {
        const start = performance.now()
        const animate = (now: number) => {
            const pct = Math.min((now - start) / duration, 1)
            // Ease-out cubic
            const eased = 1 - Math.pow(1 - pct, 3)
            setValue(Math.round(eased * target))
            if (pct < 1) rafRef.current = requestAnimationFrame(animate)
        }
        rafRef.current = requestAnimationFrame(animate)
        return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
    }, [target, duration])
    return value
}

// Floating leaf particles in hero
function LeafParticle({ delay, left }: { delay: number; left: number }) {
    return (
        <div
            className="absolute bottom-0 pointer-events-none text-emerald-400/30 text-lg select-none"
            style={{
                left: `${left}%`,
                animation: `float-up ${2.5 + delay}s ease-out infinite`,
                animationDelay: `${delay}s`,
            }}
        >
            🍃
        </div>
    )
}

const ENERGY_COLORS = ["#059669", "#0ea5e9", "#f59e0b"]

export function CO2Tracker({ turbineData }: CO2TrackerProps) {
    const installedCapacityKW = turbineData.reduce((s, t) => s + t.capacity, 0)

    const monthlyData = (() => {
        let cumCO2 = 0
        return MONTHS.map((month, i) => {
            const generatedKWh = installedCapacityKW * CF_PROFILE[i] * HOURS_PER_MONTH
            const co2SavedKg = generatedKWh * KG_CO2_PER_KWH
            cumCO2 += co2SavedKg / 1000
            return {
                month,
                generatedMWh: Math.round(generatedKWh / 1000),
                co2SavedTonnes: Math.round(co2SavedKg / 1000),
                cumulativeTonnes: Math.round(cumCO2),
            }
        })
    })()

    const lifetimeCO2 = monthlyData[monthlyData.length - 1].cumulativeTonnes
    const lifetimeMWh = monthlyData.reduce((s, m) => s + m.generatedMWh, 0)
    const treesSaved = Math.round(lifetimeCO2 * 1000 / 21)
    const carsTaken = Math.round(lifetimeCO2 / 4.6)
    const homesPowered = Math.round(lifetimeMWh / 10.6)

    // Animated counters
    const animCO2 = useAnimatedCounter(lifetimeCO2)
    const animTrees = useAnimatedCounter(treesSaved, 1600)
    const animCars = useAnimatedCounter(carsTaken, 1800)
    const animHomes = useAnimatedCounter(homesPowered, 2000)

    const energySplit = [
        { name: "Grid Export", value: 72 },
        { name: "Local Homes", value: 18 },
        { name: "Industry", value: 10 },
    ]

    return (
        <div className="space-y-6 anim-slide-in-up">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                        <Leaf className="h-6 w-6 text-emerald-500" />
                        CO₂ Savings Tracker
                    </h2>
                    <p className="text-muted-foreground text-sm">
                        Environmental impact from {(installedCapacityKW / 1000).toFixed(1)} MW installed capacity
                    </p>
                </div>
                <div className="flex items-center gap-2 text-xs text-emerald-500 font-semibold bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/20">
                    <TrendingUp className="h-3.5 w-3.5" /> Carbon Positive
                </div>
            </div>

            {/* Hero card */}
            <div
                className="relative rounded-2xl overflow-hidden"
                style={{
                    background: "linear-gradient(135deg, #064e3b 0%, #065f46 40%, #047857 70%, #059669 100%)",
                    boxShadow: "0 0 40px rgba(5, 150, 105, 0.3), 0 0 80px rgba(5, 150, 105, 0.1)",
                }}
            >
                {/* Shimmer overlay */}
                <div className="absolute inset-0 anim-shimmer pointer-events-none" />
                {/* Floating leaves */}
                {[5, 15, 25, 38, 50, 62, 74, 86, 93].map((l, i) => (
                    <LeafParticle key={l} delay={(i * 0.35) % 3} left={l} />
                ))}
                {/* Grid pattern */}
                <div className="absolute inset-0 opacity-10"
                    style={{ backgroundImage: "radial-gradient(circle, #ffffff 1px, transparent 1px)", backgroundSize: "24px 24px" }} />

                <div className="relative p-6 md:p-8">
                    <p className="text-emerald-200/70 text-xs font-bold uppercase tracking-widest mb-2">Lifetime CO₂ Avoided</p>
                    <div className="flex flex-col md:flex-row md:items-end gap-6 md:gap-12">
                        {/* Big number */}
                        <div>
                            <div className="text-6xl md:text-7xl font-black text-white tabular-nums leading-none">
                                {animCO2.toLocaleString()}
                            </div>
                            <div className="text-emerald-200 font-medium text-lg mt-1">tonnes of CO₂</div>
                        </div>
                        {/* Equivalents */}
                        <div className="grid grid-cols-3 gap-4 md:gap-8">
                            {[
                                { icon: "🌳", label: "Trees", value: animTrees, color: "text-green-300" },
                                { icon: "🚗", label: "Cars Off Road", value: animCars, color: "text-blue-300" },
                                { icon: "🏠", label: "Homes Powered", value: animHomes, color: "text-purple-300" },
                            ].map(({ icon, label, value, color }) => (
                                <div key={label} className="text-center">
                                    <div className="text-2xl mb-1 anim-float-y">{icon}</div>
                                    <div className={`text-2xl md:text-3xl font-black ${color} tabular-nums`}>
                                        {value.toLocaleString()}
                                    </div>
                                    <div className="text-[10px] text-emerald-200/60 font-medium uppercase tracking-wide mt-0.5">{label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* KPI row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: "Total Generated", value: `${lifetimeMWh.toLocaleString()} MWh`, icon: <Zap className="h-4 w-4 text-yellow-500" />, color: "#eab308" },
                    { label: "Monthly Avg CO₂", value: `${Math.round(lifetimeCO2 / 12)} t`, icon: <Leaf className="h-4 w-4 text-emerald-500" />, color: "#059669" },
                    { label: "Installed Capacity", value: `${(installedCapacityKW / 1000).toFixed(1)} MW`, icon: <Wind className="h-4 w-4 text-blue-400" />, color: "#0ea5e9" },
                    { label: "Avg Capacity Factor", value: `${(CF_PROFILE.reduce((s, v) => s + v, 0) / 12 * 100).toFixed(0)}%`, icon: <TrendingUp className="h-4 w-4 text-teal-500" />, color: "#14b8a6" },
                ].map(({ label, value, icon, color }) => (
                    <Card key={label} className="hover:scale-105 transition-transform duration-200 overflow-hidden relative">
                        <div className="absolute inset-0 pointer-events-none" style={{ background: `linear-gradient(135deg, ${color}08, ${color}04)` }} />
                        <CardContent className="pt-4 relative z-10">
                            <div className="flex items-center gap-2 mb-1">{icon}<span className="text-xs text-muted-foreground">{label}</span></div>
                            <div className="text-xl font-bold" style={{ color }}>{value}</div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Charts row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Cumulative CO₂ */}
                <Card className="overflow-hidden">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm">Cumulative CO₂ Reduction</CardTitle>
                        <CardDescription className="text-xs">Running total tonnes avoided over 12 months</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={240}>
                            <AreaChart data={monthlyData}>
                                <defs>
                                    <linearGradient id="co2Grad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#059669" stopOpacity={0.6} />
                                        <stop offset="95%" stopColor="#059669" stopOpacity={0.02} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                                <XAxis dataKey="month" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                                <Tooltip
                                    contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 11 }}
                                    formatter={(v: any) => [`${v} t`, "CO₂ avoided"]}
                                />
                                <Area type="monotone" dataKey="cumulativeTonnes" stroke="#059669" strokeWidth={2.5}
                                    fill="url(#co2Grad)" name="Cumulative CO₂ (t)" dot={false}
                                    activeDot={{ r: 5, fill: "#059669", stroke: "#fff", strokeWidth: 2 }}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Monthly breakdown */}
                <Card className="overflow-hidden">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm">Monthly Generation vs CO₂</CardTitle>
                        <CardDescription className="text-xs">Generation (MWh) and offset (t) per month</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={240}>
                            <AreaChart data={monthlyData}>
                                <defs>
                                    <linearGradient id="mwhGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.45} />
                                        <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.02} />
                                    </linearGradient>
                                    <linearGradient id="co2MoGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.5} />
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                                <XAxis dataKey="month" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 11 }} />
                                <Area type="monotone" dataKey="generatedMWh" stroke="#0ea5e9" strokeWidth={2}
                                    fill="url(#mwhGrad)" name="Generated (MWh)" dot={false} />
                                <Area type="monotone" dataKey="co2SavedTonnes" stroke="#10b981" strokeWidth={2}
                                    fill="url(#co2MoGrad)" name="CO₂ Offset (t)" dot={false} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>

            {/* Bottom row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Energy split donut */}
                <Card className="overflow-hidden">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm">Energy Destination</CardTitle>
                        <CardDescription className="text-xs">Where generated electricity flows</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={240}>
                            <PieChart>
                                <Pie
                                    data={energySplit}
                                    cx="50%" cy="50%"
                                    innerRadius={58} outerRadius={95}
                                    paddingAngle={4}
                                    dataKey="value"
                                    startAngle={90} endAngle={450}
                                >
                                    {energySplit.map((_, i) => (
                                        <Cell key={i} fill={ENERGY_COLORS[i]} stroke="transparent" />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 11 }}
                                    formatter={(v) => [`${v}%`, "Share"]}
                                />
                                <Legend iconType="circle" iconSize={8}
                                    formatter={(v) => <span style={{ fontSize: 11 }}>{v}</span>}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Per-turbine contribution */}
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm">Per-Turbine CO₂ Offset</CardTitle>
                        <CardDescription className="text-xs">Annual estimated CO₂ avoided per turbine</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {turbineData.map((t, idx) => {
                                const annualMWh = (t.capacity * 0.36 * 8760) / 1000
                                const tCO2 = Math.round((annualMWh * 1000 * KG_CO2_PER_KWH) / 1000)
                                const share = lifetimeCO2 > 0 ? (tCO2 / lifetimeCO2) * 100 : 0
                                const isOff = t.status !== "operational"
                                const barColor = isOff ? "#f59e0b" : "#059669"
                                return (
                                    <div key={t.id} className="flex items-center gap-3 text-sm group">
                                        <span className="w-14 font-semibold shrink-0 text-xs">{t.name}</span>
                                        <div className="flex-1 bg-muted/60 rounded-full h-3 overflow-hidden relative">
                                            <div
                                                className="h-3 rounded-full transition-all duration-1000"
                                                style={{
                                                    width: `${share}%`,
                                                    background: `linear-gradient(90deg, ${barColor}, ${barColor}88)`,
                                                    boxShadow: `0 0 8px ${barColor}55`,
                                                    animationDelay: `${idx * 0.1}s`,
                                                }}
                                            />
                                        </div>
                                        <span className="w-14 text-right font-bold text-xs" style={{ color: barColor }}>
                                            {isOff ? "—" : `${tCO2} t`}
                                        </span>
                                    </div>
                                )
                            })}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
