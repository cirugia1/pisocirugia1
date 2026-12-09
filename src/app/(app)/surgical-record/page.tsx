'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Scissors, Calendar, Clock, User, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function SurgicalRecordPage() {
  const [records, setRecords] = useState<any[]>([])
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return
      Promise.all([
        supabase.from('profiles').select('full_name, prefix, alias, specialty, license_number').eq('id', user.id).single(),
        supabase.from('surgical_records')
          .select('*, patient:patients(first_name, last_name, hcl, birth_date, sex)')
          .eq('surgeon_id', user.id)
          .order('surgery_date', { ascending: false }),
      ]).then(([{ data: p }, { data: r }]) => {
        setProfile(p)
        setRecords(r ?? [])
        setLoading(false)
      })
    })
  }, [])

  const typeLabel: Record<string, string> = {
    electiva: 'Electiva', urgencia: 'Urgencia', emergencia: 'Emergencia'
  }
  const typeColor: Record<string, string> = {
    electiva: 'bg-blue-100 text-blue-700',
    urgencia: 'bg-orange-100 text-orange-700',
    emergencia: 'bg-red-100 text-red-700',
  }

  function exportCSV() {
    const headers = ['Fecha', 'Paciente', 'HCL', 'Procedimiento', 'Tipo', 'Duración', 'Complicaciones', 'Asistentes']
    const rows = records.map(r => [
      r.surgery_date ?? '',
      `${r.patient?.last_name ?? ''} ${r.patient?.first_name ?? ''}`.trim(),
      r.patient?.hcl ?? '',
      (r.procedure ?? '').replace(/\n/g, ' '),
      typeLabel[r.surgery_type] ?? r.surgery_type ?? '',
      r.surgery_duration ?? '',
      (r.complications ?? '').replace(/\n/g, ' '),
      (r.assistants ?? []).join(' / '),
    ])
    const csv = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `record-quirurgico-${new Date().toISOString().slice(0,10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading) return <div className="p-6 text-gray-400">Cargando récord...</div>

  const authorName = profile
    ? `${profile.prefix ? profile.prefix + ' ' : ''}${profile.alias || profile.full_name}`
    : ''

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-900">Récord Quirúrgico</h1>
          <p className="text-gray-500 text-sm">{authorName}</p>
          {profile?.specialty && <p className="text-gray-400 text-xs">{profile.specialty}</p>}
        </div>
        <div className="flex gap-2">
          {records.length > 0 && (
            <Button variant="outline" size="sm" onClick={exportCSV}>
              <Download className="w-4 h-4 mr-1" />Exportar CSV
            </Button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total cirugías', value: records.length, color: 'text-blue-600' },
          { label: 'Electivas', value: records.filter(r => r.surgery_type === 'electiva').length, color: 'text-blue-500' },
          { label: 'Urgencias', value: records.filter(r => r.surgery_type === 'urgencia').length, color: 'text-orange-500' },
          { label: 'Emergencias', value: records.filter(r => r.surgery_type === 'emergencia').length, color: 'text-red-500' },
        ].map(s => (
          <Card key={s.label}>
            <CardContent className="pt-4 pb-3">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Records list */}
      {records.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Scissors className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No tienes cirugías registradas</p>
            <p className="text-gray-400 text-sm mt-1">Las cirugías se registran al crear una Nota Postoperatoria</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {records.map((r: any, i: number) => (
            <Link key={r.id} href={r.note_id ? `/patients/${r.patient_id}/notes/${r.note_id}` : '#'}>
              <Card className="hover:shadow-md hover:border-blue-100 transition-all cursor-pointer">
                <CardContent className="py-4">
                  <div className="flex items-start gap-4">
                    {/* Number */}
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0 text-xs font-bold text-slate-500">
                      {records.length - i}
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm text-gray-900">
                          {r.patient?.last_name}, {r.patient?.first_name}
                        </span>
                        <span className="text-xs text-gray-400">HCL: {r.patient?.hcl}</span>
                        {r.surgery_type && (
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${typeColor[r.surgery_type] ?? 'bg-gray-100 text-gray-600'}`}>
                            {typeLabel[r.surgery_type] ?? r.surgery_type}
                          </span>
                        )}
                      </div>

                      {r.procedure && (
                        <p className="text-sm text-gray-700 line-clamp-2">{r.procedure}</p>
                      )}

                      <div className="flex items-center gap-4 flex-wrap text-xs text-gray-400">
                        {r.surgery_date && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(r.surgery_date).toLocaleDateString('es-VE')}
                          </span>
                        )}
                        {r.surgery_duration && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />{r.surgery_duration}
                          </span>
                        )}
                        {r.assistants?.length > 0 && (
                          <span className="flex items-center gap-1">
                            <User className="w-3 h-3" />{r.assistants.join(', ')}
                          </span>
                        )}
                      </div>

                      {r.complications && r.complications.toLowerCase() !== 'ninguna' && (
                        <Badge variant="outline" className="text-xs text-orange-600 border-orange-200">
                          Complicación: {r.complications}
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
