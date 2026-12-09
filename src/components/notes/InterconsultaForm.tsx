'use client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

function Textarea({ rows, placeholder, value, onChange }: {
  rows?: number; placeholder?: string; value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
}) {
  return (
    <textarea
      rows={rows ?? 3}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 resize-vertical"
    />
  )
}
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Plus, Trash2 } from 'lucide-react'

const SERVICIOS = [
  'Neurocirugía', 'Traumatología y Ortopedia', 'Urología', 'Cardiología',
  'Cirugía Vascular', 'Cirugía Plástica', 'Ginecología', 'Anestesiología',
  'Oftalmología', 'Otorrinolaringología', 'Cirugía Bucomaxilofacial',
  'Radiodiagnóstico', 'Endocrinología', 'Nefrología', 'Medicina Interna',
  'Oncología', 'Hematología', 'Infectología', 'Nutrición',
]

export interface InterconsultaItem {
  titulo: 'Interconsulta' | 'Derivación'
  servicio: string
  motivo: string
}

export interface InterconsultaData {
  date: string
  time: string
  location: string
  currentDisease: string
  items: InterconsultaItem[]
}

export const EMPTY_INTERCONSULTA: InterconsultaData = {
  date: new Date().toISOString().split('T')[0],
  time: new Date().toTimeString().slice(0, 5),
  location: '',
  currentDisease: '',
  items: [{ titulo: 'Interconsulta', servicio: '', motivo: '' }],
}

interface Props {
  data: InterconsultaData
  onChange: (d: InterconsultaData) => void
}

