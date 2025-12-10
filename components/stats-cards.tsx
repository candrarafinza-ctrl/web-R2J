"use client"

import { useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Waves, TrendingUp, TrendingDown, BarChart3 } from "lucide-react"
import type { WaterData, AlertLevel } from "@/app/page"

interface StatsCardsProps {
  currentLevel: number
  trend: "up" | "down" | "stable"
  waterData: WaterData[]
  alertLevel: AlertLevel
}

export function StatsCards({ currentLevel, trend, waterData, alertLevel }: StatsCardsProps) {
  const stats = useMemo(() => {
    if (waterData.length === 0) {
      return { max: 0, min: 0, avg: 0 }
    }

    const levels = waterData.map((d) => d.level)
    const max = Math.max(...levels)
    const min = Math.min(...levels)
    const avg = levels.reduce((a, b) => a + b, 0) / levels.length

    return { max, min, avg }
  }, [waterData])

  const getTrendColor = () => {
    if (trend === "up") return "text-red-600"
    if (trend === "down") return "text-green-600"
    return "text-blue-600"
  }

  const getAlertColor = () => {
    switch (alertLevel) {
      case "awas":
        return "text-red-600"
      case "siaga":
        return "text-orange-600"
      case "waspada":
        return "text-yellow-600"
      default:
        return "text-green-600"
    }
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card className="shadow-md hover:shadow-lg transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Ketinggian Saat Ini</CardTitle>
          <Waves className={`h-5 w-5 ${getAlertColor()}`} />
        </CardHeader>
        <CardContent>
          <div className={`text-3xl font-bold ${getAlertColor()}`}>{currentLevel.toFixed(1)} cm</div>
          <div className="flex items-center mt-2">
            {trend === "up" && (
              <span className="text-sm text-red-600 flex items-center">
                <TrendingUp className="h-4 w-4 mr-1" />
                Naik
              </span>
            )}
            {trend === "down" && (
              <span className="text-sm text-green-600 flex items-center">
                <TrendingDown className="h-4 w-4 mr-1" />
                Turun
              </span>
            )}
            {trend === "stable" && <span className="text-sm text-blue-600 flex items-center">Stabil</span>}
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-md hover:shadow-lg transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Ketinggian Maksimal</CardTitle>
          <TrendingUp className="h-5 w-5 text-red-600" />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-red-600">{stats.max.toFixed(1)} cm</div>
          <p className="text-xs text-muted-foreground mt-2">30 menit terakhir</p>
        </CardContent>
      </Card>

      <Card className="shadow-md hover:shadow-lg transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Ketinggian Minimal</CardTitle>
          <TrendingDown className="h-5 w-5 text-green-600" />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-green-600">{stats.min.toFixed(1)} cm</div>
          <p className="text-xs text-muted-foreground mt-2">30 menit terakhir</p>
        </CardContent>
      </Card>

      <Card className="shadow-md hover:shadow-lg transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Rata-rata</CardTitle>
          <BarChart3 className="h-5 w-5 text-blue-600" />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-blue-600">{stats.avg.toFixed(1)} cm</div>
          <p className="text-xs text-muted-foreground mt-2">30 menit terakhir</p>
        </CardContent>
      </Card>
    </div>
  )
}
