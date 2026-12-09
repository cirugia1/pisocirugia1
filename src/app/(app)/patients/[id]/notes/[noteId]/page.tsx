import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { ArrowLeft, Printer, Pencil } from 'lucide-react'
import { formatDateTime, noteTypeLabel } from '@/lib/utils'

export default async function NoteDetailPage({
  params,
}: {
  params: Promise<{ id: string; noteId: string }>
}) {
  const { id, noteId } = await params
  const supabase = await createClient()

  const { data: note } = await supabase
    .from('clinical_notes')
    .select('*, author:profiles!clinical_notes_author_id_fkey(full_name, specialty, license_number, prefix, alias)')
    .eq('id', noteId)
    .single()

  if (!note) notFound()

  const { data: patient } = await supabase
    .from('patients')
    .select('first_name, last_name, hcl, birth_date, sex')
    .eq('id', id)
    .single()

  const { data: currentProfile } = await supabase
    .from('profiles')
    .select('id')
    .eq('id', (await supabase.auth.getUser()).data.user!.id)
    .single()

  const canEdit = !note.signed && note.author_id === currentProfile?.id

  return (
    <div className="p-4 md:p-6 max-w-3xl space-y-5">
      <div className="flex items-center justify-between">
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
        <div className="flex gap-2">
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
        </div>
      </div>

      <Card>
        <CardContent className="pt-5 space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="secondary">{noteTypeLabel(note.type)}</Badge>
            {note.signed && <Badge className="bg-green-100 text-green-700 text-xs">Firmada</Badge>}
            <span className="text-xs text-gray-400">{formatDateTime(note.created_at)}</span>
          </div>

          {/* Vital signs */}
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

          {/* Content */}
          <div
            className="prose prose-sm max-w-none text-gray-800 min-h-[200px]"
            dangerouslySetInnerHTML={{ __html: note.content }}
          />

          {/* Author */}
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
    </div>
  )
}
