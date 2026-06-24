"use client"
import { useState, useEffect, useMemo, useCallback } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import {
  Wind, Zap, AlertTriangle, CheckCircle, Settings,
  TrendingUp, Activity, Clock, MapPin, Brain, BarChart3,
  Wrench, Sun, Moon, Search, GitCompareArrows, Compass,
  IndianRupee, BellRing, BellOff, GripVertical, Map,
  Flame, Leaf, ChevronRight, Gauge, Shield, Radio, ArrowUpRight,
} from "lucide-react"
import { useTheme } from "next-themes"
import { TurbineDetailView } from "./turbine-detail-view"
import { RealTimeMonitoring } from "./real-time-monitoring"
import { MLPredictionsPanel } from "./ml-predictions-panel"
import { AdvancedAnalyticsDashboard } from "./advanced-analytics-dashboard"
import { MaintenanceRecommendations } from "./maintenance-recommendations"
import { TurbineComparison } from "./turbine-comparison"
import { WindRoseChart } from "./wind-rose-chart"
import { RevenueEstimator } from "./revenue-estimator"
import { SparklineChart, generateSparklineData } from "./sparkline-chart"
import { AIChatbot } from "./ai-chatbot"
import { AnomalyDetector } from "./anomaly-detector"
import { FarmMap } from "./farm-map"
import { EnergyFlow } from "./energy-flow"
import { WindHeatmap } from "./wind-heatmap"
import { CO2Tracker } from "./co2-tracker"
import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor,
  useSensor, useSensors, DragEndEvent,
} from "@dnd-kit/core"
import {
  arrayMove, SortableContext, sortableKeyboardCoordinates,
  horizontalListSortingStrategy, useSortable,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"

// ── Data ─────────────────────────────────────────────────────────────────────
const turbineData = [
  { id: 1, name: "WT-001", location: "North Field Alpha", status: "operational", powerOutput: 2850.5, capacity: 3000, windSpeed: 12.5, temperature: 45.3, efficiency: 95.0, lastMaintenance: "2024-01-15" },
  { id: 2, name: "WT-002", location: "North Field Alpha", status: "operational", powerOutput: 2780.3, capacity: 3000, windSpeed: 12.1, temperature: 45.1, efficiency: 92.7, lastMaintenance: "2024-01-20" },
  { id: 3, name: "WT-003", location: "North Field Beta", status: "maintenance", powerOutput: 0, capacity: 2500, windSpeed: 0, temperature: 25.2, efficiency: 0, lastMaintenance: "2024-02-01" },
  { id: 4, name: "WT-004", location: "South Ridge", status: "operational", powerOutput: 2150.4, capacity: 2300, windSpeed: 10.8, temperature: 42.3, efficiency: 93.5, lastMaintenance: "2024-01-10" },
  { id: 5, name: "WT-005", location: "South Ridge", status: "fault", powerOutput: 850.2, capacity: 2300, windSpeed: 8.5, temperature: 58.7, efficiency: 37.0, lastMaintenance: "2024-01-25" },
  { id: 6, name: "WT-006", location: "East Valley", status: "operational", powerOutput: 2320.6, capacity: 2400, windSpeed: 11.9, temperature: 43.8, efficiency: 96.7, lastMaintenance: "2024-01-18" },
]
const allLocations = [...new Set(turbineData.map((t) => t.location))]
const initialAlerts = [
  { id: 1, turbine: "WT-005", type: "critical", message: "Elevated gearbox temperature detected - potential bearing wear", timestamp: "2 hours ago", component: "gearbox" },
  { id: 2, turbine: "WT-003", type: "warning", message: "Scheduled maintenance in progress - blade inspection", timestamp: "1 day ago", component: "blade" },
  { id: 3, turbine: "WT-001", type: "info", message: "Slight increase in vibration levels - monitoring required", timestamp: "3 days ago", component: "bearing" },
]
const INITIAL_KPI_ORDER = ["power", "operational", "efficiency", "alerts"]

// ── Status helpers ─────────────────────────────────────────────────────────────
const STATUS_CONFIG = {
  operational: { color: "#10b981", bg: "gradient-card-green", dot: "status-dot-operational", label: "Operational" },
  maintenance: { color: "#f59e0b", bg: "gradient-card-amber", dot: "status-dot-maintenance", label: "Maintenance" },
  fault: { color: "#ef4444", bg: "gradient-card-red", dot: "status-dot-fault", label: "Fault" },
} as const

// ── Animated turbine SVG ────────────────────────────────────────────────────
function AnimatedTurbineIcon({ className = "", speed = "normal" }: { className?: string; speed?: "fast" | "normal" | "slow" }) {
  const cls = speed === "fast" ? "turbine-blades-fast" : speed === "slow" ? "turbine-blades-slow" : "turbine-blades"
  return (
    <svg viewBox="0 0 40 40" className={`turbine-icon ${className}`} fill="currentColor">
      <rect x="19" y="22" width="2" height="14" rx="1" />
      <circle cx="20" cy="20" r="2.5" />
      <g className={cls} style={{ transformOrigin: "20px 20px" }}>
        <ellipse cx="20" cy="11" rx="2" ry="9" />
        <ellipse cx="20" cy="11" rx="2" ry="9" transform="rotate(120 20 20)" />
        <ellipse cx="20" cy="11" rx="2" ry="9" transform="rotate(240 20 20)" />
      </g>
    </svg>
  )
}

// ── Premium KPI Card ─────────────────────────────────────────────────────────
interface KPICardProps {
  id: string; totalPowerOutput: number; totalCapacity: number
  operationalTurbines: number; turbineCount: number
  averageEfficiency: number; alertCount: number
}

const KPI_META = {
  power: {
    title: "Total Power Output",
    icon: Zap,
    color: "#10b981",
    gradClass: "gradient-card-green",
    accentColor: "rgb(16,185,129)",
    format: (v: KPICardProps) => `${(v.totalPowerOutput / 1000).toFixed(2)} MW`,
    sub: (v: KPICardProps) => `${((v.totalPowerOutput / v.totalCapacity) * 100).toFixed(1)}% capacity`,
    progress: (v: KPICardProps) => (v.totalPowerOutput / v.totalCapacity) * 100,
    trend: "+2.4%",
  },
  operational: {
    title: "Fleet Availability",
    icon: CheckCircle,
    color: "#3b82f6",
    gradClass: "gradient-card-blue",
    accentColor: "rgb(59,130,246)",
    format: (v: KPICardProps) => `${v.operationalTurbines}/${v.turbineCount}`,
    sub: (v: KPICardProps) => `${((v.operationalTurbines / v.turbineCount) * 100).toFixed(0)}% uptime`,
    progress: (v: KPICardProps) => (v.operationalTurbines / v.turbineCount) * 100,
    trend: "Stable",
  },
  efficiency: {
    title: "Avg Efficiency",
    icon: TrendingUp,
    color: "#8b5cf6",
    gradClass: "gradient-card-purple",
    accentColor: "rgb(139,92,246)",
    format: (v: KPICardProps) => `${v.averageEfficiency.toFixed(1)}%`,
    sub: () => "Fleet performance",
    progress: (v: KPICardProps) => v.averageEfficiency,
    trend: "+0.8%",
  },
  alerts: {
    title: "Active Alerts",
    icon: AlertTriangle,
    color: "#ef4444",
    gradClass: "gradient-card-red",
    accentColor: "rgb(239,68,68)",
    format: (v: KPICardProps) => `${v.alertCount}`,
    sub: () => "Requires attention",
    progress: () => 0,
    trend: "Action needed",
  },
}

function SortableKPICard(props: KPICardProps) {
  const { id } = props
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id })
  const meta = KPI_META[id as keyof typeof KPI_META]
  if (!meta) return null

  const Icon = meta.icon
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 50 : undefined,
  }
  const pct = meta.progress(props)

  return (
    <div ref={setNodeRef} style={style} className={`relative rounded-2xl border border-border/60 p-5 overflow-hidden anim-slide-in-up transition-all duration-300 hover:border-border hover:shadow-xl hover:-translate-y-1 group ${meta.gradClass}`}>
      {/* Animated shimmer overlay */}
      <div className="absolute inset-0 anim-shimmer pointer-events-none" />
      {/* Drag handle */}
      <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-50 cursor-grab transition-opacity touch-none" {...attributes} {...listeners}>
        <GripVertical className="h-3.5 w-3.5 text-muted-foreground" />
      </div>
      {/* Accent bar at top */}
      <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl" style={{ background: `linear-gradient(90deg, ${meta.accentColor}, ${meta.accentColor}44)` }} />
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest mb-1">{meta.title}</p>
          <div className="text-3xl font-black tracking-tight leading-none" style={{ color: meta.accentColor }}>
            {meta.format(props)}
          </div>
        </div>
        <div className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0" style={{ background: meta.accentColor + "18", border: `1.5px solid ${meta.accentColor}28` }}>
          <Icon className="h-5 w-5" style={{ color: meta.accentColor }} />
        </div>
      </div>
      {/* Sub + trend */}
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs text-muted-foreground">{meta.sub(props)}</p>
        <span className="text-[11px] font-semibold flex items-center gap-0.5" style={{ color: meta.accentColor }}>
          <ArrowUpRight className="h-3 w-3" />{meta.trend}
        </span>
      </div>
      {/* Progress bar */}
      {pct > 0 && (
        <div className="w-full bg-muted/50 rounded-full h-1.5 overflow-hidden">
          <div
            className="h-1.5 rounded-full transition-all duration-1000"
            style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${meta.accentColor}, ${meta.accentColor}88)`, boxShadow: `0 0 8px ${meta.accentColor}55` }}
          />
        </div>
      )}
    </div>
  )
}

// ── Nav items ─────────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { id: "realtime", label: "Real-Time", icon: Activity },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "ml", label: "ML Models", icon: Brain },
  { id: "maintenance", label: "Maintenance", icon: Wrench },
  { id: "compare", label: "Compare", icon: GitCompareArrows },
  { id: "windrose", label: "Wind Rose", icon: Compass },
  { id: "revenue", label: "Revenue", icon: IndianRupee },
  { id: "farmmap", label: "Farm Map", icon: Map },
  { id: "energyflow", label: "Energy Flow", icon: Zap },
  { id: "heatmap", label: "Heatmap", icon: Flame },
  { id: "co2", label: "CO₂ Tracker", icon: Leaf },
]

// ── Professional Header ───────────────────────────────────────────────────────
function DashboardHeader({ onBack, onNavigate, activeView }: {
  onBack?: () => void; onNavigate?: (view: string) => void; activeView?: string
}) {
  const { theme, setTheme } = useTheme()
  return (
    <header className="header-premium sticky top-0 z-40">
      <div className="px-4 md:px-8 py-3.5">
        <div className="flex items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-3 cursor-pointer shrink-0 group" onClick={onBack}>
            <div className="relative">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-lg"
                style={{ background: "linear-gradient(135deg, #0ea370, #3b82f6)" }}>
                <AnimatedTurbineIcon className="h-5 w-5" speed="normal" />
              </div>
              <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-background anim-live" />
            </div>
            <div>
              <h1 className="text-[15px] font-black tracking-tight leading-none">
                <span className="text-gradient-brand">Wind</span>
                <span className="text-foreground">Sight</span>
              </h1>
              <p className="text-[10px] text-muted-foreground leading-none mt-0.5 font-medium">Predictive Maintenance Platform</p>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center gap-1.5 overflow-x-auto flex-1 justify-center scrollbar-hide">
            {onBack ? (
              <Button variant="outline" size="sm" onClick={onBack} className="shrink-0 rounded-xl text-xs font-semibold">
                ← Back to Dashboard
              </Button>
            ) : (
              <div className="flex items-center gap-1 flex-wrap justify-center">
                {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => onNavigate?.(id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-semibold border transition-all duration-200 whitespace-nowrap ${activeView === id
                      ? "nav-pill-active"
                      : "border-border/50 text-muted-foreground hover:text-foreground hover:border-border hover:bg-muted/50"
                      }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="live-badge hidden sm:inline-flex">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 anim-live" />
              LIVE
            </div>
            <Button
              variant="outline" size="icon"
              className="h-8 w-8 rounded-xl border-border/60 relative overflow-hidden"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="Toggle theme"
            >
              <Sun className="h-3.5 w-3.5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0 absolute" />
              <Moon className="h-3.5 w-3.5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}

// ── Professional Hero/Summary Bar ─────────────────────────────────────────────
function DashboardHero({
  totalPowerOutput, totalCapacity, operationalTurbines, turbineCount, averageEfficiency, alertCount
}: {
  totalPowerOutput: number; totalCapacity: number; operationalTurbines: number;
  turbineCount: number; averageEfficiency: number; alertCount: number;
}) {
  return (
    <div className="relative rounded-3xl overflow-hidden border border-border/40 bg-card shadow-sm">
      {/* Background gradient orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-16 -left-16 w-64 h-64 rounded-full opacity-20 blur-3xl"
          style={{ background: "radial-gradient(circle, #10b981, transparent)" }} />
        <div className="absolute -bottom-16 -right-16 w-64 h-64 rounded-full opacity-15 blur-3xl"
          style={{ background: "radial-gradient(circle, #3b82f6, transparent)" }} />
      </div>

      <div className="relative p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          {/* Left: Title */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="live-badge">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 anim-live" />
                System Online
              </div>
              <span className="text-xs text-muted-foreground font-medium">Last updated: just now</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-black tracking-tight">
              <span className="text-gradient-brand">Wind Farm</span>{" "}
              <span className="text-foreground">Operations</span>
            </h2>
            <p className="text-sm text-muted-foreground mt-1 font-medium">
              {operationalTurbines} of {turbineCount} turbines operational ·{" "}
              {((operationalTurbines / turbineCount) * 100).toFixed(0)}% fleet availability
            </p>
          </div>

          {/* Right: Quick stats */}
          <div className="flex items-center gap-4 flex-wrap">
            {[
              { label: "Power", value: `${(totalPowerOutput / 1000).toFixed(2)} MW`, color: "#10b981", icon: Zap },
              { label: "Efficiency", value: `${averageEfficiency.toFixed(1)}%`, color: "#8b5cf6", icon: TrendingUp },
              { label: "Alerts", value: `${alertCount}`, color: alertCount > 0 ? "#ef4444" : "#10b981", icon: Shield },
            ].map(({ label, value, color, icon: Icon }) => (
              <div key={label} className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border border-border/60 bg-background/60 backdrop-blur-sm">
                <div className="w-7 h-7 rounded-xl flex items-center justify-center" style={{ background: color + "18" }}>
                  <Icon className="h-3.5 w-3.5" style={{ color }} />
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">{label}</p>
                  <p className="text-sm font-black leading-none" style={{ color }}>{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Turbine Status Card ────────────────────────────────────────────────────────
function TurbineCard({ turbine, sparkline, onClick }: {
  turbine: typeof turbineData[0]; sparkline: number[]; onClick: () => void
}) {
  const cfg = STATUS_CONFIG[turbine.status as keyof typeof STATUS_CONFIG]
  const capPct = turbine.capacity > 0 ? (turbine.powerOutput / turbine.capacity) * 100 : 0
  return (
    <div
      onClick={onClick}
      className={`turbine-card rounded-2xl border border-border/60 p-5 ${cfg.bg} group`}
    >
      {/* Status top bar */}
      <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl"
        style={{ background: `linear-gradient(90deg, ${cfg.color}, ${cfg.color}44)` }} />

      {/* Header row */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-sm" style={{ background: cfg.color + "1e", border: `1.5px solid ${cfg.color}33`, color: cfg.color }}>
              <AnimatedTurbineIcon
                className="h-7 w-7"
                speed={turbine.status === "operational" ? "fast" : "slow"}
              />
            </div>
            <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-card ${cfg.dot}`}
              style={{ animation: turbine.status === "fault" ? "pulse 0.9s infinite" : "pulse 2.5s infinite" }} />
          </div>
          <div>
            <h3 className="font-bold text-sm text-foreground leading-none">{turbine.name}</h3>
            <p className="text-[11px] text-muted-foreground mt-0.5 flex items-center gap-1 font-medium">
              <MapPin className="h-2.5 w-2.5" />{turbine.location}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg"
            style={{ background: cfg.color + "1a", color: cfg.color, border: `1px solid ${cfg.color}30` }}
          >
            {cfg.label}
          </span>
          <ChevronRight className="h-4 w-4 text-muted-foreground/50 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
        </div>
      </div>

      {/* Metrics grid */}
      <div className="grid grid-cols-2 gap-2.5 mb-4">
        {[
          { label: "Power Output", value: turbine.powerOutput > 0 ? `${turbine.powerOutput.toFixed(0)} kW` : "Offline", icon: Zap, color: "#f59e0b" },
          { label: "Wind Speed", value: `${turbine.windSpeed.toFixed(1)} m/s`, icon: Wind, color: "#3b82f6" },
          { label: "Temperature", value: `${turbine.temperature.toFixed(1)}°C`, icon: Gauge, color: turbine.temperature > 55 ? "#ef4444" : "#8b5cf6" },
          { label: "Efficiency", value: turbine.efficiency > 0 ? `${turbine.efficiency.toFixed(1)}%` : "—", icon: TrendingUp, color: cfg.color },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-xl bg-background/40 px-3 py-2.5 border border-border/30">
            <div className="flex items-center gap-1.5 mb-0.5">
              <Icon className="h-3 w-3" style={{ color }} />
              <span className="text-[10px] text-muted-foreground font-semibold">{label}</span>
            </div>
            <span className="text-sm font-bold text-foreground">{value}</span>
          </div>
        ))}
      </div>

      {/* Capacity bar */}
      <div className="mb-3 space-y-1.5">
        <div className="flex justify-between text-[10px] text-muted-foreground font-medium">
          <span>Capacity Utilisation</span>
          <span className="font-bold" style={{ color: cfg.color }}>{capPct.toFixed(1)}%</span>
        </div>
        <div className="w-full bg-background/40 rounded-full h-1.5 overflow-hidden">
          <div
            className="h-1.5 rounded-full transition-all duration-700"
            style={{ width: `${capPct}%`, background: `linear-gradient(90deg, ${cfg.color}, ${cfg.color}88)`, boxShadow: `0 0 6px ${cfg.color}66` }}
          />
        </div>
      </div>

      {/* Sparkline */}
      {turbine.powerOutput > 0 && (
        <div>
          <p className="text-[10px] text-muted-foreground mb-1 font-semibold">7-day power trend</p>
          <SparklineChart data={sparkline} color={cfg.color} height={40} />
        </div>
      )}
    </div>
  )
}

