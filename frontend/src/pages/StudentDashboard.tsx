import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  GraduationCap, 
  ClipboardList, 
  Calendar, 
  TrendingUp, 
  BookOpen, 
  Download, 
  CheckCircle2,
  Clock,
  MapPin,
  ArrowRight,
  Filter as FilterIcon,
  Award
} from 'lucide-react';
import { Link } from 'react-router-dom';
import studentService, { Grade, Schedule, Bulletin } from '../services/studentService';
import { useCurrentUser } from '../hooks/useCurrentUser';

export default function StudentDashboard() {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [schedule, setSchedule] = useState<Schedule[]>([]);
  const [bulletin, setBulletin] = useState<Bulletin | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentSemester, setCurrentSemester] = useState<string>('');
  const [semesters, setSemesters] = useState<any[]>([]);
  const { getCurrentUserId, getCurrentUserData } = useCurrentUser();
  const currentUser = getCurrentUserData();

  
  const currentUserId = getCurrentUserId();

  useEffect(() => {
    const init = async () => {
      try {
        const sems = await studentService.getSemesters();
        setSemesters(sems);
        if (sems.length > 0) {
          const firstSemId = sems[0].id.toString();
          setCurrentSemester(firstSemId);
          loadDashboardData(firstSemId);
        } else {
          loadDashboardData();
        }
      } catch (e) { 
        console.error(e); 
        loadDashboardData();
      }
    };
    init();
  }, []);

  const loadDashboardData = async (semesterId?: string) => {
    if (!currentUserId) {
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      const semId = semesterId || currentSemester;
      const data = await studentService.getDashboardData(currentUserId, semId);
      
      setGrades(data.grades);
      setSchedule(data.schedule);
      setBulletin(data.bulletin);
    } catch (error) {
      console.error('Erreur lors du chargement des données du dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTodaySchedule = () => {
    const days = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
    const today = days[new Date().getDay()];
    return schedule.filter(item => 
      item.day.trim().toLowerCase() === today.trim().toLowerCase()
    ).sort((a, b) => a.startTime.localeCompare(b.startTime));
  };

  const getTomorrowSchedule = () => {
    const days = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
    const tomorrow = days[(new Date().getDay() + 1) % 7];
    return schedule.filter(item => 
      item.day.trim().toLowerCase() === tomorrow.trim().toLowerCase()
    ).sort((a, b) => a.startTime.localeCompare(b.startTime));
  };

  const getLatestGrades = () => {
    return grades.slice(0, 4);
  };

  const getAverageColor = (average: number) => {
    if (average >= 16) return 'text-emerald-600';
    if (average >= 14) return 'text-blue-600';
    if (average >= 12) return 'text-indigo-600';
    if (average >= 10) return 'text-amber-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#002A22]"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mon Espace Étudiant</h1>
          <p className="text-slate-500">Bonjour {currentUser?.prenom || currentUser?.name || 'Étudiant'}, voici un résumé de votre progression.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm">
            <FilterIcon size={18} className="text-slate-400" />
            <select 
              value={currentSemester}
              onChange={(e) => {
                setCurrentSemester(e.target.value);
                loadDashboardData(e.target.value);
              }}
              className="bg-transparent border-none focus:ring-0 text-sm font-medium"
            >
              {semesters.map(sem => (
                <option key={sem.id} value={sem.id}>{sem.nom_semestre}</option>
              ))}
            </select>
          </div>
          <Link 
            to="/dashboard/etudiant/bulletin"
            className="flex items-center gap-4 px-4 py-2 bg-[#002A22] text-white rounded-xl text-sm font-bold hover:bg-[#003a30] transition-all"
          >
            <Download size={18} />
            <span className="hidden sm:inline">Bulletin</span>
          </Link>
        </div>
      </div>

      {/* Cartes d'aperçu */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#002A22] p-6 rounded-2xl text-white shadow-xl shadow-[#002A22]/20">
          <div className="flex justify-between items-start mb-4">
            <TrendingUp size={20} className="text-white" />
            <span className="text-xs font-bold text-white/80">
              {semesters.find(s => s.id.toString() === currentSemester)?.nom_semestre || `Semestre ${currentSemester}`}
            </span>
          </div>
          <p className="text-white/80 text-sm font-medium">Moyenne Générale</p>
          <h3 className="text-3xl font-bold mt-1">
            {bulletin?.generalAverage?.toFixed(2) || '0.00'} <span className="text-lg font-normal opacity-80">/ 20</span>
          </h3>
          <p className="text-xs mt-4 text-white/60">
            Classement: {bulletin?.rank || 0}/{bulletin?.totalStudents || 0}
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <BookOpen size={20} className="text-[#002A22]" />
          </div>
          <p className="text-slate-500 text-sm font-medium">Cours cette semaine</p>
          <h3 className="text-3xl font-bold text-slate-900 mt-1">{schedule.length}</h3>
          <p className="text-xs mt-4 text-emerald-500 font-bold flex items-center gap-1">
            <CheckCircle2 size={12} /> {schedule.length * 2} heures programmées
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <Award size={20} className="text-[#002A22]" />
          </div>
          <p className="text-slate-500 text-sm font-medium">Matières validées</p>
          <h3 className="text-3xl font-bold text-slate-900 mt-1">
            {grades.filter(g => g.average >= 10).length} <span className="text-lg font-normal text-slate-400">/ {grades.length}</span>
          </h3>
          <div className="mt-4 h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-[#002A22]" 
              style={{ width: `${(grades.filter(g => g.average >= 10).length / grades.length) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Dernières notes */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-bold text-slate-900">Dernières Notes</h2>
            <Link 
              to="/dashboard/etudiant/notes"
              className="text-[#002A22] hover:text-[#003a30] flex items-center gap-1 text-sm font-medium transition-colors"
            >
              Voir tout
              <ArrowRight size={16} className="text-[#002A22]" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">Matière</th>
                  <th className="px-6 py-4">CC</th>
                  <th className="px-6 py-4">Examen</th>
                  <th className="px-6 py-4">Moyenne</th>
                  <th className="px-6 py-4">Mention</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {getLatestGrades().map((grade) => (
                  <tr key={grade.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-bold text-slate-900">{grade.courseName}</td>
                    <td className="px-6 py-4 text-sm text-slate-900">{grade.cc}/20</td>
                    <td className="px-6 py-4 text-sm text-slate-900">{grade.exam}/20</td>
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
          </div>
        </div>

        {/* Emploi du temps quotidien */}
        <div className="bg-[#002A22] rounded-2xl text-white shadow-xl shadow-[#002A22]/20 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-bold text-white">Mon Planning</h2>
            <Link to="/dashboard/etudiant/emploi-du-temps">
              <Calendar size={18} className="text-white" />
            </Link>
          </div>
          
          <div className="space-y-8">
            {/* Aujourd'hui */}
            <div>
              <p className="text-xs font-bold text-white/50 uppercase tracking-wider mb-4">Aujourd'hui</p>
              <div className="space-y-4">
                {getTodaySchedule().map((slot) => (
                  <div key={slot.id} className="relative pl-6 border-l-2 border-emerald-400/50">
                    <div className="absolute -left-[5px] top-0 w-2 h-2 rounded-full bg-emerald-400"></div>
                    <h4 className="text-sm font-bold text-white">{slot.courseName}</h4>
                    <div className="flex items-center gap-2 text-xs text-white/80 mt-1">
                      <Clock size={12} /> {slot.startTime} - {slot.endTime}
                      <span className="mx-1">•</span>
                      <MapPin size={12} /> {slot.room}
                    </div>
                  </div>
                ))}
                {getTodaySchedule().length === 0 && (
                  <p className="text-xs text-white/40 italic">Aucun cours aujourd'hui</p>
                )}
              </div>
            </div>

            {/* Demain */}
            <div>
              <p className="text-xs font-bold text-white/50 uppercase tracking-wider mb-4">Demain</p>
              <div className="space-y-4">
                {getTomorrowSchedule().map((slot) => (
                  <div key={slot.id} className="relative pl-6 border-l-2 border-white/20">
                    <div className="absolute -left-[5px] top-0 w-2 h-2 rounded-full bg-white/40"></div>
                    <h4 className="text-sm font-bold text-white">{slot.courseName}</h4>
                    <div className="flex items-center gap-2 text-xs text-white/80 mt-1">
                      <Clock size={12} /> {slot.startTime} - {slot.endTime}
                    </div>
                  </div>
                ))}
                {getTomorrowSchedule().length === 0 && (
                  <p className="text-xs text-white/40 italic">Aucun cours demain</p>
                )}
              </div>
            </div>
          </div>

          <Link 
            to="/dashboard/etudiant/emploi-du-temps"
            className="w-full mt-8 py-3 bg-white/10 text-white text-xs font-bold rounded-xl hover:bg-white/20 transition-all flex items-center justify-center gap-2"
          >
            Voir tout l'emploi du temps
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {/* Actions rapides */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link 
          to="/dashboard/etudiant/notes"
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group"
        >
          <div className="flex items-center gap-4">
            <ClipboardList size={24} className="text-[#002A22]" />
            <div>
              <h3 className="font-bold text-slate-900">Mes Notes</h3>
              <p className="text-sm text-slate-500">Consultez toutes vos notes</p>
            </div>
          </div>
        </Link>

        <Link 
          to="/dashboard/etudiant/bulletin"
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group"
        >
          <div className="flex items-center gap-4">
            <GraduationCap size={24} className="text-[#002A22]" />
            <div>
              <h3 className="font-bold text-slate-900">Mon Bulletin</h3>
              <p className="text-sm text-slate-500">Téléchargez votre bulletin</p>
            </div>
          </div>
        </Link>

        <Link 
          to="/dashboard/etudiant/emploi-du-temps"
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group"
        >
          <div className="flex items-center gap-4">
            <Calendar size={24} className="text-[#002A22]" />
            <div>
              <h3 className="font-bold text-slate-900">Emploi du temps</h3>
              <p className="text-sm text-slate-500">Votre planning hebdomadaire</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}
