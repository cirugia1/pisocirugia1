import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Pill, Plus, CheckCircle2, Clock, AlertCircle, ChevronRight } from 'lucide-react'
import { formatDate, formatDateTime } from '@/lib/utils'

function parseDurationDays(duration?: string): number | null {
  if (!duration) return null
  const match = duration.match(/(\d+)\s*d/i)
  if (match) return parseInt(match[1])
  return null
}

function getDrugStatus(item: any, daysSinceRx: number): 'activo' | 'completado' | 'indefinido' {
  const days = parseDurationDays(item.duration)
  if (days === null) return 'indefinido'
  return daysSinceRx >= days ? 'completado' : 'activo'
}

export default async function TreatmentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: patient }, { data: prescriptions }] = await Promise.all([
    supabase.from('patients').select('first_name,last_name,hcl,admission_date').eq('id', id).single(),
    supabase.from('prescriptions')
      .select('*, author:profiles!prescriptions_author_id_fkey(full_name, prefix)')
      .eq('patient_id', id)
      .order('created_at', { ascending: false }),
  ])

  if (!patient) notFound()

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // Latest prescription = active treatment
  const latest = prescriptions?.[0] ?? null
  let daysSinceLatest = 0
  if (latest) {
    const start = new Date(latest.created_at)
    start.setHours(0, 0, 0, 0)
    daysSinceLatest = Math.max(0, Math.floor((today.getTime() - start.getTime()) / 86400000))
  }

  return (
    <div className="p-4 md:p-6 space-y-5 max-w-3xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href={`/patients/${id}`}>
            <Button variant="ghost" size="icon"><ArrowLeft className="w-4 h-4" /></Button>
          </Link>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Tratamiento</h1>
            <p className="text-gray-500 text-sm">{patient.last_name}, {patient.first_name} · HCL: {patient.hcl}</p>
          </div>
        </div>
        <Link href={`/patients/${id}/prescriptions/new`}>
          <Button size="sm"><Plus className="w-4 h-4 mr-1" />Nueva receta</Button>
        </Link>
      </div>

      {!latest ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Pill className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">Sin tratamiento registrado</p>
            <p className="text-gray-400 text-sm mt-1">Crea una receta para iniciar el seguimiento del tratamiento</p>
            <Link href={`/patients/${id}/prescriptions/new`} className="mt-4 inline-block">
              <Button size="sm"><Plus className="w-4 h-4 mr-1" />Crear primera receta</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Active treatment card */}
          <Card className="border-blue-100 bg-blue-50/40">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <Pill className="w-4 h-4 text-blue-600" />
                  Tratamiento actual
                </CardTitle>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">{formatDate(latest.created_at)}</span>
                  <span className="text-xs font-semibold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">
                    Día {daysSinceLatest + 1}
                  </span>
                </div>
              </div>
              {latest.author && (
                <p className="text-xs text-gray-500">
                  Prescrito por {latest.author.prefix ? `${latest.author.prefix} ` : ''}{latest.author.full_name}
                </p>
              )}
            </CardHeader>
            <CardContent className="space-y-3">
              {(latest.items as any[]).map((item: any, i: number) => {
                const status = getDrugStatus(item, daysSinceLatest)
                const durationDays = parseDurationDays(item.duration)
                const daysLeft = durationDays !== null ? Math.max(0, durationDays - daysSinceLatest) : null

                return (
                  <div key={i} className={`p-3 rounded-lg border ${
                    status === 'completado'
                      ? 'bg-gray-50 border-gray-200'
                      : status === 'indefinido'
                      ? 'bg-amber-50 border-amber-100'
                      : 'bg-white border-blue-100'
                  }`}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm text-gray-900">{item.commercial_name}</span>
                          <span className="text-xs text-gray-500">{item.dose}</span>
                          <Badge variant="secondary" className="text-xs">{item.route}</Badge>
                        </div>
                        <p className="text-xs text-gray-600 mt-0.5">
                          {item.frequency}
                          {item.duration && <span className="ml-2 text-gray-400">· {item.duration}</span>}
                        </p>
                        {item.instructions && (
                          <p className="text-xs text-gray-500 mt-1 italic">{item.instructions}</p>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-1 flex-shrink-0">
                        {status === 'completado' && (
                          <span className="flex items-center gap-1 text-xs text-gray-500">
                            <CheckCircle2 className="w-3.5 h-3.5 text-gray-400" />Completado
                          </span>
                        )}
                        {status === 'activo' && daysLeft !== null && (
                          <span className="flex items-center gap-1 text-xs text-blue-600 font-medium">
                            <Clock className="w-3.5 h-3.5" />{daysLeft}d restantes
                          </span>
                        )}
                        {status === 'indefinido' && (
                          <span className="flex items-center gap-1 text-xs text-amber-600">
                            <AlertCircle className="w-3.5 h-3.5" />Hasta nueva orden
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}

              {latest.notes && (
                <p className="text-xs text-gray-500 border-t pt-2 mt-2">{latest.notes}</p>
              )}

              <div className="flex justify-end pt-1">
                <Link href={`/patients/${id}/prescriptions/${latest.id}/print`}>
                  <Button variant="outline" size="sm" className="text-xs">Ver receta completa →</Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Historical prescriptions */}
          {prescriptions && prescriptions.length > 1 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-gray-600">Historial de tratamientos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {prescriptions.slice(1).map((rx: any) => {
                  const startD = new Date(rx.created_at)
                  startD.setHours(0, 0, 0, 0)
                  const daysAgo = Math.floor((today.getTime() - startD.getTime()) / 86400000)
                  return (
                    <Link key={rx.id} href={`/patients/${id}/prescriptions/${rx.id}/print`}>
                      <div className="flex items-center justify-between p-3 rounded-lg border hover:bg-gray-50 transition-colors">
                        <div>
                          <p className="text-sm font-medium text-gray-700">{formatDate(rx.created_at)}</p>
                          <p className="text-xs text-gray-500">
                            {(rx.items as any[]).slice(0, 2).map((it: any) => it.commercial_name).join(', ')}
                            {rx.items.length > 2 ? ` +${rx.items.length - 2}` : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-400">hace {daysAgo}d</span>
                          <ChevronRight className="w-4 h-4 text-gray-300" />
                        </div>
                      </div>
                    </Link>
                  )
                })}
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  )
}