export default function InterconsultaForm({ data, onChange }: Props) {
  function set<K extends keyof InterconsultaData>(field: K, value: InterconsultaData[K]) {
    onChange({ ...data, [field]: value })
  }

  function setItem(index: number, field: keyof InterconsultaItem, value: string) {
    const items = data.items.map((it, i) =>
      i === index ? { ...it, [field]: value } : it
    )
    set('items', items)
  }

  function addItem() {
    set('items', [...data.items, { titulo: 'Interconsulta', servicio: '', motivo: '' }])
  }

  function removeItem(index: number) {
    if (data.items.length <= 1) return
    set('items', data.items.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-4">
      {/* Fecha / Hora / Ubicación */}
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
            <div className="space-y-1 md:col-span-2">
              <Label className="text-xs">Ubicación del Paciente</Label>
              <Input placeholder="Servicio, piso, cama..." value={data.location} onChange={e => set('location', e.target.value)} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Enfermedad actual */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm uppercase tracking-wide text-blue-700">Enfermedad Actual / Motivo</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea rows={4} placeholder="Descripción de la enfermedad actual y motivo de interconsulta..." value={data.currentDisease} onChange={e => set('currentDisease', e.target.value)} />
        </CardContent>
      </Card>

      {/* Interconsultas */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wide text-red-700">Interconsultas a Solicitar</h3>
          <Button type="button" size="sm" variant="outline" onClick={addItem}>
            <Plus className="w-3.5 h-3.5 mr-1" />Agregar
          </Button>
        </div>

        {data.items.map((item, i) => (
          <Card key={i} className="border-blue-100 bg-blue-50/30">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xs uppercase text-blue-700">Interconsulta {i + 1}</CardTitle>
                {data.items.length > 1 && (
                  <Button type="button" size="sm" variant="ghost" className="h-6 w-6 p-0 text-red-500"
                    onClick={() => removeItem(i)}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">Tipo de Documento</Label>
                  <Select value={item.titulo} onValueChange={v => setItem(i, 'titulo', v as any)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Interconsulta">Interconsulta</SelectItem>
                      <SelectItem value="Derivación">Derivación</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Servicio a Interconsultar</Label>
                  <div className="flex gap-2">
                    <Select onValueChange={v => setItem(i, 'servicio', v)}>
                      <SelectTrigger className="w-auto flex-shrink-0">
                        <SelectValue placeholder="— Seleccionar —" />
                      </SelectTrigger>
                      <SelectContent>
                        {SERVICIOS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <Input placeholder="o escribir..." value={item.servicio} onChange={e => setItem(i, 'servicio', e.target.value)} />
                  </div>
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Motivo de la Derivación</Label>
                <Textarea rows={4} placeholder="Motivo de la derivación..." value={item.motivo} onChange={e => setItem(i, 'motivo', e.target.value)} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

/* ── HTML generator ─────────────────────────────────────────── */

export interface InterconsultaPatient {
  firstName?: string
  lastName?: string
  cedula?: string
  hcl?: string
  age?: string
  bed?: string
}

export function interconsultaToHtml(data: InterconsultaData, authorName: string, patient?: InterconsultaPatient): string {
  const patName = patient ? `${patient.lastName ?? ''}, ${patient.firstName ?? ''}`.trim() : ''

  function sectionTitle(text: string, color = '#1a4b8c') {
    return `<div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.6px;color:${color};border-bottom:2px solid ${color};padding-bottom:3px;margin:14px 0 8px;">${text}</div>`
  }

  const itemsHtml = data.items.map((item, i) => {
    if (!item.servicio && !item.motivo) return ''
    return `
    <div style="background:#e8f0fb;border:1px solid #b0c0d8;border-radius:6px;padding:12px 14px;margin-bottom:14px;">
      <div style="font-size:11px;font-weight:700;color:#1a4b8c;text-transform:uppercase;margin-bottom:8px;">${item.titulo} ${i + 1}</div>
      <div style="margin-bottom:6px;">
        <div style="font-size:10px;font-weight:700;color:#555;text-transform:uppercase;margin-bottom:2px;">Servicio a Interconsultar</div>
        <div style="font-size:14px;font-weight:700;color:#1a1a1a;">${item.servicio || '—'}</div>
      </div>
      <div>
        <div style="font-size:10px;font-weight:700;color:#555;text-transform:uppercase;margin-bottom:2px;">Motivo de la Derivación</div>
        <div style="font-size:13px;white-space:pre-wrap;">${item.motivo || '—'}</div>
      </div>
      <!-- Firma -->
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:20px;border-top:1px solid #b0c0d8;padding-top:12px;">
        <div>
          <div style="font-size:10px;font-weight:700;color:#555;text-transform:uppercase;margin-bottom:28px;">Médico Solicitante</div>
          <div style="border-top:1px solid #555;"></div>
          <div style="font-size:11px;text-align:center;margin-top:3px;">${authorName}</div>
        </div>
        <div>
          <div style="font-size:10px;font-weight:700;color:#555;text-transform:uppercase;margin-bottom:28px;">Firma y Sello</div>
          <div style="border-top:1px solid #555;"></div>
        </div>
      </div>
    </div>`
  }).join('')

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Interconsulta</title>
<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
body{font-family:'Segoe UI',Arial,sans-serif;background:#f4f7fc;color:#1a1a1a;font-size:14px;}
.ic-sheet{max-width:860px;margin:0 auto;background:#fff;}
.inst-header{background:#1a4b8c;color:#fff;padding:10px 16px;display:flex;align-items:center;gap:14px;}
.inst-header .inst-text strong{display:block;font-size:14px;}
.inst-header .inst-text span{display:block;font-size:12px;opacity:.85;}
.doc-title{background:#1a4b8c;color:#fff;text-align:center;padding:7px;font-size:15px;font-weight:700;letter-spacing:1px;}
.id-row{display:grid;grid-template-columns:1fr 1fr 1fr 80px 1fr;gap:8px;background:#e8f0fb;border:1px solid #b0c0d8;padding:10px 14px;margin-bottom:0;}
.id-cell label{display:block;font-size:10px;font-weight:700;color:#555;text-transform:uppercase;margin-bottom:2px;}
.id-cell .val{font-size:13px;font-weight:600;}
.name-row{background:#e8f0fb;border:1px solid #b0c0d8;border-top:none;padding:8px 14px;margin-bottom:12px;}
.name-row label{display:block;font-size:10px;font-weight:700;color:#555;text-transform:uppercase;margin-bottom:2px;}
.name-row .val{font-size:16px;font-weight:700;}
.body-pad{padding:0 16px 20px;}
@media print{body{background:#fff;}.ic-sheet{box-shadow:none;}}
</style>
</head>
<body>
<div class="ic-sheet">

  <div class="inst-header">
    <div class="inst-text">
      <strong>Instituto Venezolano de los Seguros Sociales</strong>
      <span>Hospital General Nacional "Dr. Domingo Luciani"</span>
      <span>Servicio de Cirugía General</span>
    </div>
  </div>

  <div class="doc-title">INTERCONSULTA</div>

  <div class="id-row">
    <div class="id-cell"><label>Fecha</label><div class="val">${data.date || '—'}</div></div>
    <div class="id-cell"><label>Hora</label><div class="val">${data.time || '—'}</div></div>
    <div class="id-cell"><label>C.I.</label><div class="val">${patient?.cedula ? 'V-' + patient.cedula : '—'}</div></div>
    <div class="id-cell"><label>Edad</label><div class="val">${patient?.age || '—'}</div></div>
    <div class="id-cell"><label>Ubicación</label><div class="val">${data.location || (patient?.bed ? 'Cama ' + patient.bed : '—')}</div></div>
  </div>

  <div class="name-row">
    <label>Nombre del Paciente</label>
    <div class="val">${patName || '—'}</div>
  </div>

  <div class="body-pad">
    ${data.currentDisease ? `
    ${sectionTitle('Enfermedad Actual / Motivo de Consulta')}
    <div style="font-size:13px;white-space:pre-wrap;margin-bottom:14px;">${data.currentDisease}</div>
    ` : ''}

    ${sectionTitle('Interconsultas a Solicitar', '#c0392b')}
    ${itemsHtml}
  </div>
</div>
</body>
</html>`
}
