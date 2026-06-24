"use client"

import { LineChart, Line, ResponsiveContainer, Tooltip } from "recharts"

interface SparklineChartProps {
    data: number[]
    color?: string
    height?: number
}

const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-popover border border-border rounded px-2 py-1 text-xs shadow-md">
                {payload[0].value.toFixed(1)} kW
            </div>
        )
    }
    return null
}

export function SparklineChart({ data, color = "#059669", height = 44 }: SparklineChartProps) {
    const chartData = data.map((value, index) => ({ day: `D-${7 - index}`, value }))

    return (
        <ResponsiveContainer width="100%" height={height}>
            <LineChart data={chartData} margin={{ top: 3, right: 3, bottom: 3, left: 3 }}>
                <Line
                    type="monotone"
                    dataKey="value"
                    stroke={color}
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 3, fill: color }}
                />
                <Tooltip content={<CustomTooltip />} />
            </LineChart>
        </ResponsiveContainer>
    )
}

/** Generates a mock 7-day history for a turbine based on its current power output */
export function generateSparklineData(currentOutput: number): number[] {
    return Array.from({ length: 7 }, (_, i) => {
        const variance = (Math.random() - 0.5) * currentOutput * 0.2
        return Math.max(0, currentOutput + variance)
    })
}
