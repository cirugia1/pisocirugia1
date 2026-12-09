'use client'
import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import dynamic from 'next/dynamic'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ArrowLeft, Save, FileText } from 'lucide-react'
import Link from 'next/link'

const RichTextEditor = dynamic(() => import('@/components/clinical-notes/RichTextEditor'), { ssr: false })

const NOTE_TYPES = [
  { value: 'evolucion', label: 'Evolución' },
  { value: 'ingreso', label: 'Nota de Ingreso' },
  { value: 'preoperatoria', label: 'Nota Preoperatoria' },
  { value: 'postoperatoria', label: 'Nota Postoperatoria' },
  { value: 'interconsulta', label: 'Interconsulta' },
  { value: 'egreso', label: 'Nota de Egreso' },
]

export default function EditNotePage() {
  const params = useParams()
  const patientId = params.id as string
  const noteId = params.noteId as string
  const router = useRouter()

  const [type, setType] = useState('evolucion')
  const [content, setContent] = useState('')
  const [vitalSigns, setVitalSigns] = useState({ pa: '', fc: '', fr: '', temp: '', spo2: '', peso: '', talla: '' })
  const [loading, setLoading] = useState(false)
  const [notFound, setNotFound] = useState(false)
  const [dataLoaded, setDataLoaded] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    supabase.from('clinical_notes').select('*').eq('id', noteId).single().then(({ data }) => {
      if (!data) { setNotFound(true); return }
      setType(data.type)
      setContent(data.content)
      if (data.vital_signs) {
        setVitalSigns(prev => ({ ...prev, ...data.vital_signs }))
      }
      setDataLoaded(true)
    })
  }, [noteId])

  async function handleSave(sign = false) {
    setLoading(true)
    const supabase = createClient()
    const vitals = Object.fromEntries(Object.entries(vitalSigns).filter(([, v]) => v !== ''))
    await supabase.from('clinical_notes').update({
      type,
      content,
      vital_signs: Object.keys(vitals).length > 0 ? vitals : null,
      signed: sign,
      updated_at: new Date().toISOString(),
    }).eq('id', noteId)
    setLoading(false)
    router.push(`/patients/${patientId}/notes/${noteId}`)
  }

  if (notFound) return <div className="p-4 md:p-6 text-gray-500">Nota no encontrada.</div>
  if (!dataLoaded) return <div className="p-4 md:p-6 text-gray-400">Cargando nota...</div>

  return (
    <div className="p-4 md:p-6 max-w-4xl space-y-5">
      <div className="flex items-center gap-3">
        <Link href={`/patients/${patientId}/notes/${noteId}`}>
          <Button variant="ghost" size="icon"><ArrowLeft className="w-4 h-4" /></Button>
        </Link>
        <h1 className="text-xl font-bold text-gray-900">Editar Nota Clínica</h1>
      </div>

      {/* Type */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
        {NOTE_TYPES.map(t => (
          <button key={t.value} onClick={() => setType(t.value)}
            className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors ${
              type === t.value ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Vital signs */}
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm">Signos vitales</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
            {[
              { key: 'pa', label: 'PA (mmHg)', placeholder: '120/80' },
              { key: 'fc', label: 'FC (lpm)', placeholder: '72' },
              { key: 'fr', label: 'FR (rpm)', placeholder: '16' },
              { key: 'temp', label: 'Temp (°C)', placeholder: '36.5' },
              { key: 'spo2', label: 'SpO₂ (%)', placeholder: '98' },
              { key: 'peso', label: 'Peso (kg)', placeholder: '70' },
              { key: 'talla', label: 'Talla (cm)', placeholder: '170' },
            ].map(f => (
              <div key={f.key} className="space-y-1">
                <Label className="text-xs">{f.label}</Label>
                <Input placeholder={f.placeholder}
                  value={vitalSigns[f.key as keyof typeof vitalSigns]}
                  onChange={e => setVitalSigns(p => ({ ...p, [f.key]: e.target.value }))} />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Editor */}
      <div className="space-y-1.5">
        <Label className="text-sm font-medium">Contenido *</Label>
        <RichTextEditor content={content} onChange={setContent} placeholder="Contenido de la nota..." className="min-h-[300px]" />
      </div>

      <div className="flex gap-3">
        <Button onClick={() => handleSave(false)} disabled={loading || !content}>
          <Save className="w-4 h-4 mr-1" />{loading ? 'Guardando...' : 'Guardar borrador'}
        </Button>
        <Button onClick={() => handleSave(true)} disabled={loading || !content} className="bg-green-600 hover:bg-green-700 text-white">
          <FileText className="w-4 h-4 mr-1" />Guardar y firmar
        </Button>
        <Link href={`/patients/${patientId}/notes/${noteId}`}>
          <Button variant="outline">Cancelar</Button>
        </Link>
      </div>
    </div>
  )
}
