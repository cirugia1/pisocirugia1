'use client'
import { useEffect, useState } from 'react'
import { Clock } from 'lucide-react'

interface Props {
  admissionDate: string   // ISO date string e.g. "2025-06-01"
  dischargeDate?: string | null
}

export default function HospitalizationDays({ admissionDate, dischargeDate }: Props) {
  const [days, setDays] = useState(0)

  function calc() {
    const start = new Date(admissionDate)
    start.setHours(0, 0, 0, 0)
    const end = dischargeDate ? new Date(dischargeDate) : new Date()
    end.setHours(0, 0, 0, 0)
    const diff = Math.max(0, Math.floor((end.getTime() - start.getTime()) / 86400000))
    setDays(diff)
  }

  useEffect(() => {
    calc()
    // Recalculate every minute so it stays current without refresh
    const interval = setInterval(calc, 60_000)
    return () => clearInterval(interval)
  }, [admissionDate, dischargeDate])

  const color = days <= 3
    ? 'bg-green-50 text-green-700 border-green-100'
    : days <= 7
    ? 'bg-yellow-50 text-yellow-700 border-yellow-100'
    : days <= 14
    ? 'bg-orange-50 text-orange-700 border-orange-100'
    : 'bg-red-50 text-red-700 border-red-100'

  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm font-semibold ${color}`}>
      <Clock className="w-4 h-4 flex-shrink-0" />
      <span>{days} {days === 1 ? 'día' : 'días'} hospitalizado{days === 1 ? '' : 's'}</span>
    </div>
  )
}
