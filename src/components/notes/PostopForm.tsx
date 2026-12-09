'use client'
import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Plus, X } from 'lucide-react'

function Textarea({ value, onChange, placeholder, rows = 3 }: any) {
  return (
    <textarea
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      rows={rows}
      className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
    />
  )
}

export interface PostopData {
  surgery_date: string
  surgery_duration: string
  surgery_type: string        // 'electiva' | 'urgencia' | 'emergencia'
  surgery_approach: string    // 'convencional' | 'laparoscopica' | 'robotica' | 'otra'
  procedure: string
  findings: string
  complications: string
  assistants: string[]
  anesthesia_type: string     // 'general' | 'regional' | 'local' | 'combinada'
  blood_loss: string
  icu_days: string
  observations: string
}

interface Props {
  data: PostopData
  onChange: (data: PostopData) => void
  patientDiagnosis?: string
}

export default function PostopForm({ data, onChange, patientDiagnosis }: Props) {
  const [newAssistant, setNewAssistant] = useState('')

  function set(field: keyof PostopData, value: any) {
    onChange({ ...data, [field]: value })
  }

  function addAssistant() {
    if (!newAssistant.trim()) return
    set('assistants', [...data.assistants, newAssistant.trim()])
    setNewAssistant('')
  }

  function removeAssistant(i: number) {
    set('assistants', data.assistants.filter((_, idx) => idx !== i))
  }

  return (
    <div className="space-y-4">
      {/* Datos de la cirugía */}
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm">Datos de la Cirugía</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs">Fecha de Cirugía *</Label>
            <Input type="date" value={data.surgery_date} onChange={e => set('surgery_date', e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Tiempo Quirúrgico</Label>
            <Input placeholder="Ej: 2h 30min" value={data.surgery_duration} onChange={e => set('surgery_duration', e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Tipo de Cirugía</Label>
            <Select value={data.surgery_type} onValueChange={v => set('surgery_type', v)}>
              <SelectTrigger><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
              <SelectContent>
                <SelectItem value="electiva">Electiva</SelectItem>
                <SelectItem value="urgencia">Urgencia</SelectItem>
                <SelectItem value="emergencia">Emergencia</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Abordaje</Label>
            <Select value={data.surgery_approach} onValueChange={v => set('surgery_approach', v)}>
              <SelectTrigger><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
              <SelectContent>
                <SelectItem value="convencional">Convencional / Abierta</SelectItem>
                <SelectItem value="laparoscopica">Laparoscópica</SelectItem>
                <SelectItem value="robotica">Robótica</SelectItem>
                <SelectItem value="endoscopica">Endoscópica</SelectItem>
                <SelectItem value="otra">Otra</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Tipo de Anestesia</Label>
            <Select value={data.anesthesia_type} onValueChange={v => set('anesthesia_type', v)}>
              <SelectTrigger><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
              <SelectContent>
                <SelectItem value="general">General</SelectItem>
                <SelectItem value="regional">Regional</SelectItem>
                <SelectItem value="local">Local</SelectItem>
                <SelectItem value="combinada">Combinada</SelectItem>
                <SelectItem value="sedacion">Sedación</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Sangrado estimado</Label>
            <Input placeholder="Ej: 200 cc" value={data.blood_loss} onChange={e => set('blood_loss', e.target.value)} />
          </div>
        </CardContent>
      </Card>

      {/* Intervención y hallazgos */}
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm">Intervención y Hallazgos</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-xs">Intervención / Procedimiento *</Label>
            <Textarea
              value={data.procedure}
              onChange={(e: any) => set('procedure', e.target.value)}
              placeholder="Describir la intervención realizada..."
              rows={4}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Hallazgos Operatorios</Label>
            <Textarea
              value={data.findings}
              onChange={(e: any) => set('findings', e.target.value)}
              placeholder="Describir hallazgos operatorios..."
              rows={3}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Complicaciones</Label>
            <Textarea
              value={data.complications}
              onChange={(e: any) => set('complications', e.target.value)}
              placeholder="Ninguna / describir complicaciones..."
              rows={2}
            />
          </div>
        </CardContent>
      </Card>

      {/* Equipo quirúrgico */}
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm">Equipo Quirúrgico</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <p className="text-xs text-gray-500">El cirujano principal es el autor de la nota. Agrega aquí los asistentes.</p>
          <div className="flex gap-2">
            <Input
              placeholder="Nombre del asistente / ayudante..."
              value={newAssistant}
              onChange={e => setNewAssistant(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addAssistant())}
            />
            <Button type="button" variant="outline" onClick={addAssistant} size="icon">
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          {data.assistants.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {data.assistants.map((a, i) => (
                <span key={i} className="flex items-center gap-1 bg-blue-50 text-blue-800 text-xs px-2 py-1 rounded-full border border-blue-100">
                  {a}
                  <button type="button" onClick={() => removeAssistant(i)}>
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Postoperatorio */}
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm">Postoperatorio</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs">Días en Terapia Intensiva (UCI)</Label>
            <Input placeholder="0" value={data.icu_days} onChange={e => set('icu_days', e.target.value)} />
          </div>
          <div className="md:col-span-2 space-y-1.5">
            <Label className="text-xs">Observaciones / Tratamiento</Label>
            <Textarea
              value={data.observations}
              onChange={(e: any) => set('observations', e.target.value)}
              placeholder="Indicaciones postoperatorias, tratamiento, recomendaciones..."
              rows={3}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export function postopToHtml(data: PostopData, authorName: string): string {
  const typeLabel: Record<string, string> = {
    electiva: 'Electiva', urgencia: 'Urgencia', emergencia: 'Emergencia'
  }
  const approachLabel: Record<string, string> = {
    convencional: 'Convencional / Abierta', laparoscopica: 'Laparoscópica',
    robotica: 'Robótica', endoscopica: 'Endoscópica', otra: 'Otra'
  }
  const anesthLabel: Record<string, string> = {
    general: 'General', regional: 'Regional', local: 'Local',
    combinada: 'Combinada', sedacion: 'Sedación'
  }

  const row = (label: string, value: string) =>
    value ? `<p><strong>${label}:</strong> ${value}</p>` : ''

  return `
<p><strong>NOTA POSTOPERATORIA</strong></p>
${row('Fecha de cirugía', data.surgery_date)}
${row('Tiempo quirúrgico', data.surgery_duration)}
${row('Tipo de cirugía', typeLabel[data.surgery_type] ?? data.surgery_type)}
${row('Abordaje', approachLabel[data.surgery_approach] ?? data.surgery_approach)}
${row('Anestesia', anesthLabel[data.anesthesia_type] ?? data.anesthesia_type)}
${row('Sangrado estimado', data.blood_loss)}
${data.procedure ? `<p><strong>Intervención / Procedimiento:</strong><br>${data.procedure}</p>` : ''}
${data.findings ? `<p><strong>Hallazgos operatorios:</strong><br>${data.findings}</p>` : ''}
${data.complications ? `<p><strong>Complicaciones:</strong><br>${data.complications}</p>` : ''}
${row('Días en UCI', data.icu_days)}
${data.assistants.length > 0 ? `<p><strong>Equipo quirúrgico:</strong> ${[authorName, ...data.assistants].join(', ')}</p>` : `<p><strong>Cirujano:</strong> ${authorName}</p>`}
${data.observations ? `<p><strong>Observaciones / Tratamiento:</strong><br>${data.observations}</p>` : ''}
  `.trim()
}
