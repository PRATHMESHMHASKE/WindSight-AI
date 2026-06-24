"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { IndianRupee, DollarSign, TrendingUp, Zap } from "lucide-react"

interface Turbine {
    id: number
    name: string
    location: string
    status: string
    powerOutput: number
    capacity: number
    efficiency: number
}

interface RevenueEstimatorProps {
    turbineData: Turbine[]
}

const HOURS_PER_DAY = 24
const DAYS_PER_MONTH = 30
const DAYS_PER_YEAR = 365

export function RevenueEstimator({ turbineData }: RevenueEstimatorProps) {
    const [rate, setRate] = useState<number>(4.5)
    const [currency, setCurrency] = useState<"INR" | "USD">("INR")
    const [period, setPeriod] = useState<"daily" | "monthly" | "annual">("monthly")

    const multiplier =
        period === "daily" ? HOURS_PER_DAY : period === "monthly" ? HOURS_PER_DAY * DAYS_PER_MONTH : HOURS_PER_DAY * DAYS_PER_YEAR

    const symbol = currency === "INR" ? "₹" : "$"

    const getRevenue = (powerKW: number) => {
        const energyKWh = powerKW * multiplier
        return energyKWh * rate
    }

    const totalRevenue = turbineData.reduce((s, t) => s + getRevenue(t.powerOutput), 0)
    const maxRevenue = turbineData.reduce((s, t) => s + getRevenue(t.capacity), 0)

    const formatCurrency = (val: number) => {
        if (currency === "INR") {
            if (val >= 1e7) return `${symbol}${(val / 1e7).toFixed(2)} Cr`
            if (val >= 1e5) return `${symbol}${(val / 1e5).toFixed(2)} L`
            return `${symbol}${val.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`
        }
        if (val >= 1e6) return `${symbol}${(val / 1e6).toFixed(2)}M`
        if (val >= 1e3) return `${symbol}${(val / 1e3).toFixed(1)}K`
        return `${symbol}${val.toFixed(0)}`
    }

    return (
        <div className="space-y-6">
            {/* Config panel */}
            <Card className="border-primary/30 bg-primary/5">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        {currency === "INR" ? <IndianRupee className="h-5 w-5 text-primary" /> : <DollarSign className="h-5 w-5 text-primary" />}
                        Revenue Calculator Settings
                    </CardTitle>
                    <CardDescription>Configure your energy tariff and reporting period</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-2">
                            <Label htmlFor="rate">Energy Rate ({symbol}/kWh)</Label>
                            <Input
                                id="rate"
                                type="number"
                                min={0}
                                step={0.1}
                                value={rate}
                                onChange={(e) => setRate(parseFloat(e.target.value) || 0)}
                                className="text-lg font-semibold"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Currency</Label>
                            <Select value={currency} onValueChange={(v) => setCurrency(v as "INR" | "USD")}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="INR">₹ Indian Rupee (INR)</SelectItem>
                                    <SelectItem value="USD">$ US Dollar (USD)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Period</Label>
                            <Select value={period} onValueChange={(v) => setPeriod(v as any)}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="daily">Daily</SelectItem>
                                    <SelectItem value="monthly">Monthly</SelectItem>
                                    <SelectItem value="annual">Annual</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Fleet total */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="md:col-span-1 border-primary/40">
                    <CardContent className="pt-6">
                        <p className="text-sm text-muted-foreground">Fleet Revenue ({period})</p>
                        <p className="text-3xl font-bold text-primary mt-1">{formatCurrency(totalRevenue)}</p>
                        <Progress value={(totalRevenue / maxRevenue) * 100} className="mt-3" />
                        <p className="text-xs text-muted-foreground mt-1">
                            {((totalRevenue / maxRevenue) * 100).toFixed(1)}% of max potential
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <p className="text-sm text-muted-foreground">Max Potential ({period})</p>
                        <p className="text-3xl font-bold mt-1">{formatCurrency(maxRevenue)}</p>
                        <p className="text-xs text-muted-foreground mt-2">At 100% capacity</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <p className="text-sm text-muted-foreground">Revenue Gap ({period})</p>
                        <p className="text-3xl font-bold text-red-500 mt-1">{formatCurrency(maxRevenue - totalRevenue)}</p>
                        <p className="text-xs text-muted-foreground mt-2">Lost to faults & downtime</p>
                    </CardContent>
                </Card>
            </div>

            {/* Per-turbine breakdown */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-primary" />
                        Per-Turbine Revenue ({period})
                    </CardTitle>
                    <CardDescription>Revenue breakdown for each turbine at {symbol}{rate}/kWh</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        {[...turbineData]
                            .sort((a, b) => getRevenue(b.powerOutput) - getRevenue(a.powerOutput))
                            .map((turbine) => {
                                const rev = getRevenue(turbine.powerOutput)
                                const maxRev = getRevenue(turbine.capacity)
                                const pct = maxRev > 0 ? (rev / maxRev) * 100 : 0
                                return (
                                    <div key={turbine.id} className="flex items-center gap-4">
                                        <div className="w-16 text-sm font-semibold">{turbine.name}</div>
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-xs text-muted-foreground">{turbine.location}</span>
                                                <div className="flex items-center gap-2">
                                                    <Badge
                                                        variant={turbine.status === "operational" ? "default" : turbine.status === "maintenance" ? "secondary" : "destructive"}
                                                        className="text-xs"
                                                    >
                                                        {turbine.status}
                                                    </Badge>
                                                    <span className="text-sm font-bold text-primary">{formatCurrency(rev)}</span>
                                                </div>
                                            </div>
                                            <Progress value={pct} className="h-2" />
                                        </div>
                                        <div className="w-16 text-right text-xs text-muted-foreground">
                                            <Zap className="h-3 w-3 inline mr-0.5" />
                                            {turbine.powerOutput.toFixed(0)} kW
                                        </div>
                                    </div>
                                )
                            })}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
