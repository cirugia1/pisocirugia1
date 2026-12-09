import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { formatDateTime, calculateAge, noteTypeLabel } from '@/lib/utils'

export default async function PrintNotePage({
  params,
}: {
  params: Promise<{ id: string; noteId: string }>
}) {
  const { id, noteId } = await params
  const supabase = await createClient()

  const { data: note } = await supabase
    .from('clinical_notes')
    .select('*, author:profiles!clinical_notes_author_id_fkey(full_name, specialty, license_number, prefix, alias)')
    .eq('id', noteId)
    .single()

  if (!note) notFound()

  const { data: patient } = await supabase
    .from('patients')
    .select('*')
    .eq('id', id)
    .single()

  if (!patient) notFound()

  const authorName = note.author
    ? `${note.author.prefix ? note.author.prefix + ' ' : ''}${note.author.alias || note.author.full_name}`
    : ''

  return (
    <html lang="es">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Nota Clínica — {patient.last_name}, {patient.first_name}</title>
        <style>{`
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: Arial, sans-serif; font-size: 12px; color: #111; background: white; padding: 20px 30px; }
          .header { border-bottom: 2px solid #1e3a5f; padding-bottom: 10px; margin-bottom: 14px; display: flex; justify-content: space-between; align-items: flex-start; }
          .header-left h1 { font-size: 16px; font-weight: bold; color: #1e3a5f; }
          .header-left p { font-size: 11px; color: #555; }
          .header-right { text-align: right; font-size: 11px; color: #555; }
          .patient-bar { background: #f0f4f8; border-radius: 6px; padding: 10px 14px; margin-bottom: 14px; display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
          .patient-bar .field label { font-size: 10px; color: #666; text-transform: uppercase; }
          .patient-bar .field p { font-weight: bold; font-size: 12px; }
          .note-type { display: inline-block; background: #1e3a5f; color: white; padding: 3px 10px; border-radius: 4px; font-size: 11px; font-weight: bold; margin-bottom: 10px; }
          .vitals { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; }
          .vital { border: 1px solid #ddd; border-radius: 4px; padding: 4px 8px; font-size: 11px; }
          .vital span { font-weight: bold; }
          .content { line-height: 1.7; min-height: 200px; }
          .content p { margin-bottom: 6px; }
          .content ul, .content ol { padding-left: 18px; margin-bottom: 6px; }
          .content strong { font-weight: bold; }
          .content em { font-style: italic; }
          .signature { margin-top: 40px; border-top: 1px solid #ccc; padding-top: 12px; display: flex; justify-content: flex-end; }
          .signature-box { text-align: center; min-width: 200px; }
          .signature-line { border-top: 1px solid #333; margin-bottom: 4px; }
          .signature-name { font-size: 11px; font-weight: bold; }
          .signature-detail { font-size: 10px; color: #666; }
          .footer { margin-top: 20px; border-top: 1px solid #eee; padding-top: 8px; font-size: 10px; color: #aaa; text-align: center; }
          @media print {
            body { padding: 10mm 15mm; }
            @page { margin: 10mm; }
          }
        `}</style>
      </head>
      <body>
        <div className="header" style={{borderBottom:'2px solid #1e3a5f',paddingBottom:'10px',marginBottom:'14px',display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
          <div>
            <h1 style={{fontSize:'16px',fontWeight:'bold',color:'#1e3a5f'}}>Cirugia 1 Piso</h1>
            <p style={{fontSize:'11px',color:'#555'}}>H. Dr. Domingo Luciani · IVSS · Caracas, Venezuela</p>
          </div>
          <div style={{textAlign:'right',fontSize:'11px',color:'#555'}}>
            <p>{formatDateTime(note.created_at)}</p>
            {note.signed && <p style={{color:'#16a34a',fontWeight:'bold'}}>✓ Nota firmada</p>}
          </div>
        </div>

        {/* Patient bar */}
        <div style={{background:'#f0f4f8',borderRadius:'6px',padding:'10px 14px',marginBottom:'14px',display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'8px'}}>
          <div>
            <div style={{fontSize:'10px',color:'#666',textTransform:'uppercase'}}>Paciente</div>
            <div style={{fontWeight:'bold'}}>{patient.last_name}, {patient.first_name}</div>
          </div>
          <div>
            <div style={{fontSize:'10px',color:'#666',textTransform:'uppercase'}}>HCL</div>
            <div style={{fontWeight:'bold'}}>{patient.hcl}</div>
          </div>
          <div>
            <div style={{fontSize:'10px',color:'#666',textTransform:'uppercase'}}>Edad / Sexo</div>
            <div style={{fontWeight:'bold'}}>{calculateAge(patient.birth_date)} años · {patient.sex === 'M' ? 'M' : 'F'}</div>
          </div>
          <div>
            <div style={{fontSize:'10px',color:'#666',textTransform:'uppercase'}}>Cama</div>
            <div style={{fontWeight:'bold'}}>{patient.bed ?? 'N/A'}</div>
          </div>
          {patient.diagnosis && (
            <div style={{gridColumn:'1 / -1'}}>
              <div style={{fontSize:'10px',color:'#666',textTransform:'uppercase'}}>Diagnóstico</div>
              <div style={{fontWeight:'bold'}}>{patient.diagnosis}</div>
            </div>
          )}
        </div>

        {/* Note type */}
        <div style={{display:'inline-block',background:'#1e3a5f',color:'white',padding:'3px 10px',borderRadius:'4px',fontSize:'11px',fontWeight:'bold',marginBottom:'10px'}}>
          {noteTypeLabel(note.type)}
        </div>

        {/* Vital signs */}
        {note.vital_signs && Object.keys(note.vital_signs).length > 0 && (
          <div style={{display:'flex',gap:'8px',flexWrap:'wrap',marginBottom:'12px'}}>
            {note.vital_signs.pa && <div style={{border:'1px solid #ddd',borderRadius:'4px',padding:'4px 8px',fontSize:'11px'}}>PA: <strong>{note.vital_signs.pa}</strong></div>}
            {note.vital_signs.fc && <div style={{border:'1px solid #ddd',borderRadius:'4px',padding:'4px 8px',fontSize:'11px'}}>FC: <strong>{note.vital_signs.fc} lpm</strong></div>}
            {note.vital_signs.fr && <div style={{border:'1px solid #ddd',borderRadius:'4px',padding:'4px 8px',fontSize:'11px'}}>FR: <strong>{note.vital_signs.fr} rpm</strong></div>}
            {note.vital_signs.temp && <div style={{border:'1px solid #ddd',borderRadius:'4px',padding:'4px 8px',fontSize:'11px'}}>T°: <strong>{note.vital_signs.temp}°C</strong></div>}
            {note.vital_signs.spo2 && <div style={{border:'1px solid #ddd',borderRadius:'4px',padding:'4px 8px',fontSize:'11px'}}>SpO₂: <strong>{note.vital_signs.spo2}%</strong></div>}
            {note.vital_signs.peso && <div style={{border:'1px solid #ddd',borderRadius:'4px',padding:'4px 8px',fontSize:'11px'}}>Peso: <strong>{note.vital_signs.peso} kg</strong></div>}
            {note.vital_signs.talla && <div style={{border:'1px solid #ddd',borderRadius:'4px',padding:'4px 8px',fontSize:'11px'}}>Talla: <strong>{note.vital_signs.talla} cm</strong></div>}
          </div>
        )}

        {/* Content */}
        <div style={{lineHeight:'1.7',minHeight:'200px'}} dangerouslySetInnerHTML={{ __html: note.content }} />

        {/* Signature */}
        <div style={{marginTop:'50px',display:'flex',justifyContent:'flex-end'}}>
          <div style={{textAlign:'center',minWidth:'220px'}}>
            <div style={{borderTop:'1px solid #333',marginBottom:'6px',marginTop:'40px'}} />
            <div style={{fontWeight:'bold',fontSize:'12px'}}>{authorName}</div>
            {note.author?.specialty && <div style={{fontSize:'11px',color:'#555'}}>{note.author.specialty}</div>}
            {note.author?.license_number && <div style={{fontSize:'11px',color:'#555'}}>Lic: {note.author.license_number}</div>}
          </div>
        </div>

        <div style={{marginTop:'20px',borderTop:'1px solid #eee',paddingTop:'8px',fontSize:'10px',color:'#aaa',textAlign:'center'}}>
          Cirugia 1 Piso · H. Dr. Domingo Luciani · Documento generado el {new Date().toLocaleDateString('es-VE')}
        </div>

        <script dangerouslySetInnerHTML={{ __html: 'window.onload = () => window.print()' }} />
      </body>
    </html>
  )
}
