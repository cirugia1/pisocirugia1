'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { BookMarked, Plus, Trash2, Check, Pencil } from 'lucide-react'

interface Props {
  section: string
  label: string
  currentValue: string
  onApply: (text: string) => void
}

export default function TemplateButton({ section, label, currentValue, onApply }: Props) {
  const [open, setOpen] = useState(false)
  const [templates, setTemplates] = useState<any[]>([])
  const [userId, setUserId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [newName, setNewName] = useState('')
  const [showSaveForm, setShowSaveForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editContent, setEditContent] = useState('')

  useEffect(() => {
    if (!open) return
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) return
      setUserId(data.user.id)
      loadTemplates(data.user.id)
    })
  }, [open, section])

  async function loadTemplates(uid: string) {
    const supabase = createClient()
    const { data } = await supabase
      .from('templates')
      .select('*')
      .eq('type', section)
      .or(`owner_id.eq.${uid},is_public.eq.true`)
      .order('created_at', { ascending: false })
    setTemplates(data ?? [])
  }

  async function saveTemplate() {
    if (!newName.trim() || !currentValue.trim() || !userId) return
    setSaving(true)
    const supabase = createClient()
    await supabase.from('templates').insert({
      name: newName.trim(),
      type: section,
      content: currentValue,
      owner_id: userId,
      is_public: false,
    })
    setNewName('')
    setShowSaveForm(false)
    setSaving(false)
    loadTemplates(userId)
  }

  async function updateTemplate() {
    if (!editingId || !userId) return
    const supabase = createClient()
    await supabase.from('templates').update({
      name: editName,
      content: editContent,
    }).eq('id', editingId)
    setEditingId(null)
    loadTemplates(userId)
  }

  async function deleteTemplate(id: string) {
    if (!userId) return
    const supabase = createClient()
    await supabase.from('templates').delete().eq('id', id).eq('owner_id', userId)
    loadTemplates(userId)
  }

  function applyTemplate(content: string) {
    onApply(content)
    setOpen(false)
  }

  function startEdit(t: any) {
    setEditingId(t.id)
    setEditName(t.name)
    setEditContent(t.content)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          title="Plantillas"
          className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 transition-colors"
        >
          <BookMarked className="w-3.5 h-3.5" />
          Plantillas
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Plantillas — {label}</DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-3 mt-2">
          {templates.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-4">No hay plantillas guardadas</p>
          )}
          {templates.map(t => (
            <div key={t.id} className="border rounded-lg p-3 space-y-2">
              {editingId === t.id ? (
                <div className="space-y-2">
                  <Input value={editName} onChange={e => setEditName(e.target.value)} className="text-sm" />
                  <textarea
                    value={editContent}
                    onChange={e => setEditContent(e.target.value)}
                    rows={4}
                    className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={updateTemplate} className="text-xs">
                      <Check className="w-3 h-3 mr-1" />Guardar
                    </Button>
                    <Button size="sm" variant="outline" className="text-xs" onClick={() => setEditingId(null)}>
                      Cancelar
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900">{t.name}</p>
                    <div className="flex gap-1">
                      {t.owner_id === userId && (
                        <>
                          <button onClick={() => startEdit(t)} className="p-1 rounded hover:bg-gray-100">
                            <Pencil className="w-3.5 h-3.5 text-gray-400" />
                          </button>
                          <button onClick={() => deleteTemplate(t.id)} className="p-1 rounded hover:bg-red-50">
                            <Trash2 className="w-3.5 h-3.5 text-red-400" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 line-clamp-3 whitespace-pre-wrap">{t.content}</p>
                  <Button size="sm" variant="outline" className="text-xs w-full" onClick={() => applyTemplate(t.content)}>
                    Usar esta plantilla
                  </Button>
                </>
              )}
            </div>
          ))}
        </div>

        {/* Guardar actual como plantilla */}
        <div className="border-t pt-3 mt-2">
          {showSaveForm ? (
            <div className="space-y-2">
              <Label className="text-xs">Nombre de la plantilla</Label>
              <Input
                value={newName}
                onChange={e => setNewName(e.target.value)}
                placeholder="Ej: Examen abdominal normal..."
                autoFocus
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={saveTemplate} disabled={saving || !newName.trim() || !currentValue.trim()} className="text-xs">
                  {saving ? 'Guardando...' : 'Guardar'}
                </Button>
                <Button size="sm" variant="outline" className="text-xs" onClick={() => setShowSaveForm(false)}>
                  Cancelar
                </Button>
              </div>
              {!currentValue.trim() && (
                <p className="text-xs text-orange-500">Escribe contenido en el campo antes de guardar como plantilla.</p>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowSaveForm(true)}
              className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-800 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Guardar texto actual como plantilla
            </button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
