import { createClient } from '@/lib/supabase/server'
import { Pill, CheckCircle2, Clock, AlertCircle } from 'lucide-react'

interface Props {
  patientId: string
}

function parseDurationDays(duration?: string): number | null {
  if (!duration) return null
  const match = duration.match(/(\d+)\s*d/i)
  if (match) return parseInt(match[1])
  if (/indefinido|nueva orden/i.test(duration)) return null
  return null
}

export default async function TreatmentSummary({ patientId }: Props) {
  const supabase = await createClient()
  const { data: rx } = await supabase
    .from('prescriptions')
    .select('id, created_at, items, notes')
    .eq('patient_id', patientId)
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  if (!rx) return null

  const items: any[] = rx.items ?? []
  const startDate = new Date(rx.created_at)
  startDate.setHours(0, 0, 0, 0)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const daysSinceStart = Math.max(0, Math.floor((today.getTime() - startDate.getTime()) / 86400000))

  // Determine overall status: completed if ALL items with a numeric duration are past
  const durations = items.map(it => parseDurationDays(it.duration))
  const hasFinite = durations.some(d => d !== null)
  const allExpired = hasFinite && durations.every(d => d === null || daysSinceStart >= d)
  const isIndefinite = durations.every(d => d === null)

  const status = allExpired ? 'completed' : 'active'
  const maxDuration = hasFinite ? Math.max(...durations.filter((d): d is number => d !== null)) : null
  const daysRemaining = maxDuration !== null ? Math.max(0, maxDuration - daysSinceStart) : null

  const topDrugs = items.slice(0, 2).map((it: any) => it.commercial_name).filter(Boolean)
  const extraCount = items.length - topDrugs.length

  if (status === 'completed') {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border bg-gray-50 text-gray-500 border-gray-200 text-sm col-span-2">
        <CheckCircle2 className="w-4 h-4 text-gray-400 flex-shrink-0" />
        <span className="font-medium text-gray-600">Tratamiento completado</span>
        <span className="text-gray-400">·</span>
        <span>{topDrugs.join(', ')}{extraCount > 0 ? ` +${extraCount}` : ''}</span>
        <span className="text-gray-400">·</span>
        <span>{daysSinceStart}d</span>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border bg-blue-50 text-blue-700 border-blue-100 text-sm col-span-2">
      <Pill className="w-4 h-4 flex-shrink-0" />
      <span className="font-semibold">Tratamiento activo</span>
      <span className="text-blue-400">·</span>
      <span className="truncate">{topDrugs.join(', ')}{extraCount > 0 ? ` +${extraCount} más` : ''}</span>
      <span className="text-blue-400">·</span>
      <span className="whitespace-nowrap font-medium">
        {isIndefinite
          ? `${daysSinceStart}d hasta nueva orden`
          : daysRemaining !== null
          ? `${daysSinceStart}d / ${maxDuration}d (quedan ${daysRemaining}d)`
          : `${daysSinceStart}d`}
      </span>
    </div>
  )
}
