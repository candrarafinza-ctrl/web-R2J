"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, Waves } from "lucide-react"
import type { AlertLevel } from "@/app/page"

interface SensorMapProps {
  currentLevel: number
  alertLevel: AlertLevel
}

interface SensorLocation {
  id: string
  name: string
  latitude: number
  longitude: number
  level: number
  status: AlertLevel
}

export function SensorMap({ currentLevel, alertLevel }: SensorMapProps) {
  // Data simulasi untuk beberapa lokasi sensor
  const sensors: SensorLocation[] = [
    {
      id: "R2J-001",
      name: "Pantai Utara Jakarta",
      latitude: -6.1,
      longitude: 106.8,
      level: currentLevel,
      status: alertLevel,
    },
    {
      id: "R2J-002",
      name: "Muara Angke",
      latitude: -6.11,
      longitude: 106.75,
      level: currentLevel - 10,
      status: "normal",
    },
    {
      id: "R2J-003",
      name: "Ancol",
      latitude: -6.12,
      longitude: 106.83,
      level: currentLevel + 5,
      status: "waspada",
    },
    {
      id: "R2J-004",
      name: "Teluk Jakarta",
      latitude: -6.08,
      longitude: 106.85,
      level: currentLevel - 5,
      status: "normal",
    },
  ]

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

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="text-xl flex items-center gap-2">
          <MapPin className="h-5 w-5 text-cyan-600" />
          Peta Lokasi Sensor R2J FLOWS
        </CardTitle>
        <CardDescription>Monitoring real-time dari 4 titik lokasi sensor di wilayah Jakarta</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Map Placeholder - In production, use Leaflet or Mapbox */}
          <div className="relative w-full h-[400px] bg-gradient-to-br from-blue-100 to-cyan-100 dark:from-blue-950 dark:to-cyan-950 rounded-lg overflow-hidden border-2 border-cyan-200 dark:border-cyan-800">
            <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>

            {/* Sensor Markers */}
            {sensors.map((sensor, index) => (
              <div
                key={sensor.id}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
                style={{
                  left: `${30 + index * 20}%`,
                  top: `${40 + (index % 2) * 20}%`,
                }}
              >
                <div className="relative">
                  <div className={`${getStatusColor(sensor.status)} h-4 w-4 rounded-full animate-ping absolute`}></div>
                  <MapPin
                    className={`h-8 w-8 ${sensor.status === "normal" ? "text-green-600" : sensor.status === "waspada" ? "text-yellow-600" : sensor.status === "siaga" ? "text-orange-600" : "text-red-600"} relative z-10 drop-shadow-lg`}
                  />

                  {/* Tooltip */}
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-3 whitespace-nowrap border border-gray-200 dark:border-gray-700">
                      <p className="font-bold text-sm text-gray-900 dark:text-white">{sensor.name}</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">ID: {sensor.id}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Waves className="h-4 w-4 text-cyan-600" />
                        <span className="text-sm font-medium">{sensor.level.toFixed(1)} cm</span>
                      </div>
                      <Badge className={`${getStatusColor(sensor.status)} text-white mt-1 text-xs`}>
                        {getStatusText(sensor.status)}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Legend */}
            <div className="absolute bottom-4 left-4 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-lg p-3 shadow-lg">
              <p className="text-xs font-bold mb-2 text-gray-900 dark:text-white">Status Sensor:</p>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-green-500"></div>
                  <span className="text-xs text-gray-700 dark:text-gray-300">Normal</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
                  <span className="text-xs text-gray-700 dark:text-gray-300">Waspada</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-orange-500"></div>
                  <span className="text-xs text-gray-700 dark:text-gray-300">Siaga</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-red-500"></div>
                  <span className="text-xs text-gray-700 dark:text-gray-300">Awas</span>
                </div>
              </div>
            </div>
          </div>

          {/* Sensor List */}
          <div className="grid gap-3 md:grid-cols-2">
            {sensors.map((sensor) => (
              <Card key={sensor.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <p className="font-bold text-sm text-gray-900 dark:text-white">{sensor.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{sensor.id}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <Waves className="h-4 w-4 text-cyan-600" />
                        <span className="text-lg font-bold text-gray-900 dark:text-white">
                          {sensor.level.toFixed(1)} cm
                        </span>
                      </div>
                    </div>
                    <Badge className={`${getStatusColor(sensor.status)} text-white`}>
                      {getStatusText(sensor.status)}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
