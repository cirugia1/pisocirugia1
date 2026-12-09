'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { ArrowLeft, Printer, Pencil, Trash2 } from 'lucide-react'
import { formatDateTime, noteTypeLabel } from '@/lib/utils'

export default function NoteDetailPage() {
  const params = useParams()
  const id = params.id as string
  const noteId = params.noteId as string
  const router = useRouter()

  const [note, setNote] = useState<any>(null)
  const [patient, setPatient] = useState<any>(null)
  const [userId, setUserId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    Promise.all([
      supabase.from('clinical_notes')
        .select('*, author:profiles!clinical_notes_author_id_fkey(full_name, specialty, license_number, prefix, alias)')
        .eq('id', noteId).single(),
      supabase.from('patients')
        .select('first_name, last_name, hcl, birth_date, sex')
        .eq('id', id).single(),
      supabase.auth.getUser(),
    ]).then(([{ data: n }, { data: p }, { data: u }]) => {
      setNote(n)
      setPatient(p)
      setUserId(u.user?.id ?? null)
      setLoading(false)
    })
  }, [noteId, id])

  async function handleDelete() {
    setDeleting(true)
    const supabase = createClient()
    // Delete surgical_records first (foreign key constraint)
    await supabase.from('surgical_records').delete().eq('note_id', noteId)
    const { error } = await supabase.from('clinical_notes').delete().eq('id', noteId)
    if (error) {
      console.error('Error eliminando nota:', error)
      setDeleting(false)
      setConfirmDelete(false)
      return
    }
    router.push(`/patients/${id}/notes`)
    router.refresh()
  }

  if (loading) return <div className="p-6 text-gray-400">Cargando nota...</div>
  if (!note) return <div className="p-6 text-gray-400">Nota no encontrada.</div>

  const isOwner = note.author_id === userId
  const canEdit = isOwner

  return (
    <div className="p-4 md:p-6 max-w-3xl space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <Link href={`/patients/${id}/notes`}>
            <Button variant="ghost" size="icon"><ArrowLeft className="w-4 h-4" /></Button>
          </Link>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Nota Clínica</h1>
            <p className="text-gray-500 text-sm">
              {patient?.last_name}, {patient?.first_name} · HCL: {patient?.hcl}
            </p>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          {canEdit && (
            <Link href={`/patients/${id}/notes/${noteId}/edit`}>
              <Button variant="outline" size="sm">
                <Pencil className="w-4 h-4 mr-1" />Editar
              </Button>
            </Link>
          )}
          <Link href={`/patients/${id}/notes/${noteId}/print`} target="_blank">
            <Button variant="outline" size="sm">
              <Printer className="w-4 h-4 mr-1" />Imprimir
            </Button>
          </Link>
          {isOwner && (
            <Button variant="outline" size="sm" onClick={() => setConfirmDelete(true)}
              className="text-red-600 border-red-200 hover:bg-red-50">
              <Trash2 className="w-4 h-4 mr-1" />Eliminar
            </Button>
          )}
        </div>
      </div>

      <Card>
        <CardContent className="pt-5 space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="secondary">{noteTypeLabel(note.type)}</Badge>
            {note.signed
              ? <Badge className="bg-green-100 text-green-700 text-xs border-0">Firmada</Badge>
              : <Badge variant="outline" className="text-xs text-gray-500">Borrador</Badge>
            }
            <span className="text-xs text-gray-400">{formatDateTime(note.created_at)}</span>
          </div>

          {note.vital_signs && Object.keys(note.vital_signs).length > 0 && (
            <div className="flex gap-2 flex-wrap p-3 bg-gray-50 rounded-lg">
              {note.vital_signs.pa && <span className="text-xs bg-white border px-2 py-1 rounded">PA: {note.vital_signs.pa}</span>}
              {note.vital_signs.fc && <span className="text-xs bg-white border px-2 py-1 rounded">FC: {note.vital_signs.fc} lpm</span>}
              {note.vital_signs.fr && <span className="text-xs bg-white border px-2 py-1 rounded">FR: {note.vital_signs.fr} rpm</span>}
              {note.vital_signs.temp && <span className="text-xs bg-white border px-2 py-1 rounded">T°: {note.vital_signs.temp}°C</span>}
              {note.vital_signs.spo2 && <span className="text-xs bg-white border px-2 py-1 rounded">SpO₂: {note.vital_signs.spo2}%</span>}
              {note.vital_signs.peso && <span className="text-xs bg-white border px-2 py-1 rounded">Peso: {note.vital_signs.peso} kg</span>}
              {note.vital_signs.talla && <span className="text-xs bg-white border px-2 py-1 rounded">Talla: {note.vital_signs.talla} cm</span>}
            </div>
          )}

          <div
            className="prose prose-sm max-w-none text-gray-800 min-h-[200px]"
            dangerouslySetInnerHTML={{ __html: note.content }}
          />

          <div className="border-t pt-3 mt-4">
            <p className="text-xs text-gray-500">
              {note.author?.prefix && <span className="font-semibold">{note.author.prefix} </span>}
              {note.author?.alias || note.author?.full_name}
              {note.author?.specialty && ` · ${note.author.specialty}`}
              {note.author?.license_number && ` · Lic: ${note.author.license_number}`}
            </p>
          </div>
        </CardContent>
      </Card>

      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Eliminar esta nota?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600">Esta acción no se puede deshacer. La nota será eliminada permanentemente.</p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setConfirmDelete(false)}>Cancelar</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Eliminando...' : 'Sí, eliminar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
