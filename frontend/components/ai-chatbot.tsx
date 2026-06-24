"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { MessageCircle, X, Send, Bot, User, Wind, Sparkles, ChevronDown } from "lucide-react"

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

interface Message {
    id: number
    role: "user" | "bot"
    text: string
    time: string
}

interface AIChatbotProps {
    turbineData: Turbine[]
}

function getTime() {
    return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
}

function generateResponse(query: string, turbineData: Turbine[]): string {
    const q = query.toLowerCase()

    const operational = turbineData.filter((t) => t.status === "operational")
    const faults = turbineData.filter((t) => t.status === "fault")
    const maintenance = turbineData.filter((t) => t.status === "maintenance")
    const totalPower = turbineData.reduce((s, t) => s + t.powerOutput, 0)
    const avgEfficiency = turbineData.reduce((s, t) => s + t.efficiency, 0) / turbineData.length
    const hottest = [...turbineData].sort((a, b) => b.temperature - a.temperature)[0]
    const lowestEff = [...turbineData].filter(t => t.efficiency > 0).sort((a, b) => a.efficiency - b.efficiency)[0]
    const oldestMaint = [...turbineData].sort((a, b) => new Date(a.lastMaintenance).getTime() - new Date(b.lastMaintenance).getTime())[0]

    if (q.includes("hello") || q.includes("hi") || q.includes("hey")) {
        return `Hello! 👋 I'm WindSight AI. I can answer questions about your turbine fleet. Try asking:\n• "Which turbine needs maintenance?"\n• "What's the total power output?"\n• "Which turbine is most efficient?"`
    }

    if (q.includes("maintenance") && (q.includes("need") || q.includes("next") || q.includes("soon") || q.includes("which"))) {
        const candidates = [...faults, ...maintenance]
        if (candidates.length > 0) {
            return `⚠️ **${candidates.map(t => t.name).join(", ")}** require immediate attention.\n\n${faults.length > 0 ? `🔴 Fault detected: ${faults.map(t => t.name).join(", ")}` : ""}\n${maintenance.length > 0 ? `🟡 In maintenance: ${maintenance.map(t => t.name).join(", ")}` : ""}\n\nAlso, **${oldestMaint.name}** had its last maintenance on ${oldestMaint.lastMaintenance} — the longest since servicing.`
        }
        return `✅ No turbines currently require urgent maintenance. The oldest last-serviced turbine is **${oldestMaint.name}** (${oldestMaint.lastMaintenance}).`
    }

    if (q.includes("fault") || q.includes("broken") || q.includes("problem") || q.includes("issue")) {
        if (faults.length > 0) {
            return `🔴 **${faults.length} turbine(s) in fault state:**\n${faults.map(t => `• ${t.name} — ${t.efficiency.toFixed(1)}% efficiency, ${t.temperature.toFixed(1)}°C temp`).join("\n")}`
        }
        return "✅ Great news! No turbines are currently in a fault state."
    }

    if (q.includes("total power") || q.includes("power output") || q.includes("how much power")) {
        return `⚡ **Total fleet power output:** ${totalPower.toFixed(1)} kW\n\nBreakdown:\n${turbineData.map(t => `• ${t.name}: ${t.powerOutput.toFixed(1)} kW (${t.efficiency.toFixed(0)}%)`).join("\n")}`
    }

    if (q.includes("efficiency") && (q.includes("best") || q.includes("most") || q.includes("highest"))) {
        const best = [...turbineData].sort((a, b) => b.efficiency - a.efficiency)[0]
        return `🏆 **Most efficient turbine: ${best.name}**\n• Efficiency: ${best.efficiency.toFixed(1)}%\n• Power: ${best.powerOutput.toFixed(1)} kW\n• Location: ${best.location}`
    }

    if (q.includes("efficiency") && (q.includes("low") || q.includes("worst") || q.includes("least"))) {
        return `📉 **Lowest efficiency: ${lowestEff.name}**\n• Efficiency: ${lowestEff.efficiency.toFixed(1)}%\n• Status: ${lowestEff.status}\n• Location: ${lowestEff.location}`
    }

    if (q.includes("avg efficiency") || q.includes("average efficiency") || q.includes("efficiency this week")) {
        return `📊 **Fleet average efficiency: ${avgEfficiency.toFixed(1)}%**\n\nNote: Includes ${maintenance.length} turbine(s) in maintenance and ${faults.length} in fault — actual operational efficiency is higher.`
    }

    if (q.includes("temperature") || q.includes("hot") || q.includes("overheat")) {
        return `🌡️ **Hottest turbine: ${hottest.name}**\n• Temperature: ${hottest.temperature.toFixed(1)}°C\n• Status: ${hottest.status}\n• Location: ${hottest.location}\n${hottest.temperature > 55 ? "\n⚠️ Temperature is above safe operating range! Inspect gearbox." : "\n✅ Temperature is within safe limits."}`
    }

    if (q.includes("wind speed") || q.includes("wind")) {
        const fastest = [...turbineData].sort((a, b) => b.windSpeed - a.windSpeed)[0]
        const avgWind = turbineData.reduce((s, t) => s + t.windSpeed, 0) / turbineData.length
        return `💨 **Wind conditions:**\n• Fleet average: ${avgWind.toFixed(1)} m/s\n• Strongest at ${fastest.name}: ${fastest.windSpeed.toFixed(1)} m/s\n• Optimal range: 10–15 m/s`
    }

    if (q.includes("how many") || q.includes("status") || q.includes("summary")) {
        return `📋 **Fleet Summary (${turbineData.length} turbines):**\n• ✅ Operational: ${operational.length}\n• 🔧 Maintenance: ${maintenance.length}\n• 🔴 Fault: ${faults.length}\n• ⚡ Total output: ${totalPower.toFixed(0)} kW\n• 📊 Avg efficiency: ${avgEfficiency.toFixed(1)}%`
    }

    if (q.includes("location") || q.includes("where")) {
        const locations = [...new Set(turbineData.map(t => t.location))]
        return `📍 **Farm locations:**\n${locations.map(loc => {
            const turbs = turbineData.filter(t => t.location === loc)
            return `• **${loc}**: ${turbs.map(t => t.name).join(", ")}`
        }).join("\n")}`
    }

    // Specific turbine lookup
    for (const turbine of turbineData) {
        if (q.includes(turbine.name.toLowerCase())) {
            return `🔍 **${turbine.name} Details:**\n• Status: ${turbine.status}\n• Location: ${turbine.location}\n• Power: ${turbine.powerOutput.toFixed(1)} kW / ${turbine.capacity} kW capacity\n• Efficiency: ${turbine.efficiency.toFixed(1)}%\n• Wind Speed: ${turbine.windSpeed.toFixed(1)} m/s\n• Temperature: ${turbine.temperature.toFixed(1)}°C\n• Last Maintenance: ${turbine.lastMaintenance}`
        }
    }

    return `🤔 I'm not sure about that. Try asking:\n• "Which turbine needs maintenance?"\n• "What's the total power output?"\n• "Fleet summary"\n• "Which turbine is hottest?"\n• Details about a specific turbine (e.g. "Tell me about WT-001")`
}

