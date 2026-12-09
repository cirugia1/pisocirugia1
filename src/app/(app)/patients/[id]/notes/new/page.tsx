'use client'
import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import dynamic from 'next/dynamic'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Save, FileText, Zap } from 'lucide-react'
import Link from 'next/link'
import type { Template } from '@/types'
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

export default function NewNotePage() {
  const params = useParams()
  const patientId = params.id as string
  const router = useRouter()

  const [type, setType] = useState('evolucion')
  const [content, setContent] = useState('')
  const [vitalSigns, setVitalSigns] = useState({ pa: '', fc: '', fr: '', temp: '', spo2: '', peso: '', talla: '' })
  const [templates, setTemplates] = useState<Template[]>([])
  const [loading, setLoading] = useState(false)
  const [postopData, setPostopData] = useState<PostopData>(EMPTY_POSTOP)
  const [evolData, setEvolData] = useState<EvolData>(EMPTY_EVOL)
  const [interconsultaData, setInterconsultaData] = useState<InterconsultaData>(EMPTY_INTERCONSULTA)
  const [profile, setProfile] = useState<any>(null)
  const [patient, setPatient] = useState<any>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase.from('templates').select('*').eq('type', 'nota_clinica')
      .then(({ data }) => setTemplates((data as Template[]) ?? []))

    // Load patient + latest prescription in parallel to pre-fill evolución
    Promise.all([
      supabase.from('patients')
        .select('first_name, last_name, id_number, hcl, birth_date, bed, admission_date, diagnosis')
        .eq('id', patientId).single(),
      supabase.from('prescriptions')
        .select('items, created_at')
        .eq('patient_id', patientId)
        .order('created_at', { ascending: false })
        .limit(1).maybeSingle(),
    ]).then(([{ data: pat }, { data: rx }]) => {
      setPatient(pat)
      if (pat || rx) {
        const treatmentText = rx
          ? (rx.items as any[]).map((it: any) =>
              `${it.commercial_name} ${it.dose} ${it.route} ${it.frequency}${it.duration ? ' x ' + it.duration : ''}`
            ).join('\n')
          : ''
        setEvolData(prev => ({
          ...prev,
          diagnosis: pat?.diagnosis ?? '',
          treatment: treatmentText,
        }))
      }
    })

    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        supabase.from('profiles').select('full_name, prefix, alias').eq('id', user.id).single()
          .then(({ data }) => setProfile(data))
      }
    })
  }, [patientId])

  async function handleSave(sign = false) {
    setLoading(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const vitals = Object.fromEntries(Object.entries(vitalSigns).filter(([, v]) => v !== ''))

    // For postop: generate HTML from structured form
    const authorName = profile ? `${profile.prefix ? profile.prefix + ' ' : ''}${profile.alias || profile.full_name}` : ''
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
    const finalContent = type === 'postoperatoria'
      ? postopToHtml(postopData, authorName, patientInfo)
      : type === 'evolucion'
      ? evolToHtml(evolData, authorName, patientInfo)
      : type === 'interconsulta'
      ? interconsultaToHtml(interconsultaData, authorName, patientInfo)
      : content

    const noteVitalSigns = type === 'evolucion'
      ? { _evol: evolData }
      : type === 'interconsulta'
      ? { _ic: interconsultaData }
      : Object.keys(vitals).length > 0
      ? vitals
      : null

    const { data: note } = await supabase.from('clinical_notes').insert({
      patient_id: patientId,
      type,
      content: finalContent,
      vital_signs: noteVitalSigns,
      author_id: user!.id,
      signed: sign,
    }).select().single()

    // Save surgical record if postop
    if (note && type === 'postoperatoria') {
      await supabase.from('surgical_records').insert({
        note_id: note.id,
        patient_id: patientId,
        surgeon_id: user!.id,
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
      })
    }

    setLoading(false)
    if (note) router.push(`/patients/${patientId}/notes/${note.id}`)
  }

  const isPostop = type === 'postoperatoria'
  const isEvol = type === 'evolucion'
  const isInterconsulta = type === 'interconsulta'
  const isStructured = isPostop || isEvol || isInterconsulta
  const canSave = isPostop
    ? !!postopData.procedure
    : isEvol
    ? !!evolData.diagnosis
    : isInterconsulta
    ? evolData.diagnosis !== '' || interconsultaData.items.some(it => it.servicio)
    : !!content

  return (
    <div className="p-4 md:p-6 max-w-4xl space-y-5">
      <div className="flex items-center gap-3">
        <Link href={`/patients/${patientId}/notes`}>
          <Button variant="ghost" size="icon"><ArrowLeft className="w-4 h-4" /></Button>
        </Link>
        <h1 className="text-xl font-bold text-gray-900">Nueva Nota Clínica</h1>
      </div>

      {/* Type selector */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
        {NOTE_TYPES.map(t => (
          <button key={t.value} onClick={() => setType(t.value)}
            className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors ${
              type === t.value
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Structured forms */}
      {isPostop ? (
        <PostopForm data={postopData} onChange={setPostopData} />
      ) : isEvol ? (
        <EvolForm data={evolData} onChange={setEvolData} />
      ) : isInterconsulta ? (
        <InterconsultaForm data={interconsultaData} onChange={setInterconsultaData} />
      ) : (
        <>
          {/* Templates */}
          {templates.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Zap className="w-4 h-4 text-yellow-500" />Plantillas rápidas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2 flex-wrap">
                  {templates.map(tmpl => (
                    <button key={tmpl.id} onClick={() => setContent(tmpl.content)}
                      className="text-xs px-3 py-1.5 rounded-full border border-gray-200 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 transition-colors">
                      {tmpl.name}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Vital signs */}
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Signos vitales (opcional)</CardTitle></CardHeader>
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

          {/* Rich text editor */}
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Contenido de la nota *</Label>
            <RichTextEditor content={content} onChange={setContent}
              placeholder="Escribe la nota clínica..." className="min-h-[300px]" />
          </div>
        </>
      )}

      {/* Actions */}
      <div className="flex gap-3 flex-wrap pb-6">
        <Button onClick={() => handleSave(false)} disabled={loading || !canSave}>
          <Save className="w-4 h-4 mr-1" />{loading ? 'Guardando...' : 'Guardar borrador'}
        </Button>
        <Button className="bg-green-600 hover:bg-green-700 text-white"
          onClick={() => handleSave(true)} disabled={loading || !canSave}>
          <FileText className="w-4 h-4 mr-1" />Guardar y firmar
        </Button>
        <Link href={`/patients/${patientId}/notes`}>
          <Button variant="outline">Cancelar</Button>
        </Link>
      </div>
    </div>
  )
}
