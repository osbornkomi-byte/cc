import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ClipboardList, Filter, TrendingUp, TrendingDown, Award } from 'lucide-react';
import studentService, { Grade } from '../services/studentService';
import { useCurrentUser } from '../hooks/useCurrentUser';

export default function StudentGrades() {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [semesters, setSemesters] = useState<any[]>([]);
  const [selectedSemester, setSelectedSemester] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const { getCurrentUserId } = useCurrentUser();
  
  const currentUserId = getCurrentUserId();

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedSemester) {
      loadGrades(selectedSemester);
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
      
      const gradesData = await studentService.getGrades(currentUserId);
      setGrades(gradesData);
      
      if (sems.length > 0) {
        setSelectedSemester(sems[0].id.toString());
      }
    } catch (err) {
      setError('Erreur lors du chargement des données');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadGrades = async (semester: string) => {
    if (!currentUserId) {
      setError('Utilisateur non connecté');
      return;
    }
    
    try {
      setLoading(true);
      const semesterId = semester.replace('Semestre ', '');
      const gradesData = await studentService.getGrades(currentUserId, semesterId);
      setGrades(gradesData);
    } catch (err) {
      setError('Erreur lors du chargement des notes');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getMentionColor = (mention: string) => {
    switch (mention) {
      case 'Excellent': return 'text-emerald-600 bg-emerald-50';
      case 'Trés Bien': return 'text-blue-600 bg-blue-50';
      case 'Bien': return 'text-indigo-600 bg-indigo-50';
      case 'Passable': return 'text-amber-600 bg-amber-50';
      case 'Insuffisant': return 'text-red-600 bg-red-50';
      default: return 'text-slate-600 bg-slate-50';
    }
  };

  const getAverageColor = (average: number) => {
    if (average >= 16) return 'text-emerald-600';
    if (average >= 14) return 'text-blue-600';
    if (average >= 12) return 'text-indigo-600';
    if (average >= 10) return 'text-amber-600';
    return 'text-red-600';
  };

  const calculateGeneralAverage = () => {
    if (grades.length === 0) return "0.00";
    const sum = grades.reduce((acc, grade) => acc + Number(grade.average || 0), 0);
    return (sum / grades.length).toFixed(2);
  };

  if (loading && grades.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#002A22]"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-600">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mes Notes</h1>
          <p className="text-slate-500">Consultez vos notes par cours et par semestre</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2">
            <Filter size={18} className="text-slate-400" />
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
        </div>
      </div>

      {/* Carte de moyenne générale */}
      <div className="bg-[#002A22] p-6 rounded-2xl text-white shadow-xl shadow-[#002A22]/20">
        <div className="flex justify-between items-start mb-4">
          <Award size={20} className="text-white" />
          <span className="text-xs font-bold text-white/80">{selectedSemester}</span>
        </div>
        <p className="text-white/80 text-sm font-medium">Moyenne Générale</p>
        <h3 className="text-3xl font-bold mt-1">{calculateGeneralAverage()} <span className="text-lg font-normal opacity-80">/ 20</span></h3>
        <p className="text-xs mt-4 text-white/60">Basée sur {grades.length} cours</p>
      </div>

      {/* Tableau des notes */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-bold text-slate-900">Détail des notes</h2>
          <ClipboardList size={20} className="text-slate-400" />
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                <th className="px-6 py-4">Cours</th>
                <th className="px-6 py-4">Note CC</th>
                <th className="px-6 py-4">Note Examen</th>
                <th className="px-6 py-4">Moyenne</th>
                <th className="px-6 py-4">Mention</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {grades.map((grade) => (
                <tr key={grade.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-bold text-slate-900">{grade.courseName}</td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium text-slate-900">{grade.cc}/20</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium text-slate-900">{grade.exam}/20</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-bold text-[#002A22]">
                      {grade.average}/20
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-bold px-2 py-1 text-[#002A22]">
                      {grade.mention}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {grades.length === 0 && (
            <div className="text-center py-12">
              <ClipboardList size={48} className="text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500">Aucune note disponible pour ce semestre</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
