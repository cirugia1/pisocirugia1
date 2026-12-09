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

export function postopToHtml(data: PostopData, authorName: string, patientData?: {
  firstName?: string; lastName?: string; cedula?: string; hcl?: string;
  age?: string; bed?: string; admissionDate?: string; dischargeDate?: string;
  dxIngreso?: string; dxEgreso?: string;
}): string {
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

  const p = patientData ?? {}
  const surgTypeLabel = typeLabel[data.surgery_type] ?? data.surgery_type ?? ''
  const approachLabelStr = approachLabel[data.surgery_approach] ?? data.surgery_approach ?? ''
  const anesthLabelStr = anesthLabel[data.anesthesia_type] ?? data.anesthesia_type ?? ''

  // Build assistant rows
  const assistantRows = data.assistants.map((a, i) => `
    <tr><td style="padding:2px 4px;font-size:8.5pt;">${i + 1}°:</td><td style="padding:2px 4px;font-size:8.5pt;text-transform:uppercase;">${a}</td></tr>`).join('')

  const ingresoType = data.surgery_type === 'emergencia'
    ? '☑ Emergencia No traumática &nbsp; ☐ Electiva'
    : data.surgery_type === 'urgencia'
    ? '☑ Emergencia traumática &nbsp; ☐ Electiva'
    : '☐ Emergencia &nbsp; ☑ Electiva'

  return `<style>
  .postop-sheet {
    font-family: Arial, Helvetica, sans-serif;
    font-size: 9.5pt;
    color: #000;
    background: #fff;
    width: 100%;
    max-width: 190mm;
    margin: 0 auto;
    line-height: 1.3;
  }
  .postop-sheet .fl { font-weight: bold; font-size: 9pt; }
  .postop-sheet .fv { font-size: 9.5pt; text-transform: uppercase; }
  .postop-sheet .divider { border-top: 1.5px solid #000; margin: 5px 0 7px 0; }
  .postop-sheet table { width: 100%; border-collapse: collapse; }
  .postop-sheet .ptable td { padding: 3px 2px; vertical-align: bottom; }
  .postop-sheet .stable td { padding: 3px 2px; vertical-align: top; }
  .postop-sheet .grid-row { display: flex; align-items: flex-start; width: 100%; margin-top: 4px; }
  .postop-sheet .gcol { padding: 5px 7px; border: 1px solid #000; box-sizing: border-box; overflow-wrap: break-word; }
  .postop-sheet .gleft { flex: 0 0 72%; }
  .postop-sheet .gright { flex: 0 0 28%; border-left: none; }
  .postop-sheet .sub-h { font-size: 7.5pt; font-style: italic; color: #444; margin-bottom: 4px; }
  .postop-sheet .bold { font-weight: bold; }
  .postop-sheet .title { text-align: center; font-size: 11pt; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 6px; }
  .postop-sheet .hosp-title { font-size: 10pt; font-weight: bold; text-align: center; text-transform: uppercase; }
  .postop-sheet .hosp-sub { font-size: 8.5pt; text-align: center; color: #333; }
  @media print {
    .postop-sheet { max-width: 100%; margin: 0; }
  }
</style>
<div class="postop-sheet">

  <!-- ENCABEZADO INSTITUCIONAL -->
  <table style="margin-bottom:8px;">
    <tr>
      <td style="width:15%;text-align:center;vertical-align:middle;padding-right:8px;">
        <div style="width:50px;height:50px;border:2px solid #666;border-radius:50%;margin:0 auto;display:flex;align-items:center;justify-content:center;font-size:7pt;text-align:center;color:#666;">LOGO</div>
      </td>
      <td style="vertical-align:middle;">
        <div class="hosp-title">Hospital Dr. Domingo Luciani — IVSS</div>
        <div class="hosp-sub">Instituto Venezolano de los Seguros Sociales</div>
        <div class="hosp-sub">Servicio de Cirugía General — Cirugia 1 Piso</div>
      </td>
    </tr>
  </table>

  <div class="title">Nota Postoperatoria / Egreso Quirúrgico</div>
  <div class="divider"></div>

  <!-- DATOS DEL PACIENTE -->
  <table class="ptable" style="margin-bottom:4px;">
    <tr>
      <td style="width:45%;"><span class="fl">Nombre:</span> <span class="fv">${p.firstName ?? ''}</span></td>
      <td style="width:30%;"><span class="fl">Cédula:</span> <span class="fv">${p.cedula ?? ''}</span></td>
      <td style="width:25%;"><span class="fl">N° Historia:</span> <span class="fv">${p.hcl ?? ''}</span></td>
    </tr>
    <tr>
      <td><span class="fl">Apellido:</span> <span class="fv">${p.lastName ?? ''}</span></td>
      <td><span class="fl">Edad:</span> <span class="fv">${p.age ?? ''}</span></td>
      <td><span class="fl">Cama:</span> <span class="fv">${p.bed ?? ''}</span></td>
    </tr>
  </table>

  <table class="ptable" style="margin-bottom:6px;">
    <tr>
      <td style="width:38%;"><span class="fl">Fecha de Ingreso:</span> <span class="fv">${p.admissionDate ?? ''}</span></td>
      <td style="width:38%;"><span class="fl">Fecha de Egreso:</span> <span class="fv">${p.dischargeDate ?? ''}</span></td>
      <td style="width:24%;"><span class="fl">Días Hosp.:</span> <span class="fv">—</span></td>
    </tr>
  </table>

  <div style="margin-top:4px;"><span class="fl">Diagnóstico de Ingreso:</span> <span class="fv bold">${p.dxIngreso ?? ''}</span></div>
  <div style="margin-top:4px;margin-bottom:6px;"><span class="fl">Diagnóstico de Egreso:</span> <span class="fv bold">${p.dxEgreso ?? ''}</span></div>

  <div class="divider"></div>

  <!-- INGRESO Y TIPO CIRUGÍA -->
  <table class="stable" style="margin-bottom:6px;">
    <tr>
      <td style="width:38%;">
        <span class="fl">Ingreso por:</span><br>
        <div style="margin-top:3px;font-size:8.5pt;">${ingresoType}</div>
      </td>
      <td style="width:62%;">
        <table style="width:100%;border-collapse:collapse;">
          <tr>
            <td style="padding-bottom:5px;white-space:nowrap;width:1%;"><span class="fl">Tipo de Tratamiento:</span></td>
            <td style="white-space:nowrap;padding-left:6px;">
              ${surgTypeLabel ? `☑ Quirúrgico` : '☐ Médico &nbsp; ☐ Quirúrgico &nbsp; ☐ Ambos'}
            </td>
          </tr>
          <tr>
            <td style="white-space:nowrap;width:1%;"><span class="fl">Tipo de Cirugía:</span></td>
            <td style="padding-left:6px;">
              ${data.surgery_approach === 'laparoscopica' ? '☐ Menor &nbsp; ☑ Mayor &nbsp; ☑ Laparoscópica' :
                data.surgery_approach === 'convencional' ? '☐ Menor &nbsp; ☑ Mayor &nbsp; ☐ Laparoscópica' :
                '☐ Menor &nbsp; ☑ Mayor &nbsp; ☐ Laparoscópica'}
              ${approachLabelStr ? ` (${approachLabelStr})` : ''}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>

  <!-- DATOS DE LA CIRUGÍA: columna izquierda + columna derecha -->
  <div class="grid-row">
    <div class="gcol gleft">
      <div class="sub-h">Datos de la cirugía${surgTypeLabel ? ` — ${surgTypeLabel}` : ''}</div>

      <table style="margin-bottom:6px;">
        <tr>
          <td style="width:50%;border:none;padding:2px 0;"><span class="fl">Fecha:</span> <span class="fv">${data.surgery_date ?? ''}</span></td>
          <td style="width:50%;border:none;padding:2px 0;"><span class="fl">Tiempo Qx.:</span> <span class="fv">${data.surgery_duration ?? ''}</span></td>
        </tr>
        <tr>
          <td style="border:none;padding:2px 0;"><span class="fl">Anestesia:</span> <span class="fv">${anesthLabelStr}</span></td>
          <td style="border:none;padding:2px 0;"><span class="fl">Sangrado:</span> <span class="fv">${data.blood_loss ?? ''}</span></td>
        </tr>
      </table>

      <table style="width:100%;table-layout:fixed;border-collapse:collapse;margin-bottom:6px;">
        <tr>
          <td style="width:55%;border:none;padding:0 8px 0 0;vertical-align:top;">
            <span class="fl">Intervención</span><br>
            <div style="font-size:8.5pt;text-transform:uppercase;margin-top:2px;min-height:40px;">${(data.procedure ?? '').replace(/\n/g, '<br>')}</div>

            <div style="margin-top:6px;">
              <span class="fl">Cirujano:</span> <span class="fv bold">${authorName}</span>
              <div class="bold" style="font-size:8.5pt;margin-top:4px;">Equipo Quirúrgico</div>
              <table style="width:100%;border-collapse:collapse;padding-left:8px;">
                ${assistantRows || '<tr><td style="padding:2px 4px;font-size:8.5pt;color:#888;">—</td></tr>'}
              </table>
            </div>
          </td>
          <td style="width:45%;border:none;padding:0;vertical-align:top;">
            <span class="fl">Hallazgos</span><br>
            <div style="font-size:8pt;text-align:justify;text-transform:uppercase;margin-top:2px;min-height:60px;">${(data.findings ?? '').replace(/\n/g, '<br>')}</div>
          </td>
        </tr>
      </table>
    </div>

    <div class="gcol gright">
      <div class="bold" style="font-size:9pt;text-decoration:underline;margin-bottom:4px;">Terapia intensiva</div>
      <div style="font-size:8.5pt;margin-bottom:6px;">
        ${data.icu_days && data.icu_days !== '0' ? `☑ Sí &nbsp;&nbsp; Días: <span class="fv">${data.icu_days}</span>` : '☐ Sí &nbsp;&nbsp; ☑ No'}
      </div>

      <div class="bold" style="font-size:9pt;text-decoration:underline;margin-bottom:4px;">Complicaciones</div>
      <div style="font-size:8.5pt;">
        ${data.complications && data.complications.trim().toLowerCase() !== 'ninguna' && data.complications.trim() !== ''
          ? `☑ Sí<br><div style="margin-top:3px;text-transform:uppercase;">${data.complications.replace(/\n/g, '<br>')}</div>`
          : '☐ Sí &nbsp;&nbsp; ☑ No / Ninguna'}
      </div>

      <div style="margin-top:8px;">
        <span class="fl">Observaciones:</span><br>
        <div style="font-size:8pt;margin-top:2px;text-transform:uppercase;">${(data.observations ?? '').replace(/\n/g, '<br>')}</div>
      </div>
    </div>
  </div>

  <!-- TRATAMIENTO Y RECOMENDACIONES -->
  <div style="margin-top:8px;padding:5px 7px;border:1px solid #000;">
    <div class="bold" style="font-size:11pt;margin-bottom:4px;text-decoration:underline;">Tratamiento y Recomendaciones</div>
    <div style="font-size:8.5pt;text-transform:uppercase;min-height:40px;">${(data.observations ?? '').replace(/\n/g, '<br>')}</div>
  </div>

  <!-- FIRMA -->
  <div style="margin-top:16px;display:flex;justify-content:flex-end;">
    <div style="text-align:center;min-width:200px;">
      <div style="border-top:1px solid #000;padding-top:4px;">
        <div class="bold" style="font-size:9pt;">${authorName}</div>
        <div style="font-size:8pt;">Cirujano Tratante</div>
        <div style="font-size:8pt;">Servicio de Cirugía General</div>
        <div style="font-size:8pt;">H. Dr. Domingo Luciani — IVSS</div>
      </div>
    </div>
  </div>

</div>`
}
