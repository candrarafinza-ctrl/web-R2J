"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Waves, TrendingUp, TrendingDown, Activity } from "lucide-react"
import type { AlertLevel } from "@/app/page"

interface SensorData {
  id: string
  name: string
  location: string
  level: number
  trend: "up" | "down" | "stable"
  status: AlertLevel
  battery: number
  lastUpdate: Date
}

export function MultiSensorView() {
  const [sensors, setSensors] = useState<SensorData[]>([
    {
      id: "R2J-001",
      name: "Sensor Utama",
      location: "Pantai Utara Jakarta",
      level: 65,
      trend: "up",
      status: "normal",
      battery: 85,
      lastUpdate: new Date(),
    },
    {
      id: "R2J-002",
      name: "Sensor Barat",
      location: "Muara Angke",
      level: 55,
      trend: "stable",
      status: "normal",
      battery: 92,
      lastUpdate: new Date(),
    },
    {
      id: "R2J-003",
      name: "Sensor Timur",
      location: "Ancol",
      level: 85,
      trend: "up",
      status: "waspada",
      battery: 78,
      lastUpdate: new Date(),
    },
    {
      id: "R2J-004",
      name: "Sensor Tengah",
      location: "Teluk Jakarta",
      level: 60,
      trend: "down",
      status: "normal",
      battery: 88,
      lastUpdate: new Date(),
    },
  ])

  // Simulasi update data sensor
  useEffect(() => {
    const interval = setInterval(() => {
      setSensors((prev) =>
        prev.map((sensor) => {
          const change = (Math.random() - 0.5) * 2
          const newLevel = Math.max(0, Math.min(150, sensor.level + change))
          let newTrend: "up" | "down" | "stable" = "stable"
          if (change > 0.3) newTrend = "up"
          else if (change < -0.3) newTrend = "down"

          let newStatus: AlertLevel = "normal"
          if (newLevel >= 120) newStatus = "awas"
          else if (newLevel >= 100) newStatus = "siaga"
          else if (newLevel >= 80) newStatus = "waspada"

          return {
            ...sensor,
            level: newLevel,
            trend: newTrend,
            status: newStatus,
            lastUpdate: new Date(),
          }
        }),
      )
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  const getStatusColor = (status: AlertLevel) => {
    switch (status) {
      case "awas":
        return "bg-red-500"
      case "siaga":
        return "bg-orange-500"
      case "waspada":
        return "bg-yellow-500"
      default:
        return "bg-green-500"
    }
  }

  const getStatusText = (status: AlertLevel) => {
    switch (status) {
      case "awas":
        return "AWAS"
      case "siaga":
        return "SIAGA"
      case "waspada":
        return "WASPADA"
      default:
        return "NORMAL"
    }
  }

  const getBatteryColor = (battery: number) => {
    if (battery > 60) return "bg-green-500"
    if (battery > 30) return "bg-yellow-500"
    return "bg-red-500"
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Multi-Sensor Dashboard</CardTitle>
          <CardDescription>Monitoring simultan dari {sensors.length} titik sensor aktif</CardDescription>
        </CardHeader>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {sensors.map((sensor) => (
          <Card key={sensor.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Waves className="h-5 w-5 text-cyan-600" />
                    {sensor.name}
                  </CardTitle>
                  <CardDescription className="flex items-center gap-1 mt-1">
                    <span className="text-xs">{sensor.id}</span>
                    <span className="text-xs">•</span>
                    <span className="text-xs">{sensor.location}</span>
                  </CardDescription>
                </div>
                <Badge className={`${getStatusColor(sensor.status)} text-white`}>{getStatusText(sensor.status)}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Water Level */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Ketinggian Air</span>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold text-gray-900 dark:text-white">
                      {sensor.level.toFixed(1)} cm
                    </span>
                    {sensor.trend === "up" && <TrendingUp className="h-5 w-5 text-red-600" />}
                    {sensor.trend === "down" && <TrendingDown className="h-5 w-5 text-green-600" />}
                    {sensor.trend === "stable" && <Activity className="h-5 w-5 text-blue-600" />}
                  </div>
                </div>
                <Progress value={(sensor.level / 150) * 100} className="h-2" />
              </div>

              {/* Battery */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Baterai</span>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">{sensor.battery}%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${getBatteryColor(sensor.battery)} transition-all`}
                    style={{ width: `${sensor.battery}%` }}
                  />
                </div>
              </div>

              {/* Last Update */}
              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 pt-2 border-t">
                <span>Terakhir diperbarui:</span>
                <span className="font-medium">{sensor.lastUpdate.toLocaleTimeString("id-ID")}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
