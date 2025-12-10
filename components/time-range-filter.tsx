"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Clock } from "lucide-react"
import type { TimeRange } from "@/app/page"

interface TimeRangeFilterProps {
  selectedRange: TimeRange
  onRangeChange: (range: TimeRange) => void
}

const timeRanges: { value: TimeRange; label: string }[] = [
  { value: "30min", label: "30 Menit" },
  { value: "1hour", label: "1 Jam" },
  { value: "6hour", label: "6 Jam" },
  { value: "24hour", label: "24 Jam" },
  { value: "7days", label: "7 Hari" },
]

export function TimeRangeFilter({ selectedRange, onRangeChange }: TimeRangeFilterProps) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
            <Clock className="h-4 w-4" />
            <span>Rentang Waktu:</span>
          </div>
          <div className="flex gap-2 flex-wrap">
            {timeRanges.map((range) => (
              <Button
                key={range.value}
                variant={selectedRange === range.value ? "default" : "outline"}
                size="sm"
                onClick={() => onRangeChange(range.value)}
              >
                {range.label}
              </Button>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