const QUICK_PROMPTS = [
    "Fleet summary",
    "Which turbine needs maintenance?",
    "Total power output",
    "Highest efficiency turbine",
]

export function AIChatbot({ turbineData }: AIChatbotProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [messages, setMessages] = useState<Message[]>([
        {
            id: 0,
            role: "bot",
            text: "Hello! 👋 I'm WindSight AI. Ask me anything about your turbine fleet!",
            time: getTime(),
        },
    ])
    const [input, setInput] = useState("")
    const [isTyping, setIsTyping] = useState(false)
    const endRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)
    const alertCount = turbineData.filter(t => t.status !== "operational").length

    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [messages, isTyping])

    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 100)
        }
    }, [isOpen])

    const sendMessage = (text?: string) => {
        const trimmed = (text ?? input).trim()
        if (!trimmed) return

        const userMsg: Message = { id: Date.now(), role: "user", text: trimmed, time: getTime() }
        setMessages((prev) => [...prev, userMsg])
        setInput("")
        setIsTyping(true)

        setTimeout(() => {
            const botMsg: Message = {
                id: Date.now() + 1,
                role: "bot",
                text: generateResponse(trimmed, turbineData),
                time: getTime(),
            }
            setMessages((prev) => [...prev, botMsg])
            setIsTyping(false)
        }, 700 + Math.random() * 400)
    }

    return (
        <>
            {/* Floating button */}
            {!isOpen && (
                <button
                    id="ai-chatbot-btn"
                    onClick={() => setIsOpen(true)}
                    className="fixed bottom-6 right-6 z-50 flex items-center gap-2 text-white rounded-full shadow-2xl px-4 py-3 font-bold text-sm hover:scale-105 active:scale-95 transition-all"
                    style={{ background: "linear-gradient(135deg, #0ea370, #3b82f6)", boxShadow: "0 8px 32px rgba(14, 163, 112, 0.4)" }}
                    aria-label="Open AI chatbot"
                >
                    <Sparkles className="h-4 w-4" />
                    AI Assistant
                    {alertCount > 0 && (
                        <span className="bg-white/20 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full min-w-[18px] text-center leading-none border border-white/30">
                            {alertCount}
                        </span>
                    )}
                </button>
            )}

            {/* Chat panel */}
            {isOpen && (
                <div
                    className="fixed bottom-6 right-6 z-50 flex flex-col rounded-2xl overflow-hidden border border-border"
                    style={{
                        width: "clamp(320px, 90vw, 400px)",
                        height: "560px",
                        boxShadow: "0 24px 64px rgba(0,0,0,0.25), 0 0 0 1px rgba(14,163,112,0.12)",
                        background: "var(--card)",
                    }}
                >
                    {/* Header */}
                    <div
                        className="flex items-center justify-between px-4 py-3.5 shrink-0"
                        style={{ background: "linear-gradient(135deg, #0ea370, #3b82f6)" }}
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center border border-white/30">
                                <Wind className="h-4 w-4 text-white animate-spin" style={{ animationDuration: "3s" }} />
                            </div>
                            <div>
                                <p className="font-black text-sm text-white leading-none">WindSight AI</p>
                                <p className="text-[10px] text-white/75 leading-none mt-0.5 font-medium">Turbine Q&A Assistant · Online</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="w-7 h-7 rounded-lg bg-white/15 hover:bg-white/25 transition-colors flex items-center justify-center"
                            aria-label="Close chat"
                        >
                            <X className="h-3.5 w-3.5 text-white" />
                        </button>
                    </div>

                    {/* Messages */}
                    <ScrollArea className="flex-1 px-4 py-3">
                        <div className="space-y-4">
                            {messages.map((msg) => (
                                <div key={msg.id} className={`flex items-end gap-2 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
                                    <div className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs shadow-sm ${msg.role === "bot"
                                        ? "text-white"
                                        : "bg-muted"
                                        }`}
                                        style={msg.role === "bot" ? { background: "linear-gradient(135deg, #0ea370, #3b82f6)" } : {}}
                                    >
                                        {msg.role === "bot" ? <Bot className="h-3.5 w-3.5" /> : <User className="h-3.5 w-3.5 text-muted-foreground" />}
                                    </div>
                                    <div className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm shadow-sm ${msg.role === "bot"
                                        ? "bg-muted text-foreground rounded-bl-sm"
                                        : "text-white rounded-br-sm"
                                        }`}
                                        style={msg.role === "user" ? { background: "linear-gradient(135deg, #0ea370, #3b82f6)" } : {}}
                                    >
                                        <pre className="whitespace-pre-wrap font-sans text-[13px] leading-relaxed">{msg.text}</pre>
                                        <p className="text-[10px] opacity-50 mt-1.5 font-medium">{msg.time}</p>
                                    </div>
                                </div>
                            ))}

                            {isTyping && (
                                <div className="flex items-end gap-2">
                                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-white shadow-sm"
                                        style={{ background: "linear-gradient(135deg, #0ea370, #3b82f6)" }}>
                                        <Bot className="h-3.5 w-3.5" />
                                    </div>
                                    <div className="bg-muted rounded-2xl rounded-bl-sm px-4 py-3 flex gap-1.5 items-center shadow-sm">
                                        <span className="w-1.5 h-1.5 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                                        <span className="w-1.5 h-1.5 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                                        <span className="w-1.5 h-1.5 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                                    </div>
                                </div>
                            )}
                            <div ref={endRef} />
                        </div>
                    </ScrollArea>

                    {/* Quick prompts */}
                    {messages.length <= 2 && (
                        <div className="px-4 pb-2 shrink-0">
                            <p className="text-[10px] text-muted-foreground font-semibold mb-2 uppercase tracking-wider">Quick questions</p>
                            <div className="flex flex-wrap gap-1.5">
                                {QUICK_PROMPTS.map((p) => (
                                    <button
                                        key={p}
                                        onClick={() => sendMessage(p)}
                                        className="text-[11px] font-semibold px-2.5 py-1 rounded-lg border border-border/60 text-muted-foreground hover:text-foreground hover:border-primary/40 hover:bg-primary/5 transition-all"
                                    >
                                        {p}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Input */}
                    <div className="p-3 border-t border-border shrink-0">
                        <div className="flex gap-2">
                            <Input
                                ref={inputRef}
                                placeholder="Ask about your turbines..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                                className="flex-1 text-sm rounded-xl"
                                id="chatbot-input"
                            />
                            <Button
                                size="sm"
                                onClick={() => sendMessage()}
                                disabled={!input.trim() || isTyping}
                                className="px-3 rounded-xl font-semibold"
                                style={{ background: "linear-gradient(135deg, #0ea370, #3b82f6)" }}
                            >
                                <Send className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
