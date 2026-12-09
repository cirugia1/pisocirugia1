'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from '@/components/ui/dialog'
import { Pencil, Printer, Trash2 } from 'lucide-react'
import Link from 'next/link'

interface Props {
  noteId: string
  patientId: string
  signed: boolean
  isOwner: boolean
}

export default function NoteActions({ noteId, patientId, signed, isOwner }: Props) {
  const router = useRouter()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    setDeleting(true)
    const supabase = createClient()
    await supabase.from('clinical_notes').delete().eq('id', noteId)
    setDeleting(false)
    setConfirmDelete(false)
    router.push(`/patients/${patientId}/notes`)
    router.refresh()
  }

  return (
    <>
      <div className="flex gap-1 flex-shrink-0">
        <Link href={`/patients/${patientId}/notes/${noteId}`}>
          <Button variant="ghost" size="sm" className="text-xs">Ver</Button>
        </Link>

        {isOwner && !signed && (
          <Link href={`/patients/${patientId}/notes/${noteId}/edit`}>
            <Button variant="ghost" size="icon" title="Editar">
              <Pencil className="w-4 h-4 text-blue-500" />
            </Button>
          </Link>
        )}

        <Link href={`/patients/${patientId}/notes/${noteId}/print`} target="_blank">
          <Button variant="ghost" size="icon" title="Imprimir">
            <Printer className="w-4 h-4" />
          </Button>
        </Link>

        {isOwner && (
          <Button
            variant="ghost"
            size="icon"
            title="Eliminar"
            onClick={() => setConfirmDelete(true)}
          >
            <Trash2 className="w-4 h-4 text-red-400" />
          </Button>
        )}
      </div>

      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Eliminar nota?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600">
            Esta acción no se puede deshacer. La nota será eliminada permanentemente.
          </p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setConfirmDelete(false)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? 'Eliminando...' : 'Sí, eliminar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
