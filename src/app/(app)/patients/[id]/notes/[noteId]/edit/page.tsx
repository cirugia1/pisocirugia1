'use client'
import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import dynamic from 'next/dynamic'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Save, FileText } from 'lucide-react'
import Link from 'next/link'
import PostopForm, { type PostopData, postopToHtml } from '@/components/notes/PostopForm'
import EvolForm, { type EvolData, EMPTY_EVOL, evolToHtml } from '@/components/notes/EvolForm'
import InterconsultaForm, { type InterconsultaData, EMPTY_INTERCONSULTA, interconsultaToHtml } from '@/components/notes/InterconsultaForm'

const RichTextEditor = dynamic(() => import('@/components/clinical-notes/RichTextEditor'), { ssr: false })

const NOTE_TYPES = [
  { value: 'evolucion', label: 'Evolución' },
  { value: 'ingreso', label: 'Nota de Ingreso' },
  { value: 'preoperatoria', label: 'Nota Preoperatoria' },
  { value: 'postoperatoria', label: 'Nota Postoperatoria' },
  { value: 'interconsulta', label: 'Interconsulta' },
  { value: 'egreso', label: 'Nota de Egreso' },
]

const EMPTY_POSTOP: PostopData = {
  surgery_date: new Date().toISOString().split('T')[0],
  surgery_duration: '',
  surgery_type: '',
  surgery_approach: '',
  procedure: '',
  findings: '',
  complications: '',
  assistants: [],
  anesthesia_type: '',
  blood_loss: '',
  icu_days: '',
  observations: '',
}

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
  const [postopData, setPostopData] = useState<PostopData>(EMPTY_POSTOP)
  const [evolData, setEvolData] = useState<EvolData>(EMPTY_EVOL)
  const [interconsultaData, setInterconsultaData] = useState<InterconsultaData>(EMPTY_INTERCONSULTA)
  const [profile, setProfile] = useState<any>(null)
  const [patient, setPatient] = useState<any>(null)

  useEffect(() => {
    const supabase = createClient()
    async function load() {
      const [{ data: note }, { data: pat }, { data: sr }] = await Promise.all([
        supabase.from('clinical_notes').select('*').eq('id', noteId).single(),
        supabase.from('patients').select('first_name, last_name, id_number, hcl, birth_date, bed, admission_date').eq('id', patientId).single(),
        supabase.from('surgical_records').select('*').eq('note_id', noteId).maybeSingle(),
      ])
      if (!note) { setNotFound(true); return }

      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: prof } = await supabase.from('profiles').select('full_name, prefix, alias').eq('id', user.id).single()
        setProfile(prof)
      }

      setType(note.type)
      setContent(note.content ?? '')
      setPatient(pat)
      if (note.vital_signs) {
        setVitalSigns((prev: any) => ({ ...prev, ...note.vital_signs }))
      }
      if (note.type === 'postoperatoria' && sr) {
        setPostopData({
          surgery_date: (sr as any).surgery_date ?? new Date().toISOString().split('T')[0],
          surgery_duration: (sr as any).surgery_duration ?? '',
          surgery_type: (sr as any).surgery_type ?? '',
          surgery_approach: (sr as any).surgery_approach ?? '',
          procedure: (sr as any).procedure ?? '',
          findings: (sr as any).findings ?? '',
          complications: (sr as any).complications ?? '',
          assistants: (sr as any).assistants ?? [],
          anesthesia_type: (sr as any).anesthesia_type ?? '',
          blood_loss: (sr as any).blood_loss ?? '',
          icu_days: (sr as any).icu_days ?? '',
          observations: (sr as any).observations ?? '',
        })
      }
      if (note.type === 'evolucion' && note.vital_signs?._evol) {
        setEvolData({ ...EMPTY_EVOL, ...note.vital_signs._evol })
      }
      if (note.type === 'interconsulta' && note.vital_signs?._ic) {
        setInterconsultaData({ ...EMPTY_INTERCONSULTA, ...note.vital_signs._ic })
      }
      setDataLoaded(true)
    }
    load()
  }, [noteId, patientId])

  async function handleSave(sign = false) {
    setLoading(true)
    const supabase = createClient()
    const vitals = Object.fromEntries(Object.entries(vitalSigns).filter(([, v]) => v !== ''))

    const authorName = profile
      ? `${profile.prefix ? profile.prefix + ' ' : ''}${profile.alias || profile.full_name}`
      : ''
    const patientInfo = patient ? {
      firstName: patient.first_name ?? '',
      lastName: patient.last_name ?? '',
      cedula: patient.id_number ?? '',
      hcl: patient.hcl ?? '',
      bed: patient.bed ?? '',
      admissionDate: patient.admission_date ?? '',
      age: patient.birth_date
        ? String(new Date().getFullYear() - new Date(patient.birth_date).getFullYear()) + ' años'
        : '',
    } : undefined

    if (type === 'postoperatoria') {
      const html = postopToHtml(postopData, authorName, patientInfo)
      const { error: cnErr } = await supabase.from('clinical_notes').update({
        type, content: html,
        vital_signs: null,
        signed: sign, updated_at: new Date().toISOString(),
      }).eq('id', noteId)
      if (cnErr) { console.error('Error updating clinical_notes:', cnErr); setLoading(false); return }

      const { error: srErr } = await supabase.from('surgical_records').update({
        surgery_date: postopData.surgery_date || null,
        surgery_duration: postopData.surgery_duration || null,
        surgery_type: postopData.surgery_type || null,
        surgery_approach: postopData.surgery_approach || null,
        procedure: postopData.procedure || null,
        findings: postopData.findings || null,
        complications: postopData.complications || null,
        assistants: postopData.assistants.length > 0 ? postopData.assistants : null,
        anesthesia_type: postopData.anesthesia_type || null,
        blood_loss: postopData.blood_loss || null,
        icu_days: postopData.icu_days || null,
        observations: postopData.observations || null,
      }).eq('note_id', noteId)
      if (srErr) console.error('Error updating surgical_records:', srErr)
    } else if (type === 'evolucion') {
      const html = evolToHtml(evolData, authorName, patientInfo)
      await supabase.from('clinical_notes').update({
        type, content: html,
        vital_signs: { _evol: evolData },
        signed: sign, updated_at: new Date().toISOString(),
      }).eq('id', noteId)
    } else if (type === 'interconsulta') {
      const html = interconsultaToHtml(interconsultaData, authorName, patientInfo)
      await supabase.from('clinical_notes').update({
        type, content: html,
        vital_signs: { _ic: interconsultaData },
        signed: sign, updated_at: new Date().toISOString(),
      }).eq('id', noteId)
    } else {
      await supabase.from('clinical_notes').update({
        type, content,
        vital_signs: Object.keys(vitals).length > 0 ? vitals : null,
        signed: sign, updated_at: new Date().toISOString(),
      }).eq('id', noteId)
    }

    setLoading(false)
    router.refresh()
    // Small delay so refresh invalidates the cache before navigation
    await new Promise(r => setTimeout(r, 80))
    router.push(`/patients/${patientId}/notes/${noteId}`)
  }

  if (notFound) return <div className="p-4 md:p-6 text-gray-500">Nota no encontrada.</div>
  if (!dataLoaded) return <div className="p-4 md:p-6 text-gray-400">Cargando nota...</div>

  const isPostop = type === 'postoperatoria'
  const isEvol = type === 'evolucion'
  const isInterconsulta = type === 'interconsulta'
  const canSave = isPostop
    ? !!postopData.procedure
    : isEvol
    ? !!evolData.diagnosis
    : isInterconsulta
    ? interconsultaData.items.some(it => it.servicio)
    : !!content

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

      {isPostop ? (
        <PostopForm data={postopData} onChange={setPostopData} />
      ) : isEvol ? (
        <EvolForm data={evolData} onChange={setEvolData} />
      ) : isInterconsulta ? (
        <InterconsultaForm data={interconsultaData} onChange={setInterconsultaData} />
      ) : (
        <>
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
        </>
      )}

      <div className="flex gap-3 pb-6">
        <Button onClick={() => handleSave(false)} disabled={loading || !canSave}>
          <Save className="w-4 h-4 mr-1" />{loading ? 'Guardando...' : 'Guardar borrador'}
        </Button>
        <Button onClick={() => handleSave(true)} disabled={loading || !canSave} className="bg-green-600 hover:bg-green-700 text-white">
          <FileText className="w-4 h-4 mr-1" />Guardar y firmar
        </Button>
        <Link href={`/patients/${patientId}/notes/${noteId}`}>
          <Button variant="outline">Cancelar</Button>
        </Link>
      </div>
    </div>
  )
}
