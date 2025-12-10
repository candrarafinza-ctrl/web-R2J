"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { WaterLevelChart } from "@/components/water-level-chart"
import { StatsCards } from "@/components/stats-cards"
import { ActivityLog } from "@/components/activity-log"
import { SensorMap } from "@/components/sensor-map"
import { TimeRangeFilter } from "@/components/time-range-filter"
import { SettingsPanel } from "@/components/settings-panel"
import { MultiSensorView } from "@/components/multi-sensor-view"
import {
  AlertTriangle,
  Waves,
  TrendingUp,
  TrendingDown,
  Activity,
  Download,
  Settings,
  Moon,
  Sun,
  MapPin,
  Shield,
  Zap,
  Bell,
  Radio,
} from "lucide-react"

export type AlertLevel = "normal" | "waspada" | "siaga" | "awas"
export type TimeRange = "30min" | "1hour" | "6hour" | "24hour" | "7days"

export interface WaterData {
  timestamp: Date
  level: number
  trend: "up" | "down" | "stable"
}

export interface LogEntry {
  id: string
  timestamp: Date
  message: string
  level: AlertLevel
}

export interface ThresholdSettings {
  waspada: number
  siaga: number
  awas: number
}

export default function DashboardPage() {
  const [waterData, setWaterData] = useState<WaterData[]>([])
  const [currentLevel, setCurrentLevel] = useState<number>(0)
  const [alertLevel, setAlertLevel] = useState<AlertLevel>("normal")
  const [trend, setTrend] = useState<"up" | "down" | "stable">("stable")
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [darkMode, setDarkMode] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [timeRange, setTimeRange] = useState<TimeRange>("30min")
  const [thresholds, setThresholds] = useState<ThresholdSettings>({
    waspada: 80,
    siaga: 100,
    awas: 120,
  })

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark")
    } else {
      document.documentElement.classList.remove("dark")
    }
  }, [darkMode])

  // Simulasi data real-time dari sensor R2J FLOWS
  useEffect(() => {
    // Data awal
    const initialData: WaterData[] = []
    const now = new Date()
    const dataPoints = getDataPointsForRange(timeRange)
    for (let i = dataPoints; i >= 0; i--) {
      initialData.push({
        timestamp: new Date(now.getTime() - i * getIntervalForRange(timeRange)),
        level: 50 + Math.random() * 20,
        trend: "stable",
      })
    }
    setWaterData(initialData)
    setCurrentLevel(initialData[initialData.length - 1].level)

    // Update data setiap 5 detik (simulasi sensor real-time)
    const interval = setInterval(() => {
      setWaterData((prev) => {
        const lastLevel = prev[prev.length - 1]?.level || 50
        const change = (Math.random() - 0.5) * 3
        const newLevel = Math.max(0, Math.min(150, lastLevel + change))

        // Tentukan trend
        let newTrend: "up" | "down" | "stable" = "stable"
        if (change > 0.5) newTrend = "up"
        else if (change < -0.5) newTrend = "down"

        const newData: WaterData = {
          timestamp: new Date(),
          level: newLevel,
          trend: newTrend,
        }

        setCurrentLevel(newLevel)
        setTrend(newTrend)

        let newAlertLevel: AlertLevel = "normal"
        if (newLevel >= thresholds.awas) {
          newAlertLevel = "awas"
          if (alertLevel !== "awas") {
            addLog("Peringatan AWAS! Ketinggian air sangat tinggi", "awas")
          }
        } else if (newLevel >= thresholds.siaga) {
          newAlertLevel = "siaga"
          if (alertLevel !== "siaga" && alertLevel !== "awas") {
            addLog("Status SIAGA - Ketinggian air meningkat signifikan", "siaga")
          }
        } else if (newLevel >= thresholds.waspada) {
          newAlertLevel = "waspada"
          if (alertLevel === "normal") {
            addLog("Status WASPADA - Ketinggian air mulai meningkat", "waspada")
          }
        } else {
          newAlertLevel = "normal"
        }
        setAlertLevel(newAlertLevel)

        const maxPoints = getDataPointsForRange(timeRange)
        return [...prev.slice(-(maxPoints - 1)), newData]
      })
    }, 5000)

    return () => clearInterval(interval)
  }, [timeRange, thresholds])

  const getDataPointsForRange = (range: TimeRange): number => {
    switch (range) {
      case "30min":
        return 30
      case "1hour":
        return 60
      case "6hour":
        return 72
      case "24hour":
        return 96
      case "7days":
        return 168
      default:
        return 30
    }
  }

  const getIntervalForRange = (range: TimeRange): number => {
    switch (range) {
      case "30min":
        return 60000 // 1 minute
      case "1hour":
        return 60000 // 1 minute
      case "6hour":
        return 300000 // 5 minutes
      case "24hour":
        return 900000 // 15 minutes
      case "7days":
        return 3600000 // 1 hour
      default:
        return 60000
    }
  }

  const addLog = (message: string, level: AlertLevel) => {
    const newLog: LogEntry = {
      id: Date.now().toString(),
      timestamp: new Date(),
      message,
      level,
    }
    setLogs((prev) => [newLog, ...prev.slice(0, 9)])
  }

  const handleExportData = () => {
    const csvContent = [
      ["Timestamp", "Ketinggian (cm)", "Trend", "Status"],
      ...waterData.map((d) => [d.timestamp.toISOString(), d.level.toFixed(2), d.trend, getAlertLevelForValue(d.level)]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `r2j-flows-data-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const getAlertLevelForValue = (value: number): AlertLevel => {
    if (value >= thresholds.awas) return "awas"
    if (value >= thresholds.siaga) return "siaga"
    if (value >= thresholds.waspada) return "waspada"
    return "normal"
  }

  const getAlertConfig = () => {
    switch (alertLevel) {
      case "awas":
        return {
          color: "bg-red-500",
          text: "text-red-500",
          badge: "bg-red-500",
          title: "STATUS AWAS",
          description: "Ketinggian air sangat berbahaya! Segera evakuasi ke tempat aman.",
        }
      case "siaga":
        return {
          color: "bg-orange-500",
          text: "text-orange-500",
          badge: "bg-orange-500",
          title: "STATUS SIAGA",
          description: "Ketinggian air tinggi. Bersiap untuk evakuasi.",
        }
      case "waspada":
        return {
          color: "bg-yellow-500",
          text: "text-yellow-600",
          badge: "bg-yellow-500",
          title: "STATUS WASPADA",
          description: "Ketinggian air meningkat. Tetap waspada.",
        }
      default:
        return {
          color: "bg-green-500",
          text: "text-green-600",
          badge: "bg-green-500",
          title: "STATUS NORMAL",
          description: "Ketinggian air dalam kondisi normal.",
        }
    }
  }

  const alertConfig = getAlertConfig()

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-cyan-50 to-teal-50 dark:from-gray-900 dark:via-blue-950 dark:to-gray-900">
      {/* Header */}
      <header className="border-b bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Waves className="h-10 w-10 text-cyan-600 dark:text-cyan-400" />
              <Activity className="h-5 w-5 text-blue-600 dark:text-blue-400 absolute -bottom-1 -right-1 animate-pulse" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">R2J FLOWS</h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">Sistem Pendeteksi Dini Banjir</p>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <Badge className={`${alertConfig.badge} text-white px-4 py-2 text-sm font-bold`}>
                {alertConfig.title}
              </Badge>
              <Button variant="outline" size="icon" onClick={() => setDarkMode(!darkMode)} className="hidden sm:flex">
                {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </Button>
              <Button variant="outline" size="icon" onClick={() => setShowSettings(!showSettings)}>
                <Settings className="h-5 w-5" />
              </Button>
              <Button variant="outline" onClick={handleExportData} className="hidden sm:flex bg-transparent">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-cyan-600 to-blue-700 dark:from-cyan-800 dark:to-blue-900 p-8 md:p-12 shadow-2xl">
          <div className="relative z-10 grid md:grid-cols-2 gap-8 items-center">
            <div className="text-white space-y-4">
              <h2 className="text-3xl md:text-4xl font-bold text-balance">Monitoring Ketinggian Air Laut Real-Time</h2>
              <p className="text-lg text-cyan-50 text-pretty leading-relaxed">
                R2J FLOWS adalah sistem monitoring canggih yang memantau ketinggian air laut secara real-time dengan
                teknologi sensor IoT. Sistem ini memberikan peringatan dini untuk mencegah bencana banjir dan melindungi
                masyarakat pesisir.
              </p>
              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="flex items-start gap-3">
                  <div className="bg-white/20 p-2 rounded-lg">
                    <Zap className="h-5 w-5 text-yellow-300" />
                  </div>
                  <div>
                    <p className="font-semibold">Real-Time</p>
                    <p className="text-sm text-cyan-100">Update setiap 5 detik</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="bg-white/20 p-2 rounded-lg">
                    <Bell className="h-5 w-5 text-yellow-300" />
                  </div>
                  <div>
                    <p className="font-semibold">Smart Alert</p>
                    <p className="text-sm text-cyan-100">4 Level Peringatan</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="bg-white/20 p-2 rounded-lg">
                    <Radio className="h-5 w-5 text-yellow-300" />
                  </div>
                  <div>
                    <p className="font-semibold">Multi-Sensor</p>
                    <p className="text-sm text-cyan-100">Monitoring berbagai lokasi</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="bg-white/20 p-2 rounded-lg">
                    <Shield className="h-5 w-5 text-yellow-300" />
                  </div>
                  <div>
                    <p className="font-semibold">Aman & Akurat</p>
                    <p className="text-sm text-cyan-100">Data terpercaya</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative">
              <img
                src="/placeholder.svg?height=400&width=600"
                alt="R2J FLOWS Sensor Technology"
                className="rounded-2xl shadow-2xl border-4 border-white/20"
              />
              <div className="absolute -bottom-4 -right-4 bg-white dark:bg-gray-800 p-4 rounded-xl shadow-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">Sensor IoT Aktif</p>
                <p className="text-2xl font-bold text-cyan-600 dark:text-cyan-400">24/7</p>
              </div>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl"></div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <SettingsPanel
            thresholds={thresholds}
            onThresholdsChange={setThresholds}
            onClose={() => setShowSettings(false)}
          />
        )}

        {/* Alert Banner */}
        {alertLevel !== "normal" && (
          <Alert className={`border-l-4 ${alertConfig.text} border-l-current`}>
            <AlertTriangle className={`h-5 w-5 ${alertConfig.text}`} />
            <AlertTitle className="font-bold">{alertConfig.title}</AlertTitle>
            <AlertDescription>{alertConfig.description}</AlertDescription>
          </Alert>
        )}

        {/* How It Works Section */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="mb-4">
                <img
                  src="/placeholder.svg?height=200&width=400"
                  alt="Sensor Monitoring"
                  className="rounded-lg w-full h-40 object-cover"
                />
              </div>
              <CardTitle className="text-lg">Sensor Presisi Tinggi</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                Teknologi sensor ultrasonik yang mengukur ketinggian air dengan akurasi tinggi. Data dikirim secara
                real-time ke server cloud untuk analisis.
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="mb-4">
                <img
                  src="/placeholder.svg?height=200&width=400"
                  alt="Analisis Data"
                  className="rounded-lg w-full h-40 object-cover"
                />
              </div>
              <CardTitle className="text-lg">Analisis Cerdas</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                Sistem AI menganalisis pola ketinggian air dan memberikan prediksi trend. Algoritma machine learning
                mendeteksi anomali secara otomatis.
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="mb-4">
                <img
                  src="/placeholder.svg?height=200&width=400"
                  alt="Peringatan Dini"
                  className="rounded-lg w-full h-40 object-cover"
                />
              </div>
              <CardTitle className="text-lg">Notifikasi Instan</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                Peringatan dini otomatis dikirim ke petugas terkait dan masyarakat melalui berbagai channel. Respons
                cepat untuk keselamatan maksimal.
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-3 lg:w-[400px]">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="map">
              <MapPin className="h-4 w-4 mr-2" />
              Peta
            </TabsTrigger>
            <TabsTrigger value="sensors">Multi-Sensor</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Status Cards */}
            <StatsCards currentLevel={currentLevel} trend={trend} waterData={waterData} alertLevel={alertLevel} />

            {/* Time Range Filter */}
            <TimeRangeFilter selectedRange={timeRange} onRangeChange={setTimeRange} />

            {/* Main Chart */}
            <Card className="shadow-lg">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl">Grafik Ketinggian Air Real-Time</CardTitle>
                    <CardDescription>Pemantauan ketinggian air laut periode terpilih</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    {trend === "up" && (
                      <Badge variant="outline" className="text-red-600 border-red-600">
                        <TrendingUp className="h-4 w-4 mr-1" />
                        Naik
                      </Badge>
                    )}
                    {trend === "down" && (
                      <Badge variant="outline" className="text-green-600 border-green-600">
                        <TrendingDown className="h-4 w-4 mr-1" />
                        Turun
                      </Badge>
                    )}
                    {trend === "stable" && (
                      <Badge variant="outline" className="text-blue-600 border-blue-600">
                        Stabil
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <WaterLevelChart data={waterData} alertLevel={alertLevel} thresholds={thresholds} />
              </CardContent>
            </Card>

            {/* Activity Log */}
            <ActivityLog logs={logs} />
          </TabsContent>

          <TabsContent value="map" className="space-y-6">
            {/* Description for Map View */}
            <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-gray-800 dark:to-gray-900 border-blue-200 dark:border-blue-900">
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className="bg-blue-600 p-3 rounded-lg">
                    <MapPin className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg text-gray-900 dark:text-white mb-2">
                      Peta Lokasi Sensor R2J FLOWS
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                      Visualisasi geografis dari seluruh sensor monitoring yang tersebar di wilayah pesisir. Setiap
                      marker menunjukkan status real-time dari sensor di lokasi tersebut dengan indikator warna sesuai
                      level peringatan.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <SensorMap currentLevel={currentLevel} alertLevel={alertLevel} />
          </TabsContent>

          <TabsContent value="sensors" className="space-y-6">
            {/* Description for Multi-Sensor View */}
            <Card className="bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-gray-800 dark:to-gray-900 border-cyan-200 dark:border-cyan-900">
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className="bg-cyan-600 p-3 rounded-lg">
                    <Radio className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg text-gray-900 dark:text-white mb-2">Dashboard Multi-Sensor</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                      Pantau ketinggian air dari beberapa lokasi sekaligus dalam satu tampilan. Setiap sensor
                      menampilkan data real-time, status baterai, dan grafik mini untuk analisis cepat perbandingan
                      antar wilayah.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <MultiSensorView />
          </TabsContent>
        </Tabs>
      </main>

      {/* Enhanced Footer */}
      <footer className="border-t bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm mt-12">
        <div className="container mx-auto px-4 py-8">
          <div className="grid md:grid-cols-4 gap-8 mb-6">
            <div className="col-span-2">
              <div className="flex items-center gap-2 mb-3">
                <Waves className="h-8 w-8 text-cyan-600 dark:text-cyan-400" />
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">R2J FLOWS</h3>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                Sistem monitoring ketinggian air laut berbasis IoT untuk deteksi dini banjir pesisir. Melindungi
                masyarakat dengan teknologi sensor real-time dan sistem peringatan cerdas.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Fitur Utama</h4>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li>Monitoring Real-Time 24/7</li>
                <li>4 Level Peringatan</li>
                <li>Export Data CSV</li>
                <li>Multi-Sensor Dashboard</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Teknologi</h4>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li>Sensor Ultrasonik</li>
                <li>IoT Cloud Integration</li>
                <li>AI Analytics</li>
                <li>Mobile Responsive</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-200 dark:border-gray-700 pt-6 text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              R2J FLOWS - Sistem Monitoring Ketinggian Air Laut
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
              Data diperbarui setiap 5 detik • Akurasi tinggi • Peringatan real-time
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
