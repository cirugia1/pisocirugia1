import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { FileText } from 'lucide-react'
import { formatDateTime, noteTypeLabel } from '@/lib/utils'

export default async function AllNotesPage() {
  const supabase = await createClient()

  const { data: notes } = await supabase
    .from('clinical_notes')
    .select('*, patient:patients(first_name, last_name, hcl), author:profiles!clinical_notes_author_id_fkey(full_name, specialty, prefix, alias)')
    .order('created_at', { ascending: false })
    .limit(100)

  return (
    <div className="p-4 md:p-6 space-y-5">
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-gray-900">Notas Clínicas</h1>
        <p className="text-gray-500 text-sm">{notes?.length ?? 0} nota(s) registrada(s)</p>
      </div>

      {notes?.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No hay notas clínicas registradas</p>
            <p className="text-gray-400 text-sm mt-1">Las notas se crean desde la ficha de cada paciente</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {notes?.map((note: any) => (
            <Link key={note.id} href={`/patients/${note.patient_id}/notes/${note.id}`}>
              <Card className="hover:shadow-md hover:border-blue-100 transition-all cursor-pointer">
                <CardContent className="py-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <Badge variant="secondary">{noteTypeLabel(note.type)}</Badge>
                        {note.signed && (
                          <Badge className="bg-green-100 text-green-700 text-xs border-0">Firmada</Badge>
                        )}
                        <span className="text-xs text-gray-400">{formatDateTime(note.created_at)}</span>
                      </div>
                      <p className="text-sm font-semibold text-gray-900">
                        {note.patient?.last_name}, {note.patient?.first_name}
                        <span className="text-gray-400 font-normal ml-2 text-xs">HCL: {note.patient?.hcl}</span>
                      </p>
                      <div
                        className="text-sm text-gray-600 mt-1 line-clamp-2 prose prose-sm max-w-none"
                        dangerouslySetInnerHTML={{ __html: note.content }}
                      />
                      <p className="text-xs text-gray-400 mt-1.5">
                        {note.author?.prefix && <span className="mr-1">{note.author.prefix}</span>}
                        {note.author?.alias || note.author?.full_name}
                        {note.author?.specialty && ` · ${note.author.specialty}`}
                      </p>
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
