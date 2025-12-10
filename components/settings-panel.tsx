"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { X, Save, MapPin, Plus, Trash2 } from "lucide-react"
import { useState } from "react"
import type { ThresholdSettings } from "@/app/page"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"

export interface LocationData {
  id: string
  name: string
  address: string
  lat: number
  lng: number
  addedAt: Date
}

interface SettingsPanelProps {
  thresholds: ThresholdSettings
  onThresholdsChange: (thresholds: ThresholdSettings) => void
  onClose: () => void
}

export function SettingsPanel({ thresholds, onThresholdsChange, onClose }: SettingsPanelProps) {
  const [localThresholds, setLocalThresholds] = useState(thresholds)

  const [locations, setLocations] = useState<LocationData[]>([
    {
      id: "1",
      name: "Pantai Tanjung Benoa",
      address: "Jl. Pratama, Tanjung Benoa, Nusa Dua, Bali",
      lat: -8.7579,
      lng: 115.2261,
      addedAt: new Date(),
    },
  ])
  const [newLocationName, setNewLocationName] = useState("")
  const [newLocationAddress, setNewLocationAddress] = useState("")

  const handleSave = () => {
    onThresholdsChange(localThresholds)
    onClose()
  }

  const handleAddLocation = () => {
    if (newLocationName.trim() && newLocationAddress.trim()) {
      // Simulasi geocoding - dalam implementasi nyata, gunakan Google Maps API atau Mapbox
      const randomLat = -8.7 - Math.random() * 0.2
      const randomLng = 115.2 + Math.random() * 0.2

      const newLocation: LocationData = {
        id: Date.now().toString(),
        name: newLocationName,
        address: newLocationAddress,
        lat: randomLat,
        lng: randomLng,
        addedAt: new Date(),
      }

      setLocations([...locations, newLocation])
      setNewLocationName("")
      setNewLocationAddress("")
    }
  }

  const handleRemoveLocation = (id: string) => {
    setLocations(locations.filter((loc) => loc.id !== id))
  }

  return (
    <Card className="shadow-lg border-2 border-cyan-600">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Pengaturan Sistem</CardTitle>
            <CardDescription>Kelola threshold dan lokasi monitoring</CardDescription>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="threshold" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="threshold">Threshold</TabsTrigger>
            <TabsTrigger value="locations">
              <MapPin className="h-4 w-4 mr-2" />
              Lokasi
            </TabsTrigger>
          </TabsList>

          <TabsContent value="threshold" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="waspada">Level Waspada (cm)</Label>
              <Input
                id="waspada"
                type="number"
                value={localThresholds.waspada}
                onChange={(e) => setLocalThresholds({ ...localThresholds, waspada: Number(e.target.value) })}
                className="border-yellow-500 focus:ring-yellow-500"
              />
              <p className="text-xs text-gray-500">Ketinggian di atas nilai ini akan memicu status WASPADA</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="siaga">Level Siaga (cm)</Label>
              <Input
                id="siaga"
                type="number"
                value={localThresholds.siaga}
                onChange={(e) => setLocalThresholds({ ...localThresholds, siaga: Number(e.target.value) })}
                className="border-orange-500 focus:ring-orange-500"
              />
              <p className="text-xs text-gray-500">Ketinggian di atas nilai ini akan memicu status SIAGA</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="awas">Level Awas (cm)</Label>
              <Input
                id="awas"
                type="number"
                value={localThresholds.awas}
                onChange={(e) => setLocalThresholds({ ...localThresholds, awas: Number(e.target.value) })}
                className="border-red-500 focus:ring-red-500"
              />
              <p className="text-xs text-gray-500">Ketinggian di atas nilai ini akan memicu status AWAS</p>
            </div>
          </TabsContent>

          <TabsContent value="locations" className="space-y-4 mt-4">
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold mb-2">Tambah Lokasi Monitoring Baru</h3>
                <p className="text-xs text-gray-500 mb-4">
                  Masukkan nama dan alamat lokasi untuk menambahkan titik monitoring baru
                </p>

                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label htmlFor="locationName">Nama Lokasi</Label>
                    <Input
                      id="locationName"
                      placeholder="Contoh: Pantai Marina"
                      value={newLocationName}
                      onChange={(e) => setNewLocationName(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="locationAddress">Alamat Lengkap</Label>
                    <Input
                      id="locationAddress"
                      placeholder="Contoh: Jl. Pantai Marina No. 123, Surabaya"
                      value={newLocationAddress}
                      onChange={(e) => setNewLocationAddress(e.target.value)}
                    />
                  </div>

                  <Button onClick={handleAddLocation} className="w-full bg-transparent" variant="outline">
                    <Plus className="h-4 w-4 mr-2" />
                    Tambah Lokasi
                  </Button>
                </div>
              </div>

              <div className="border-t pt-4">
                <h3 className="text-sm font-semibold mb-3">Lokasi Monitoring Aktif ({locations.length})</h3>
                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                  {locations.length === 0 ? (
                    <p className="text-sm text-gray-500 text-center py-4">Belum ada lokasi yang ditambahkan</p>
                  ) : (
                    locations.map((location) => (
                      <Card key={location.id} className="p-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <MapPin className="h-4 w-4 text-cyan-600 flex-shrink-0" />
                              <h4 className="font-semibold text-sm truncate">{location.name}</h4>
                            </div>
                            <p className="text-xs text-gray-600 mb-2 line-clamp-2">{location.address}</p>
                            <div className="flex items-center gap-2 flex-wrap">
                              <Badge variant="outline" className="text-xs">
                                Lat: {location.lat.toFixed(4)}
                              </Badge>
                              <Badge variant="outline" className="text-xs">
                                Lng: {location.lng.toFixed(4)}
                              </Badge>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveLocation(location.id)}
                            className="h-8 w-8 flex-shrink-0"
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </Card>
                    ))
                  )}
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <div className="flex gap-2 pt-4 border-t mt-4">
          <Button onClick={handleSave} className="flex-1">
            <Save className="h-4 w-4 mr-2" />
            Simpan Pengaturan
          </Button>
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
