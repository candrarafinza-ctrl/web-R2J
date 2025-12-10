"use client"

import { useMemo } from "react"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts"
import type { WaterData, AlertLevel, ThresholdSettings } from "@/app/page"

interface WaterLevelChartProps {
  data: WaterData[]
  alertLevel: AlertLevel
  thresholds: ThresholdSettings
}

export function WaterLevelChart({ data, alertLevel, thresholds }: WaterLevelChartProps) {
  const chartData = useMemo(() => {
    return data.map((d) => ({
      time: d.timestamp.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
      level: Math.round(d.level * 10) / 10,
      timestamp: d.timestamp.getTime(),
    }))
  }, [data])

  const getGradientColor = () => {
    switch (alertLevel) {
      case "awas":
        return { start: "#ef4444", end: "#dc2626" }
      case "siaga":
        return { start: "#f97316", end: "#ea580c" }
      case "waspada":
        return { start: "#eab308", end: "#ca8a04" }
      default:
        return { start: "#06b6d4", end: "#0891b2" }
    }
  }

  const gradient = getGradientColor()

  return (
    <div className="w-full h-[400px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorLevel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={gradient.start} stopOpacity={0.8} />
              <stop offset="95%" stopColor={gradient.end} stopOpacity={0.1} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="time" stroke="#6b7280" style={{ fontSize: "12px" }} interval="preserveStartEnd" />
          <YAxis
            stroke="#6b7280"
            style={{ fontSize: "12px" }}
            label={{ value: "Ketinggian (cm)", angle: -90, position: "insideLeft" }}
            domain={[0, 150]}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "rgba(255, 255, 255, 0.95)",
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
              padding: "8px 12px",
            }}
            labelStyle={{ fontWeight: "bold", marginBottom: "4px" }}
            formatter={(value: number) => [`${value} cm`, "Ketinggian"]}
          />
          <ReferenceLine
            y={thresholds.waspada}
            stroke="#eab308"
            strokeDasharray="5 5"
            label={{ value: "Waspada", position: "right", fill: "#ca8a04" }}
          />
          <ReferenceLine
            y={thresholds.siaga}
            stroke="#f97316"
            strokeDasharray="5 5"
            label={{ value: "Siaga", position: "right", fill: "#ea580c" }}
          />
          <ReferenceLine
            y={thresholds.awas}
            stroke="#ef4444"
            strokeDasharray="5 5"
            label={{ value: "Awas", position: "right", fill: "#dc2626" }}
          />
          <Area
            type="monotone"
            dataKey="level"
            stroke={gradient.start}
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#colorLevel)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
