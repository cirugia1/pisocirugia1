'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { FileText, Trash2 } from 'lucide-react'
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
  const [userId, setUserId] = useState<string | null>(null)
  const [activeType, setActiveType] = useState<string>('all')
  const [loading, setLoading] = useState(true)
  const [toDelete, setToDelete] = useState<any>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => setUserId(user?.id ?? null))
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

  async function handleDelete() {
    if (!toDelete) return
    setDeleting(true)
    const supabase = createClient()
    await supabase.from('surgical_records').delete().eq('note_id', toDelete.id)
    await supabase.from('clinical_notes').delete().eq('id', toDelete.id)
    setNotes(prev => prev.filter(n => n.id !== toDelete.id))
    setToDelete(null)
    setDeleting(false)
  }

  const typesPresent = NOTE_TYPE_ORDER.filter(t => notes.some(n => n.type === t))
  const extraTypes = [...new Set(notes.map(n => n.type))].filter(t => !NOTE_TYPE_ORDER.includes(t))
  const allTypes = [...typesPresent, ...extraTypes]

  const filtered = activeType === 'all' ? notes : notes.filter(n => n.type === activeType)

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
                  <div key={note.id} className="relative group">
                    <Link href={`/patients/${note.patient_id}/notes/${note.id}`}>
                      <Card className="hover:shadow-md hover:border-blue-100 transition-all cursor-pointer">
                        <CardContent className="py-3 px-4 pr-12">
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

                    {/* Delete button — only for note owner */}
                    {note.author_id === userId && (
                      <button
                        onClick={e => { e.preventDefault(); setToDelete(note) }}
                        className="absolute top-2 right-2 p-1.5 rounded-md text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100"
                        title="Eliminar nota"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Confirm delete dialog */}
      <Dialog open={!!toDelete} onOpenChange={open => { if (!open) setToDelete(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Eliminar esta nota?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600">
            Esta acción no se puede deshacer. Se eliminará la nota de{' '}
            <strong>{toDelete?.patient?.last_name}, {toDelete?.patient?.first_name}</strong>{' '}
            ({noteTypeLabel(toDelete?.type ?? '')}).
          </p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setToDelete(null)}>Cancelar</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Eliminando...' : 'Sí, eliminar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
