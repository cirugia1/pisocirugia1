'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

function Textarea({ rows, placeholder, value, onChange, className }: {
  rows?: number; placeholder?: string; value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void; className?: string
}) {
  return (
    <textarea
      rows={rows ?? 3}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className={`flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 resize-vertical ${className ?? ''}`}
    />
  )
}

export interface EvolData {
  date: string
  time: string
  diagnosis: string
  treatment: string
  subjective: string
  pa: string
  fc: string
  fr: string
  sat: string
  temp: string
  general: string
  skin: string
  head: string
  neck: string
  thorax: string
  abdomen: string
  extremities: string
  neuro: string
  plan: string
}

export const EMPTY_EVOL: EvolData = {
  date: new Date().toISOString().split('T')[0],
  time: new Date().toTimeString().slice(0, 5),
  diagnosis: '',
  treatment: '',
  subjective: '',
  pa: '', fc: '', fr: '', sat: '', temp: '',
  general: '',
  skin: '', head: '', neck: '', thorax: '', abdomen: '', extremities: '', neuro: '',
  plan: '',
}

interface Props {
  data: EvolData
  onChange: (d: EvolData) => void
}

export default function EvolForm({ data, onChange }: Props) {
  function set(field: keyof EvolData, value: string) {
    onChange({ ...data, [field]: value })
  }

  const normalValues: Record<string, string> = {
    general: 'Se evalúa paciente en estables condiciones generales, afebril, hidratado, eupneico.',
    skin: 'Turgor y elasticidad acorde a la edad, llenado capilar menor a 3 segundos.',
    head: 'Normocéfalo, sin tumoraciones ni reblandecimientos.',
    neck: 'Simétrico, móvil, no se palpan adenopatías.',
    thorax: 'Simétrico, normoexpansible, ruidos respiratorios presentes en ambos hemitórax, sin agregados, ruidos cardíacos rítmicos regulares, sin soplo, ni galope.',
    abdomen: 'Plano, ruidos hidroaéreos presentes, blando, depresible, no doloroso a la palpación superficial ni profunda, sin signos de irritación peritoneal.',
    extremities: 'Simétricas, móviles, sin edema.',
    neuro: 'Consciente, orientado en 3 planos.',
  }

  const examFields: { key: keyof EvolData; label: string }[] = [
    { key: 'skin', label: 'Piel' },
    { key: 'head', label: 'Cabeza' },
    { key: 'neck', label: 'Cuello' },
    { key: 'thorax', label: 'Tórax' },
    { key: 'abdomen', label: 'Abdomen' },
    { key: 'extremities', label: 'Extremidades' },
    { key: 'neuro', label: 'Neurológico' },
  ]

  return (
    <div className="space-y-4">
      {/* Fecha / Hora */}
      <Card>
        <CardContent className="pt-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">Fecha</Label>
              <Input type="date" value={data.date} onChange={e => set('date', e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Hora</Label>
              <Input type="time" value={data.time} onChange={e => set('time', e.target.value)} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Diagnóstico */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm uppercase tracking-wide text-blue-700">Diagnóstico</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea rows={3} placeholder="Diagnósticos..." value={data.diagnosis} onChange={e => set('diagnosis', e.target.value)} />
        </CardContent>
      </Card>

      {/* Tratamiento */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm uppercase tracking-wide text-blue-700">Tratamiento</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea rows={3} placeholder="ATB y otros tratamientos..." value={data.treatment} onChange={e => set('treatment', e.target.value)} />
        </CardContent>
      </Card>

      {/* Subjetivo */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm uppercase tracking-wide text-blue-700">Subjetivo</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Button
            type="button" size="sm" variant="outline" className="text-xs"
            onClick={() => set('subjective', 'Niega eventualidades.')}
          >Niega eventualidades</Button>
          <Textarea rows={2} placeholder="Subjetivo..." value={data.subjective} onChange={e => set('subjective', e.target.value)} />
        </CardContent>
      </Card>

      {/* Signos vitales */}
      <Card className="border-yellow-200 bg-yellow-50/40">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm uppercase tracking-wide text-red-700">Objetivo — Signos Vitales</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
            {[
              { key: 'pa', label: 'PA (mmHg)', placeholder: '120/80' },
              { key: 'fc', label: 'FC (lpm)', placeholder: '72' },
              { key: 'fr', label: 'FR (rpm)', placeholder: '16' },
              { key: 'sat', label: 'SAT O₂ (%)', placeholder: '98' },
              { key: 'temp', label: 'Temp (°C)', placeholder: '36.5' },
            ].map(f => (
              <div key={f.key} className="space-y-1">
                <Label className="text-xs">{f.label}</Label>
                <Input
                  placeholder={f.placeholder}
                  value={data[f.key as keyof EvolData]}
                  onChange={e => set(f.key as keyof EvolData, e.target.value)}
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Examen físico */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm uppercase tracking-wide text-red-700">Objetivo — Examen Físico</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <Label className="text-xs">Estado general</Label>
              <Button type="button" size="sm" variant="outline" className="text-xs h-6 px-2"
                onClick={() => set('general', normalValues.general)}>Normal</Button>
            </div>
            <Textarea rows={2} value={data.general} onChange={e => set('general', e.target.value)} placeholder="Estado general..." />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {examFields.map(f => (
              <div key={f.key} className={`space-y-1${f.key === 'abdomen' ? ' md:col-span-2' : ''}`}>
                <div className="flex items-center justify-between">
                  <Label className="text-xs border-l-2 border-blue-600 pl-2">{f.label}</Label>
                  <Button type="button" size="sm" variant="outline" className="text-xs h-6 px-2"
                    onClick={() => set(f.key, normalValues[f.key])}>Normal</Button>
                </div>
                <Textarea rows={2} value={data[f.key]} onChange={e => set(f.key, e.target.value)} />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Plan */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm uppercase tracking-wide text-blue-700">Plan</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea rows={3} placeholder="Plan..." value={data.plan} onChange={e => set('plan', e.target.value)} />
        </CardContent>
      </Card>
    </div>
  )
}

/* ── HTML generator ─────────────────────────────────────────── */

export interface EvolPatient {
  firstName?: string
  lastName?: string
  cedula?: string
  hcl?: string
  age?: string
  bed?: string
  admissionDate?: string
}

export function evolToHtml(data: EvolData, authorName: string, patient?: EvolPatient): string {
  const daysHosp = patient?.admissionDate
    ? (() => {
        const start = new Date(patient.admissionDate!)
        start.setHours(0, 0, 0, 0)
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        return Math.max(0, Math.floor((today.getTime() - start.getTime()) / 86400000))
      })()
    : ''

  const patName = patient ? `${patient.lastName ?? ''}, ${patient.firstName ?? ''}`.trim() : ''

  function row(label: string, value: string) {
    if (!value) return ''
    return `
      <tr>
        <td style="font-size:11px;font-weight:700;color:#555;text-transform:uppercase;padding:5px 8px;white-space:nowrap;width:140px;vertical-align:top;">${label}</td>
        <td style="font-size:13px;padding:5px 8px;white-space:pre-wrap;">${value}</td>
      </tr>`
  }

  function sectionTitle(text: string, color = '#1a4b8c') {
    return `<div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.6px;color:${color};border-bottom:2px solid ${color};padding-bottom:3px;margin:14px 0 6px;">${text}</div>`
  }

  function examRow(label: string, value: string) {
    if (!value) return ''
    return `
      <div style="margin-bottom:8px;">
        <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#555;border-left:3px solid #1a4b8c;padding-left:5px;margin-bottom:3px;">${label}</div>
        <div style="font-size:12px;white-space:pre-wrap;">${value}</div>
      </div>`
  }

  const vitals = [
    data.pa && `<div style="text-align:center;"><div style="font-size:10px;font-weight:700;color:#7a5c00;text-transform:uppercase;">PA</div><div style="font-size:14px;font-weight:700;">${data.pa}</div></div>`,
    data.fc && `<div style="text-align:center;"><div style="font-size:10px;font-weight:700;color:#7a5c00;text-transform:uppercase;">FC</div><div style="font-size:14px;font-weight:700;">${data.fc}</div></div>`,
    data.fr && `<div style="text-align:center;"><div style="font-size:10px;font-weight:700;color:#7a5c00;text-transform:uppercase;">FR</div><div style="font-size:14px;font-weight:700;">${data.fr}</div></div>`,
    data.sat && `<div style="text-align:center;"><div style="font-size:10px;font-weight:700;color:#7a5c00;text-transform:uppercase;">SAT O₂</div><div style="font-size:14px;font-weight:700;">${data.sat}%</div></div>`,
    data.temp && `<div style="text-align:center;"><div style="font-size:10px;font-weight:700;color:#7a5c00;text-transform:uppercase;">Temp</div><div style="font-size:14px;font-weight:700;">${data.temp}°C</div></div>`,
  ].filter(Boolean)

  const hasVitals = vitals.length > 0

  const hasExam = data.general || data.skin || data.head || data.neck || data.thorax || data.abdomen || data.extremities || data.neuro

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Evolución Médica</title>
<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
body{font-family:'Segoe UI',Arial,sans-serif;background:#f4f7fc;color:#1a1a1a;font-size:14px;}
.evol-sheet{max-width:860px;margin:0 auto;background:#fff;padding:0;}
/* header */
.inst-header{background:#1a4b8c;color:#fff;padding:10px 16px;display:flex;align-items:center;gap:14px;}
.inst-header .inst-text{flex:1;}
.inst-header .inst-text strong{display:block;font-size:14px;}
.inst-header .inst-text span{display:block;font-size:12px;opacity:.85;}
.doc-title{background:#1a4b8c;color:#fff;text-align:center;padding:7px;font-size:15px;font-weight:700;letter-spacing:1px;margin-bottom:0;}
/* id-row */
.id-row{display:grid;grid-template-columns:1fr 1fr 1fr 80px;gap:8px;background:#e8f0fb;border:1px solid #b0c0d8;border-radius:0;padding:10px 14px;margin-bottom:0;}
.id-cell label{display:block;font-size:10px;font-weight:700;color:#555;text-transform:uppercase;margin-bottom:2px;}
.id-cell .val{font-size:13px;font-weight:600;color:#1a1a1a;}
.name-row{background:#e8f0fb;border:1px solid #b0c0d8;border-top:none;padding:8px 14px;margin-bottom:0;}
.name-row label{display:block;font-size:10px;font-weight:700;color:#555;text-transform:uppercase;margin-bottom:2px;}
.name-row .val{font-size:16px;font-weight:700;color:#1a1a1a;}
.dias-row{display:flex;align-items:center;gap:10px;padding:6px 14px;background:#e8f0fb;border:1px solid #b0c0d8;border-top:none;margin-bottom:12px;}
.dias-row .label{font-size:11px;font-weight:700;color:#555;text-transform:uppercase;}
.dias-row .val{font-size:15px;font-weight:700;color:#1a4b8c;}
/* body */
.body-pad{padding:0 16px 16px;}
.section-title{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.6px;color:#1a4b8c;border-bottom:2px solid #1a4b8c;padding-bottom:3px;margin:14px 0 6px;}
.section-title.rojo{color:#c0392b;border-color:#c0392b;}
.text-block{font-size:13px;white-space:pre-wrap;padding:4px 0;}
/* vitals */
.vitals-row{display:flex;gap:16px;flex-wrap:wrap;background:#fff8e1;border:1px solid #f0c040;border-radius:5px;padding:10px 14px;margin-bottom:10px;justify-content:space-around;}
/* exam grid */
.exam-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px 20px;margin-bottom:14px;}
.exam-grid .full{grid-column:1/-1;}
.exam-item{}
.exam-item .label{font-size:11px;font-weight:700;text-transform:uppercase;color:#555;border-left:3px solid #1a4b8c;padding-left:5px;margin-bottom:2px;}
.exam-item .val{font-size:12px;white-space:pre-wrap;}
/* signature */
.sig-row{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:20px;border-top:1px solid #b0c0d8;padding-top:14px;}
.sig-cell{}
.sig-cell .label{font-size:10px;font-weight:700;color:#555;text-transform:uppercase;margin-bottom:16px;}
.sig-cell .line{border-top:1px solid #555;margin-top:28px;}
.sig-cell .author{font-size:11px;text-align:center;margin-top:3px;}
@media print{
  body{background:#fff;}
  .evol-sheet{max-width:100%;box-shadow:none;}
  .no-print{display:none!important;}
}
</style>
</head>
<body>
<div class="evol-sheet">

  <!-- Membrete -->
  <div class="inst-header">
    <div class="inst-text">
      <strong>Instituto Venezolano de los Seguros Sociales</strong>
      <span>Hospital General Nacional "Dr. Domingo Luciani"</span>
      <span>Servicio de Cirugía General</span>
    </div>
  </div>

  <!-- Título del documento -->
  <div class="doc-title">EVOLUCIÓN MÉDICA</div>

  <!-- Identificación -->
  <div class="id-row">
    <div class="id-cell"><label>Fecha</label><div class="val">${data.date || '—'}</div></div>
    <div class="id-cell"><label>Hora</label><div class="val">${data.time || '—'}</div></div>
    <div class="id-cell"><label>C.I.</label><div class="val">${patient?.cedula ? 'V-' + patient.cedula : '—'}</div></div>
    <div class="id-cell"><label>Edad</label><div class="val">${patient?.age || '—'}</div></div>
  </div>

  <div class="name-row">
    <label>Nombre del Paciente</label>
    <div class="val">${patName || '—'}</div>
  </div>

  ${daysHosp !== '' ? `<div class="dias-row"><span class="label">Días de Hospitalización:</span><span class="val">${daysHosp} día${daysHosp === 1 ? '' : 's'}</span></div>` : ''}

  <div class="body-pad">

    ${data.diagnosis ? `${sectionTitle('Diagnóstico')}<div class="text-block">${data.diagnosis}</div>` : ''}
    ${data.treatment ? `${sectionTitle('Tratamiento')}<div class="text-block">${data.treatment}</div>` : ''}
    ${data.subjective ? `${sectionTitle('Subjetivo')}<div class="text-block">${data.subjective}</div>` : ''}

    ${hasVitals ? `
    <div class="section-title rojo">Objetivo — Signos Vitales</div>
    <div class="vitals-row">
      ${vitals.join('')}
    </div>
    ` : ''}

    ${hasExam ? `
    <div class="section-title rojo">Objetivo — Examen Físico</div>
    ${data.general ? `<div style="margin-bottom:8px;"><div class="text-block" style="font-size:12px;">${data.general}</div></div>` : ''}
    <div class="exam-grid">
      ${data.skin ? `<div class="exam-item"><div class="label">Piel</div><div class="val">${data.skin}</div></div>` : ''}
      ${data.head ? `<div class="exam-item"><div class="label">Cabeza</div><div class="val">${data.head}</div></div>` : ''}
      ${data.neck ? `<div class="exam-item"><div class="label">Cuello</div><div class="val">${data.neck}</div></div>` : ''}
      ${data.thorax ? `<div class="exam-item"><div class="label">Tórax</div><div class="val">${data.thorax}</div></div>` : ''}
      ${data.abdomen ? `<div class="exam-item full"><div class="label">Abdomen</div><div class="val">${data.abdomen}</div></div>` : ''}
      ${data.extremities ? `<div class="exam-item"><div class="label">Extremidades</div><div class="val">${data.extremities}</div></div>` : ''}
      ${data.neuro ? `<div class="exam-item"><div class="label">Neurológico</div><div class="val">${data.neuro}</div></div>` : ''}
    </div>
    ` : ''}

    ${data.plan ? `${sectionTitle('Plan')}<div class="text-block">${data.plan}</div>` : ''}

    <!-- Firma -->
    <div class="sig-row">
      <div class="sig-cell">
        <div class="label">Médico</div>
        <div class="line"></div>
        <div class="author">${authorName}</div>
      </div>
      <div class="sig-cell">
        <div class="label">Firma y Sello</div>
        <div class="line"></div>
      </div>
    </div>

  </div>
</div>
</body>
</html>`
}
