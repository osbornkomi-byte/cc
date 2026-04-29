import { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  FileText, 
  Download, 
  User, 
  Calendar, 
  DownloadCloud
} from 'lucide-react';
import { useReactToPrint } from 'react-to-print';
import studentService, { Bulletin } from '../services/studentService';
import { useCurrentUser } from '../hooks/useCurrentUser';

export default function StudentBulletin() {
  const [bulletin, setBulletin] = useState<Bulletin | null>(null);
  const [semesters, setSemesters] = useState<any[]>([]);
  const [selectedSemester, setSelectedSemester] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const { getCurrentUserId } = useCurrentUser();
  
  const contentRef = useRef<HTMLDivElement>(null);
  const handlePrint = useReactToPrint({
    contentRef,
    documentTitle: `Bulletin_${bulletin?.studentName.replace(' ', '_')}_${selectedSemester}`,
  });

  const currentUserId = getCurrentUserId();

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedSemester) {
      loadBulletin(selectedSemester);
    }
  }, [selectedSemester]);

  const loadData = async () => {
    if (!currentUserId) {
      setError('Utilisateur non connecté');
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      const sems = await studentService.getSemesters();
      setSemesters(sems);
      if (sems.length > 0) {
        setSelectedSemester(sems[0].id.toString());
      }
    } catch (err) {
      setError('Erreur lors du chargement des semestres');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadBulletin = async (semesterId: string) => {
    if (!currentUserId) return;
    try {
      setLoading(true);
      const data = await studentService.getBulletin(currentUserId, semesterId);
      setBulletin(data);
    } catch (err) {
      setError('Erreur lors du chargement du bulletin');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !bulletin) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#002A22]"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-[#fef2f2] border border-[#fecaca] rounded-xl p-4 text-[#ef4444]">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Styles d'impression CSS pour garantir un rendu parfait du bulletin */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; margin: 0; padding: 0; }
          .no-print { display: none !important; }
          #bulletin-pdf-export { 
            border: none !important; 
            box-shadow: none !important; 
            margin: 0 !important; 
            width: 100% !important;
            border-radius: 0 !important;
          }
          .page-break { page-break-after: always; }
          @page { margin: 20mm; size: A4; }
        }
      `}} />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold text-[#0f172a]">Mon Bulletin de Notes</h1>
          <p className="text-[#64748b]">Consultez et téléchargez vos résultats académiques</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-[#e2e8f0] rounded-lg px-3 py-2">
            <Calendar size={18} className="text-[#94a3b8]" />
            <select 
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(e.target.value)}
              className="bg-transparent border-none focus:ring-0 text-sm font-medium"
            >
              {semesters.map(semester => (
                <option key={semester.id} value={semester.id.toString()}>{semester.nom_semestre}</option>
              ))}
            </select>
          </div>

          <button 
            onClick={() => handlePrint()}
            disabled={!bulletin}
            className="flex items-center gap-2 px-4 py-2 bg-[#002A22] text-white rounded-xl text-sm font-bold hover:bg-[#003a30] transition-all disabled:opacity-50"
          >
            <DownloadCloud size={18} />
            PDF (Instant)
          </button>
        </div>
      </div>

      {bulletin && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {/* L'ID pour l'export PDF via react-to-print */}
          <div ref={contentRef} id="bulletin-pdf-export" style={{ backgroundColor: '#ffffff', borderRadius: '1rem', border: '1px solid #f1f5f9', overflow: 'hidden' }}>
            {/* Header Bulletin */}
            <div style={{ backgroundColor: '#002A22', padding: '1.5rem', color: '#ffffff', textAlign: 'center', position: 'relative', borderBottom: '8px solid #f8fafc' }}>
               {/* Logo personnalisé */}
               <div style={{ position: 'absolute', top: '1rem', left: '1.5rem', opacity: 0.8 }}>
                 <img src="/3.png" alt="Logo" style={{ height: '4rem', width: 'auto', objectFit: 'contain', filter: 'brightness(0) invert(1)' }} />
              </div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.25rem' }}>BULLETIN DE NOTES</h2>
              <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.875rem', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{bulletin.semester}</p>
            </div>

            <div style={{ padding: '2rem' }}>
              {/* Informations Étudiant */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '2rem', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#64748b' }}>
                    <User size={18} />
                    <span style={{ fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Informations Étudiant</span>
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#0f172a' }}>{bulletin.studentName}</h3>
                    <p style={{ color: '#64748b', fontSize: '0.875rem' }}>ID: {bulletin.studentId}</p>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                  <div style={{ backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '0.75rem' }}>
                    <p style={{ color: '#64748b', fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Moyenne Générale</p>
                    <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#002A22' }}>{bulletin.generalAverage.toFixed(2)}</p>
                  </div>
                  <div style={{ backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '0.75rem' }}>
                    <p style={{ color: '#64748b', fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Rang</p>
                    <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#0f172a' }}>{bulletin.rank}<span style={{ fontSize: '0.75rem', fontWeight: 'normal', color: '#94a3b8', marginLeft: '0.25rem' }}>/{bulletin.totalStudents}</span></p>
                  </div>
                </div>
              </div>

              {/* Tableau des notes */}
              <div style={{ marginBottom: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#64748b', marginBottom: '1rem' }}>
                  <FileText size={18} />
                  <span style={{ fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Résultats Académiques</span>
                </div>
                
                <div style={{ overflow: 'hidden', border: '1px solid #f1f5f9', borderRadius: '0.75rem' }}>
                  <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#f8fafc', color: '#64748b', fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase' }}>
                        <th style={{ padding: '1rem 1.5rem' }}>Matière</th>
                        <th style={{ padding: '1rem 1.5rem', textAlign: 'center' }}>CC (/20)</th>
                        <th style={{ padding: '1rem 1.5rem', textAlign: 'center' }}>Examen (/20)</th>
                        <th style={{ padding: '1rem 1.5rem', textAlign: 'center' }}>Moyenne</th>
                        <th style={{ padding: '1rem 1.5rem' }}>Mention</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bulletin.grades.map((grade, index) => (
                        <tr key={index} style={{ fontSize: '0.875rem', borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '1rem 1.5rem', fontWeight: 'bold', color: '#0f172a' }}>{grade.courseName}</td>
                          <td style={{ padding: '1rem 1.5rem', textAlign: 'center', color: '#64748b' }}>{grade.cc}</td>
                          <td style={{ padding: '1rem 1.5rem', textAlign: 'center', color: '#64748b' }}>{grade.exam}</td>
                          <td style={{ padding: '1rem 1.5rem', textAlign: 'center', fontWeight: 'bold', color: '#002A22' }}>{grade.average}</td>
                          <td style={{ padding: '1rem 1.5rem' }}>
                            <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#002A22', textTransform: 'uppercase' }}>
                              {grade.mention}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Pied de page bulletin */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '2rem', alignItems: 'flex-end' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '0.75rem' }}>
                    <p style={{ color: '#64748b', fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Observations</p>
                    <p style={{ fontSize: '0.875rem', color: '#334155', fontStyle: 'italic' }}>" {bulletin.appreciation} "</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.75rem', fontWeight: '500', color: '#94a3b8' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}><Calendar size={14} /> Fait le {bulletin.date}</span>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ display: 'inline-block', textAlign: 'center' }}>
                    <p style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '1.5rem' }}>Le Directeur des Études</p>
                    <div style={{ height: '4rem', width: '8rem', border: '1px dashed #e2e8f0', borderRadius: '0.25rem', margin: '0 auto' }}></div>
                    <p style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase', marginTop: '0.5rem' }}>Cachet et Signature</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
