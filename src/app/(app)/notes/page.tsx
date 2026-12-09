'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { FileText } from 'lucide-react'
import { formatDateTime, noteTypeLabel } from '@/lib/utils'

const NOTE_TYPE_ORDER = [
  'ingreso',
  'evolucion',
  'preoperatoria',
  'postoperatoria',
  'interconsulta',
  'egreso',
]

const TYPE_COLORS: Record<string, string> = {
  ingreso:        'bg-blue-600',
  evolucion:      'bg-slate-600',
  preoperatoria:  'bg-amber-600',
  postoperatoria: 'bg-orange-600',
  interconsulta:  'bg-purple-600',
  egreso:         'bg-green-700',
}

export default function AllNotesPage() {
  const [notes, setNotes] = useState<any[]>([])
  const [activeType, setActiveType] = useState<string>('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    supabase
      .from('clinical_notes')
      .select('*, patient:patients(first_name, last_name, hcl, bed), author:profiles!clinical_notes_author_id_fkey(full_name, specialty, prefix, alias)')
      .order('created_at', { ascending: false })
      .limit(200)
      .then(({ data }) => {
        setNotes(data ?? [])
        setLoading(false)
      })
  }, [])

  // All types present in data, in defined order
  const typesPresent = NOTE_TYPE_ORDER.filter(t => notes.some(n => n.type === t))
  // Also catch any type not in our order list
  const extraTypes = [...new Set(notes.map(n => n.type))].filter(t => !NOTE_TYPE_ORDER.includes(t))
  const allTypes = [...typesPresent, ...extraTypes]

  const filtered = activeType === 'all' ? notes : notes.filter(n => n.type === activeType)

  // Group filtered notes by type
  const grouped = allTypes
    .filter(t => filtered.some(n => n.type === t))
    .map(t => ({ type: t, notes: filtered.filter(n => n.type === t) }))

  if (loading) return <div className="p-6 text-gray-400">Cargando notas...</div>

  return (
    <div className="p-4 md:p-6 space-y-5">
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-gray-900">Notas Clínicas</h1>
        <p className="text-gray-500 text-sm">{notes.length} nota(s) registrada(s)</p>
      </div>

      {/* Type filter tabs */}
      {notes.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setActiveType('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              activeType === 'all'
                ? 'bg-slate-800 text-white border-slate-800'
                : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
            }`}
          >
            Todas ({notes.length})
          </button>
          {allTypes.map(t => {
            const count = notes.filter(n => n.type === t).length
            const color = TYPE_COLORS[t] ?? 'bg-gray-600'
            return (
              <button
                key={t}
                onClick={() => setActiveType(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  activeType === t
                    ? `${color} text-white border-transparent`
                    : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                }`}
              >
                {noteTypeLabel(t)} ({count})
              </button>
            )
          })}
        </div>
      )}

      {notes.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No hay notas clínicas registradas</p>
            <p className="text-gray-400 text-sm mt-1">Las notas se crean desde la ficha de cada paciente</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {grouped.map(({ type, notes: groupNotes }) => (
            <div key={type}>
              {/* Group header */}
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-3 h-3 rounded-full ${TYPE_COLORS[type] ?? 'bg-gray-400'}`} />
                <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wide">
                  {noteTypeLabel(type)}
                </h2>
                <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                  {groupNotes.length}
                </span>
                <div className="flex-1 border-t border-gray-100" />
              </div>

              <div className="space-y-2">
                {groupNotes.map((note: any) => (
                  <Link key={note.id} href={`/patients/${note.patient_id}/notes/${note.id}`}>
                    <Card className="hover:shadow-md hover:border-blue-100 transition-all cursor-pointer">
                      <CardContent className="py-3 px-4">
                        <div className="flex items-start gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                              <span className="text-sm font-semibold text-gray-900">
                                {note.patient?.last_name}, {note.patient?.first_name}
                              </span>
                              <span className="text-xs text-gray-400">HCL: {note.patient?.hcl}</span>
                              {note.patient?.bed && (
                                <span className="text-xs bg-blue-50 text-blue-700 border border-blue-100 px-2 py-0.5 rounded-full font-medium">
                                  Cama {note.patient.bed}
                                </span>
                              )}
                              {note.signed
                                ? <Badge className="bg-green-100 text-green-700 border-0 text-xs">Firmada</Badge>
                                : <Badge variant="outline" className="text-xs text-gray-400">Borrador</Badge>
                              }
                            </div>
                            <div
                              className="text-sm text-gray-600 line-clamp-2 prose prose-sm max-w-none"
                              dangerouslySetInnerHTML={{ __html: note.content }}
                            />
                            <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                              <span className="text-xs text-gray-400">{formatDateTime(note.created_at)}</span>
                              <span className="text-xs text-gray-400">
                                {note.author?.prefix && <span className="mr-1">{note.author.prefix}</span>}
                                {note.author?.alias || note.author?.full_name}
                              </span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