// ── Alert badge row ────────────────────────────────────────────────────────────
const ALERT_STYLE = {
  critical: { color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/20", icon: AlertTriangle },
  warning: { color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20", icon: AlertTriangle },
  info: { color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20", icon: Activity },
}

// ── Site Footer ───────────────────────────────────────────────────────────────
function SiteFooter() {
  return (
    <footer className="site-footer mt-10">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 max-w-7xl mx-auto px-6">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-md flex items-center justify-center text-white"
            style={{ background: "linear-gradient(135deg, #0ea370, #3b82f6)" }}>
            <AnimatedTurbineIcon className="h-3 w-3" speed="slow" />
          </div>
          <span className="font-black text-foreground text-xs">WindSight</span>
          <span className="text-border">·</span>
          <span>Predictive Maintenance Platform</span>
        </div>
        <div className="flex items-center gap-4 text-muted-foreground">
          <span>v2.1.0</span>
          <span className="text-border">·</span>
          <span className="flex items-center gap-1">
            <Radio className="h-3 w-3 text-emerald-400" />
            All systems operational
          </span>
          <span className="text-border">·</span>
          <span>© 2025 WindSight</span>
        </div>
      </div>
    </footer>
  )
}

// ── Main component ─────────────────────────────────────────────────────────────
export function WindTurbineDashboard() {
  const [selectedTurbine, setSelectedTurbine] = useState<number | null>(null)
  const [sensorData, setSensorData] = useState({
  temperature: 0,
  vibration: 0,
  wind_speed: 0,
  rpm: 0,
  power_output: 0,
  prediction: ""
})

  const [activeView, setActiveView] = useState<
    "dashboard" | "detail" | "realtime" | "analytics" | "ml" | "maintenance" | "compare" | "windrose" | "revenue" | "farmmap" | "energyflow" | "heatmap" | "co2"
  >("dashboard")
  const [alertList, setAlertList] = useState(initialAlerts)
  const [acknowledgedIds, setAcknowledgedIds] = useState<Set<number>>(new Set())
  const [searchQuery, setSearchQuery] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [filterLocation, setFilterLocation] = useState("all")
  const [filterEfficiencyMin, setFilterEfficiencyMin] = useState(0)
  const [activeTab, setActiveTab] = useState("overview")

  useEffect(() => {
  const fetchData = async () => {
    try {
      const res = await fetch(
        "http://127.0.0.1:5000/api/predict-live"
      )

      const data = await res.json()

      setSensorData(data)

    } catch (error) {
      console.log(error)
    }
  }

  fetchData()

  const interval = setInterval(fetchData, 5000)

  return () => clearInterval(interval)

}, [])


  const acknowledgeAlert = (id: number) => setAcknowledgedIds((prev) => new Set([...prev, id]))
  const activeAlerts = alertList.filter((a) => !acknowledgedIds.has(a.id))
  const acknowledgedAlerts = alertList.filter((a) => acknowledgedIds.has(a.id))

  const filteredTurbines = useMemo(() => turbineData.filter((t) => {
    const matchSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) || t.location.toLowerCase().includes(searchQuery.toLowerCase())
    const matchStatus = filterStatus === "all" || t.status === filterStatus
    const matchLocation = filterLocation === "all" || t.location === filterLocation
    const matchEff = t.efficiency >= filterEfficiencyMin || t.status === "maintenance"
    return matchSearch && matchStatus && matchLocation && matchEff
  }), [searchQuery, filterStatus, filterLocation, filterEfficiencyMin])

  const sparklineData = useMemo(() => Object.fromEntries(turbineData.map((t) => [t.id, generateSparklineData(t.powerOutput)])), [])

  const [kpiOrder, setKpiOrder] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      try { const s = localStorage.getItem("windsight-kpi-order"); if (s) return JSON.parse(s) } catch { }
    }
    return INITIAL_KPI_ORDER
  })

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )
  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event
    if (over && active.id !== over.id) {
      setKpiOrder((prev) => {
        const next = arrayMove(prev, prev.indexOf(String(active.id)), prev.indexOf(String(over.id)))
        localStorage.setItem("windsight-kpi-order", JSON.stringify(next))
        return next
      })
    }
  }, [])

  const totalPowerOutput = turbineData.reduce((s, t) => s + t.powerOutput, 0)
  const totalCapacity = turbineData.reduce((s, t) => s + t.capacity, 0)
  const operationalTurbines = turbineData.filter((t) => t.status === "operational").length
  const averageEfficiency = turbineData.reduce((s, t) => s + t.efficiency, 0) / turbineData.length

  const kpiProps = { totalPowerOutput, totalCapacity, operationalTurbines, turbineCount: turbineData.length, averageEfficiency, alertCount: activeAlerts.length }

  const subViews: Record<string, React.ReactNode> = {
    detail: selectedTurbine ? <TurbineDetailView turbineId={selectedTurbine} onBack={() => { setActiveView("dashboard"); setSelectedTurbine(null) }} /> : null,
    realtime: <RealTimeMonitoring />,
    analytics: <AdvancedAnalyticsDashboard />,
    ml: <MLPredictionsPanel />,
    maintenance: <MaintenanceRecommendations />,
    compare: <TurbineComparison turbineData={turbineData} />,
    windrose: <WindRoseChart />,
    revenue: <RevenueEstimator turbineData={turbineData} />,
    farmmap: <FarmMap turbineData={turbineData} onSelectTurbine={(id) => { setSelectedTurbine(id); setActiveView("detail") }} />,
    energyflow: <EnergyFlow turbineData={turbineData} />,
    heatmap: <WindHeatmap />,
    co2: <CO2Tracker turbineData={turbineData} />,
  }

  if (activeView !== "dashboard") {
    return (
      <div className="min-h-screen bg-background gradient-mesh">
        <DashboardHeader onBack={() => { setActiveView("dashboard"); setSelectedTurbine(null) }} activeView={activeView} />
        <main className="container mx-auto px-4 md:px-6 py-6">{subViews[activeView]}</main>
        <AIChatbot turbineData={turbineData} />
        <SiteFooter />
      </div>
    )
  }

  const TABS = [
    { id: "overview", label: "Overview", badge: null },
    { id: "turbines", label: "Turbines", badge: null },
    { id: "alerts", label: "Alerts", badge: activeAlerts.length > 0 ? activeAlerts.length : null },
    { id: "maintenance", label: "Maintenance", badge: null },
    { id: "analytics", label: "Analytics", badge: null },
    { id: "ml", label: "ML", badge: null },
    { id: "settings", label: "Settings", badge: null },
  ]

  return (
  <div className="min-h-screen bg-background gradient-mesh">
    <DashboardHeader onNavigate={(v) => setActiveView(v as any)} />

    <main className="container mx-auto px-4 md:px-6 py-6 space-y-6">

      {/* Live Sensor Data */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        <div className="rounded-xl border p-4 bg-card">
          <h3 className="text-sm text-muted-foreground">
            Temperature
          </h3>
          <p className="text-2xl font-bold">
            {sensorData.temperature} °C
          </p>
        </div>

        <div className="rounded-xl border p-4 bg-card">
          <h3 className="text-sm text-muted-foreground">
            RPM
          </h3>
          <p className="text-2xl font-bold">
            {sensorData.rpm}
          </p>
        </div>

        <div className="rounded-xl border p-4 bg-card">
          <h3 className="text-sm text-muted-foreground">
            Prediction
          </h3>
          <p
            className={`text-2xl font-bold ${
              sensorData.prediction === "Fault Detected"
                ? "text-red-500"
                : "text-green-500"
            }`}
          >
            {sensorData.prediction}
          </p>
        </div>

      </div>

      <DashboardHero
        totalPowerOutput={totalPowerOutput}
        totalCapacity={totalCapacity}
        operationalTurbines={operationalTurbines}
        turbineCount={turbineData.length}
        averageEfficiency={averageEfficiency}
        alertCount={activeAlerts.length}
      />

      {/* KPI Cards continue here */}

        {/* ── KPI Cards ── */}
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={kpiOrder} strategy={horizontalListSortingStrategy}>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 group">
              {kpiOrder.map((id) => <SortableKPICard key={id} id={id} {...kpiProps} />)}
            </div>
          </SortableContext>
        </DndContext>

        {/* ── Tab Navigation ── */}
        <div className="flex items-center gap-1 overflow-x-auto">
          <div className="flex items-center gap-1 p-1 rounded-2xl bg-muted/60 border border-border/50 backdrop-blur-sm w-full">
            {TABS.map(({ id, label, badge }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 whitespace-nowrap flex-1 justify-center ${activeTab === id
                  ? "bg-card text-foreground shadow-sm border border-border/60"
                  : "text-muted-foreground hover:text-foreground"
                  }`}
              >
                {label}
                {badge !== null && (
                  <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center leading-none">
                    {badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* ── Tab Content ── */}

        {/* Overview */}
        {activeTab === "overview" && (
          <div className="space-y-6 anim-fade-in">
            <AnomalyDetector turbineData={turbineData} />
            {/* Critical alerts */}
            {activeAlerts.filter(a => a.type === "critical").length > 0 && (
              <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-red-500/15 flex items-center justify-center">
                    <AlertTriangle className="h-4 w-4 text-red-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-red-400">Critical Alerts</h3>
                    <p className="text-xs text-muted-foreground">Immediate action required</p>
                  </div>
                </div>
                {activeAlerts.filter(a => a.type === "critical").map((alert) => (
                  <div key={alert.id} className="flex items-start justify-between gap-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                    <div>
                      <p className="text-sm font-bold text-foreground">{alert.turbine} <span className="text-muted-foreground font-normal">— {alert.component}</span></p>
                      <p className="text-xs text-muted-foreground mt-0.5">{alert.message}</p>
                      <p className="text-[10px] text-muted-foreground/60 mt-1 flex items-center gap-1"><Clock className="h-2.5 w-2.5" />{alert.timestamp}</p>
                    </div>
                    <Button size="sm" variant="outline" className="shrink-0 h-7 text-xs rounded-xl border-red-500/30 hover:bg-red-500/10" onClick={() => acknowledgeAlert(alert.id)}>
                      <BellOff className="h-3 w-3 mr-1" /> Dismiss
                    </Button>
                  </div>
                ))}
              </div>
            )}
            {/* Fleet overview grid */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="section-title">
                    <Wind className="h-4 w-4 text-primary" /> Fleet Status
                  </h2>
                  <p className="section-subtitle mt-0.5">{operationalTurbines} of {turbineData.length} turbines operational</p>
                </div>
                <Badge variant="outline" className="rounded-xl text-xs font-semibold border-primary/30 text-primary bg-primary/5">
                  Live · {turbineData.length} units
                </Badge>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {turbineData.map((turbine) => (
                  <TurbineCard
                    key={turbine.id}
                    turbine={turbine}
                    sparkline={sparklineData[turbine.id]}
                    onClick={() => { setSelectedTurbine(turbine.id); setActiveView("detail") }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Turbines */}
        {activeTab === "turbines" && (
          <div className="space-y-4 anim-fade-in">
            <div className="rounded-2xl border border-border/60 bg-card p-5 space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Search className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">Search & Filter Turbines</h3>
                  <p className="text-xs text-muted-foreground">{filteredTurbines.length} of {turbineData.length} turbines shown</p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                  <Input placeholder="Search by name or location..." className="pl-9 rounded-xl h-9 text-sm" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                </div>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-38 rounded-xl h-9 text-sm"><SelectValue placeholder="Status" /></SelectTrigger>
                  <SelectContent>
                    {["all", "operational", "maintenance", "fault"].map(s => <SelectItem key={s} value={s}>{s === "all" ? "All Statuses" : s.charAt(0).toUpperCase() + s.slice(1)}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={filterLocation} onValueChange={setFilterLocation}>
                  <SelectTrigger className="w-44 rounded-xl h-9 text-sm"><SelectValue placeholder="Location" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Locations</SelectItem>
                    {allLocations.map(loc => <SelectItem key={loc} value={loc}>{loc}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-4 pt-1">
                <span className="text-xs text-muted-foreground whitespace-nowrap font-semibold">Min Efficiency</span>
                <Slider min={0} max={100} step={5} value={[filterEfficiencyMin]} onValueChange={([v]) => setFilterEfficiencyMin(v)} className="flex-1" />
                <span className="text-sm font-black w-10 text-right text-primary">{filterEfficiencyMin}%</span>
              </div>
            </div>
            {filteredTurbines.length === 0 ? (
              <div className="text-center py-20 text-muted-foreground">
                <Search className="h-12 w-12 mx-auto mb-4 opacity-20" />
                <p className="font-semibold text-foreground">No turbines found</p>
                <p className="text-sm mt-1">Try adjusting your search or filter criteria.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredTurbines.map((turbine) => (
                  <TurbineCard key={turbine.id} turbine={turbine} sparkline={sparklineData[turbine.id]} onClick={() => { setSelectedTurbine(turbine.id); setActiveView("detail") }} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Alerts */}
        {activeTab === "alerts" && (
          <div className="space-y-4 anim-fade-in">
            <div className="rounded-2xl border border-border/60 bg-card p-5">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
                    <BellRing className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm">System Alerts</h3>
                    <p className="text-xs text-muted-foreground">{activeAlerts.length} active · {acknowledgedAlerts.length} dismissed</p>
                  </div>
                </div>
              </div>
              {activeAlerts.length === 0 ? (
                <div className="text-center py-14 text-muted-foreground">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center mx-auto mb-3">
                    <CheckCircle className="h-7 w-7 text-emerald-500" />
                  </div>
                  <p className="font-bold text-foreground">All systems clear</p>
                  <p className="text-sm mt-1">No active alerts at this time.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {activeAlerts.map((alert) => {
                    const style = ALERT_STYLE[alert.type as keyof typeof ALERT_STYLE]
                    const Icon = style.icon
                    return (
                      <div key={alert.id} className={`flex items-start justify-between gap-4 p-4 rounded-xl border ${style.bg} ${style.border}`}>
                        <div className="flex gap-3">
                          <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${style.color}`} />
                          <div>
                            <div className="flex items-center gap-2 mb-0.5">
                              <span className="text-sm font-bold text-foreground">{alert.turbine}</span>
                              <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${style.bg} ${style.color}`}>{alert.type}</span>
                            </div>
                            <p className="text-xs text-muted-foreground">{alert.message}</p>
                            <p className="text-[10px] text-muted-foreground/60 mt-1 flex items-center gap-1"><Clock className="h-2.5 w-2.5" />{alert.timestamp}</p>
                          </div>
                        </div>
                        <Button size="sm" variant="ghost" className="shrink-0 h-7 text-xs rounded-xl" onClick={() => acknowledgeAlert(alert.id)}>
                          <BellOff className="h-3 w-3" />
                        </Button>
                      </div>
                    )
                  })}
                </div>
              )}
              {acknowledgedAlerts.length > 0 && (
                <div className="mt-6 pt-4 border-t border-border/40">
                  <p className="text-xs text-muted-foreground font-bold mb-3 flex items-center gap-1.5">
                    <BellOff className="h-3.5 w-3.5" /> Dismissed ({acknowledgedAlerts.length})
                  </p>
                  <div className="space-y-2 opacity-40">
                    {acknowledgedAlerts.map((alert) => (
                      <div key={alert.id} className="flex items-center gap-3 p-3 rounded-xl border border-border/30 bg-muted/30">
                        <CheckCircle className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                        <div>
                          <span className="text-xs font-semibold">{alert.turbine} — {alert.component}</span>
                          <p className="text-[10px] text-muted-foreground">{alert.message}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Maintenance */}
        {activeTab === "maintenance" && (
          <div className="space-y-4 anim-fade-in">
            <div className="rounded-2xl border border-border/60 bg-card p-5">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Wrench className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">Maintenance Schedule</h3>
                  <p className="text-xs text-muted-foreground">3 items tracked</p>
                </div>
              </div>
              <div className="space-y-3">
                {[
                  { title: "WT-003 — Gearbox Service", desc: "Scheduled gearbox oil change and inspection in progress.", time: "Started: Today", badge: "In Progress", color: "#f59e0b" },
                  { title: "WT-001 — Bearing Replacement", desc: "Replace main shaft bearing based on vibration analysis predictions.", time: "Scheduled: In 7 days", badge: "Upcoming", color: "#3b82f6" },
                  { title: "WT-002 — Converter Repair", desc: "Successfully completed power converter issue repair.", time: "Completed: Yesterday", badge: "Done", color: "#10b981" },
                ].map(({ title, desc, time, badge, color }) => (
                  <div key={title} className="flex items-start justify-between gap-4 p-4 rounded-xl border border-border/40 bg-muted/20 hover:bg-muted/40 transition-colors">
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ background: color, boxShadow: `0 0 6px ${color}66` }} />
                      <div>
                        <p className="text-sm font-bold text-foreground">{title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
                        <p className="text-[10px] text-muted-foreground/60 mt-1 flex items-center gap-1"><Clock className="h-2.5 w-2.5" />{time}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-lg shrink-0" style={{ background: color + "1a", color, border: `1px solid ${color}33` }}>{badge}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Analytics */}
        {activeTab === "analytics" && (
          <div className="anim-fade-in">
            <AdvancedAnalyticsDashboard />
          </div>
        )}

        {/* ML */}
        {activeTab === "ml" && (
          <div className="anim-fade-in">
            <MLPredictionsPanel />
          </div>
        )}

        {/* Settings */}
        {activeTab === "settings" && (
          <div className="anim-fade-in space-y-4">
            <div className="rounded-2xl border border-border/60 bg-card p-5">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Settings className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">Dashboard Settings</h3>
                  <p className="text-xs text-muted-foreground">Customise your experience</p>
                </div>
              </div>
              <ThemeSettingsSection />
              <div className="mt-6 pt-5 border-t border-border/40">
                <p className="text-sm font-bold mb-1">KPI Card Order</p>
                <p className="text-xs text-muted-foreground mb-3">Drag the KPI cards at the top to reorder them. Changes are saved automatically.</p>
                <Button variant="outline" size="sm" className="rounded-xl" onClick={() => {
                  localStorage.removeItem("windsight-kpi-order"); setKpiOrder(INITIAL_KPI_ORDER)
                }}>Reset KPI Order</Button>
              </div>
            </div>
            <div className="rounded-2xl border border-border/60 bg-card p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <Shield className="h-5 w-5 text-blue-400" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">System Information</h3>
                  <p className="text-xs text-muted-foreground">Platform version and status</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { label: "Platform Version", value: "v2.1.0" },
                  { label: "Data Refresh Rate", value: "5 seconds" },
                  { label: "Turbines Monitored", value: `${turbineData.length} units` },
                ].map(({ label, value }) => (
                  <div key={label} className="rounded-xl border border-border/40 bg-muted/30 px-4 py-3">
                    <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mb-1">{label}</p>
                    <p className="text-sm font-bold text-foreground">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      <AIChatbot turbineData={turbineData} />
      <SiteFooter />
    </div>
  )
}

function ThemeSettingsSection() {
  const { theme, setTheme } = useTheme()
  return (
    <div>
      <p className="text-sm font-bold mb-1">Appearance</p>
      <p className="text-xs text-muted-foreground mb-3">Choose how WindSight looks on your device.</p>
      <div className="flex gap-2 flex-wrap">
        {(["light", "dark", "system"] as const).map((t) => (
          <Button key={t} variant={theme === t ? "default" : "outline"} size="sm" onClick={() => setTheme(t)}
            className="rounded-xl capitalize font-semibold">
            {t === "light" ? <Sun className="h-3.5 w-3.5 mr-1.5" /> : t === "dark" ? <Moon className="h-3.5 w-3.5 mr-1.5" /> : <Settings className="h-3.5 w-3.5 mr-1.5" />}
            {t}
          </Button>
        ))}
      </div>
    </div>
  )
}

