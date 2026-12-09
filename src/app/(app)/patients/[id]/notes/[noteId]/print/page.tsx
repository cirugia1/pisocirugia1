'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { formatDateTime, calculateAge, noteTypeLabel } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Printer } from 'lucide-react'
import Link from 'next/link'

export default function PrintNotePage() {
  const params = useParams()
  const patientId = params.id as string
  const noteId = params.noteId as string

  const [note, setNote] = useState<any>(null)
  const [patient, setPatient] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    Promise.all([
      supabase
        .from('clinical_notes')
        .select('*, author:profiles!clinical_notes_author_id_fkey(full_name, specialty, license_number, prefix, alias)')
        .eq('id', noteId)
        .single(),
      supabase.from('patients').select('*').eq('id', patientId).single(),
    ]).then(([{ data: n }, { data: p }]) => {
      setNote(n)
      setPatient(p)
      setLoading(false)
    })
  }, [noteId, patientId])

  if (loading) return (
    <div className="flex items-center justify-center h-64 text-gray-400">Cargando nota...</div>
  )
  if (!note || !patient) return (
    <div className="flex items-center justify-center h-64 text-gray-400">Nota no encontrada.</div>
  )

  const authorName = note.author
    ? `${note.author.prefix ? note.author.prefix + ' ' : ''}${note.author.alias || note.author.full_name}`
    : ''

  return (
    <>
      {/* Print-only styles */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .print-page { padding: 10mm 15mm !important; max-width: 100% !important; }
          @page { margin: 10mm; }
        }
        @media screen {
          .print-page { max-width: 760px; margin: 0 auto; padding: 24px 24px 48px; }
        }
      `}</style>

      {/* Top controls — hidden when printing */}
      <div className="no-print flex items-center gap-3 px-4 md:px-6 py-3 border-b bg-white sticky top-0 z-10 shadow-sm">
        <Link href={`/patients/${patientId}/notes/${noteId}`}>
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4 mr-1" />Volver
          </Button>
        </Link>
        <div className="flex-1" />
        <Button onClick={() => window.print()} size="sm">
          <Printer className="w-4 h-4 mr-1" />Imprimir
        </Button>
      </div>

      {/* Printable content */}
      <div className="print-page">
        {/* Structured notes render their own self-contained form layout */}
        {(note.type === 'postoperatoria' || note.type === 'evolucion' || note.type === 'interconsulta') ? (
          <div dangerouslySetInnerHTML={{ __html: note.content }} />
        ) : (
          <>
            {/* Header */}
            <div style={{ borderBottom: '2px solid #1e3a5f', paddingBottom: '10px', marginBottom: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h1 style={{ fontSize: '16px', fontWeight: 'bold', color: '#1e3a5f' }}>Cirugia 1 Piso</h1>
                <p style={{ fontSize: '11px', color: '#555' }}>H. Dr. Domingo Luciani · IVSS · Caracas, Venezuela</p>
              </div>
              <div style={{ textAlign: 'right', fontSize: '11px', color: '#555' }}>
                <p>{formatDateTime(note.created_at)}</p>
                {note.signed && <p style={{ color: '#16a34a', fontWeight: 'bold' }}>✓ Nota firmada</p>}
              </div>
            </div>

            {/* Patient bar */}
            <div style={{ background: '#f0f4f8', borderRadius: '6px', padding: '10px 14px', marginBottom: '14px', display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '8px' }}>
              <div>
                <div style={{ fontSize: '10px', color: '#666', textTransform: 'uppercase' }}>Paciente</div>
                <div style={{ fontWeight: 'bold', fontSize: '12px' }}>{patient.last_name}, {patient.first_name}</div>
              </div>
              <div>
                <div style={{ fontSize: '10px', color: '#666', textTransform: 'uppercase' }}>HCL</div>
                <div style={{ fontWeight: 'bold', fontSize: '12px' }}>{patient.hcl}</div>
              </div>
              <div>
                <div style={{ fontSize: '10px', color: '#666', textTransform: 'uppercase' }}>Edad / Sexo</div>
                <div style={{ fontWeight: 'bold', fontSize: '12px' }}>{calculateAge(patient.birth_date)} años · {patient.sex === 'M' ? 'M' : 'F'}</div>
              </div>
              <div>
                <div style={{ fontSize: '10px', color: '#666', textTransform: 'uppercase' }}>Cama</div>
                <div style={{ fontWeight: 'bold', fontSize: '12px' }}>{patient.bed ?? 'N/A'}</div>
              </div>
              {patient.diagnosis && (
                <div style={{ gridColumn: '1 / -1' }}>
                  <div style={{ fontSize: '10px', color: '#666', textTransform: 'uppercase' }}>Diagnóstico</div>
                  <div style={{ fontWeight: 'bold', fontSize: '12px' }}>{patient.diagnosis}</div>
                </div>
              )}
            </div>

            {/* Note type badge */}
            <div style={{ display: 'inline-block', background: '#1e3a5f', color: 'white', padding: '3px 10px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', marginBottom: '10px' }}>
              {noteTypeLabel(note.type)}
            </div>

            {/* Vital signs */}
            {note.vital_signs && Object.keys(note.vital_signs).length > 0 && !note.vital_signs._evol && !note.vital_signs._ic && (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
                {note.vital_signs.pa && <div style={{ border: '1px solid #ddd', borderRadius: '4px', padding: '4px 8px', fontSize: '11px' }}>PA: <strong>{note.vital_signs.pa}</strong></div>}
                {note.vital_signs.fc && <div style={{ border: '1px solid #ddd', borderRadius: '4px', padding: '4px 8px', fontSize: '11px' }}>FC: <strong>{note.vital_signs.fc} lpm</strong></div>}
                {note.vital_signs.fr && <div style={{ border: '1px solid #ddd', borderRadius: '4px', padding: '4px 8px', fontSize: '11px' }}>FR: <strong>{note.vital_signs.fr} rpm</strong></div>}
                {note.vital_signs.temp && <div style={{ border: '1px solid #ddd', borderRadius: '4px', padding: '4px 8px', fontSize: '11px' }}>T°: <strong>{note.vital_signs.temp}°C</strong></div>}
                {note.vital_signs.spo2 && <div style={{ border: '1px solid #ddd', borderRadius: '4px', padding: '4px 8px', fontSize: '11px' }}>SpO₂: <strong>{note.vital_signs.spo2}%</strong></div>}
                {note.vital_signs.peso && <div style={{ border: '1px solid #ddd', borderRadius: '4px', padding: '4px 8px', fontSize: '11px' }}>Peso: <strong>{note.vital_signs.peso} kg</strong></div>}
                {note.vital_signs.talla && <div style={{ border: '1px solid #ddd', borderRadius: '4px', padding: '4px 8px', fontSize: '11px' }}>Talla: <strong>{note.vital_signs.talla} cm</strong></div>}
              </div>
            )}

            {/* Content */}
            <div
              className="prose prose-sm max-w-none"
              style={{ lineHeight: '1.7', minHeight: '200px', fontSize: '12px' }}
              dangerouslySetInnerHTML={{ __html: note.content }}
            />

            {/* Signature */}
            <div style={{ marginTop: '50px', display: 'flex', justifyContent: 'flex-end' }}>
              <div style={{ textAlign: 'center', minWidth: '220px' }}>
                <div style={{ borderTop: '1px solid #333', marginBottom: '6px', marginTop: '40px' }} />
                <div style={{ fontWeight: 'bold', fontSize: '12px' }}>{authorName}</div>
                {note.author?.specialty && <div style={{ fontSize: '11px', color: '#555' }}>{note.author.specialty}</div>}
                {note.author?.license_number && <div style={{ fontSize: '11px', color: '#555' }}>Lic: {note.author.license_number}</div>}
              </div>
            </div>

            {/* Footer */}
            <div style={{ marginTop: '20px', borderTop: '1px solid #eee', paddingTop: '8px', fontSize: '10px', color: '#aaa', textAlign: 'center' }}>
              Cirugia 1 Piso · H. Dr. Domingo Luciani · Documento generado el {new Date().toLocaleDateString('es-VE')}
            </div>
          </>
        )}
      </div>
    </>
  )
}
