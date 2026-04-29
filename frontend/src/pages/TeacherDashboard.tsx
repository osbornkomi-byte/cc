import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  BookOpen, 
  ClipboardList, 
  Users, 
  Calendar, 
  Clock, 
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import teacherService, { Course, Grade, TeacherSchedule } from '../services/teacherService';
import { useCurrentUser } from '../hooks/useCurrentUser';

export default function TeacherDashboard() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [todaySchedule, setTodaySchedule] = useState<TeacherSchedule[]>([]);
  const [recentGrades, setRecentGrades] = useState<Grade[]>([]);
  const [loading, setLoading] = useState(true);
  const { getCurrentUserId, getCurrentUserData } = useCurrentUser();
  const currentUser = getCurrentUserData();
  
  const currentUserId = getCurrentUserId();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    if (!currentUserId) {
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      const data = await teacherService.getDashboardData(currentUserId);
      
      setCourses(data.courses);
      const scheduleData = data.schedule;
      
      const days = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
      const today = days[new Date().getDay()];
      const todayScheduleData = scheduleData.filter(item => 
        item.day.trim().toLowerCase() === today.trim().toLowerCase()
      );
      setTodaySchedule(todayScheduleData);
      
      // Simuler des notes récentes (à remplacer par un appel API réel)
      setRecentGrades([
        { id: '1', studentId: '1', courseId: '1', cc: 15, exam: 17, average: 16.2, semester: '2' },
        { id: '2', studentId: '2', courseId: '1', cc: 14, exam: 16, average: 15.2, semester: '2' },
        { id: '3', studentId: '3', courseId: '2', cc: 16, exam: 18, average: 17.2, semester: '2' }
      ]);
    } catch (error) {
      console.error('Erreur lors du chargement des données du dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTodaySchedule = () => {
    return todaySchedule;
  };

  const getStats = () => {
    const totalStudents = courses.reduce((acc, course) => acc + course.studentsCount, 0);
    const totalHours = courses.reduce((acc, course) => acc + course.hourlyVolume, 0);
    const todayCourses = getTodaySchedule();
    
    return {
      totalCourses: courses.length,
      totalStudents,
      totalHours,
      todayCourses: todayCourses.length,
      todayHours: todayCourses.length * 2
    };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#002A22]"></div>
      </div>
    );
  }

  const stats = getStats();

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Espace Enseignant</h1>
          <p className="text-slate-500">Bienvenue {currentUser?.prenom && currentUser?.nom ? `${currentUser.prenom} ${currentUser.nom}` : (currentUser?.name || 'Enseignant')}. Voici un résumé de votre activité.</p>
        </div>
        <Link 
          to="/dashboard/enseignant/notes"
          className="flex items-center gap-2 px-4 py-2 bg-[#002A22] text-white rounded-xl text-sm font-bold hover:bg-[#003a30] transition-all"
        >
          <ClipboardList size={18} />
          Saisir des notes
        </Link>
      </div>

      {/* Cartes de présentation */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-[#002A22] p-6 rounded-2xl text-white shadow-xl shadow-[#002A22]/20">
          <div className="flex justify-between items-start mb-4">
            <BookOpen size={20} className="text-white" />
            <span className="text-xs font-bold text-white/80">Total</span>
          </div>
          <p className="text-white/80 text-sm font-medium">Mes Cours</p>
          <h3 className="text-3xl font-bold mt-1">{stats.totalCourses}</h3>
          <p className="text-xs mt-4 text-white/60">{stats.totalStudents} étudiants au total</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <Clock size={20} className="text-[#002A22]" />
          </div>
          <p className="text-slate-500 text-sm font-medium">Heures/semaine</p>
          <h3 className="text-3xl font-bold text-slate-900 mt-1">{stats.totalHours}</h3>
          <p className="text-xs mt-4 text-emerald-500 font-bold flex items-center gap-1">
            <CheckCircle2 size={12} /> {stats.todayHours}h aujourd'hui
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <Users size={20} className="text-[#002A22]" />
          </div>
          <p className="text-slate-500 text-sm font-medium">Étudiants</p>
          <h3 className="text-3xl font-bold text-slate-900 mt-1">{stats.totalStudents}</h3>
          <p className="text-xs mt-4 text-slate-500">Répartis en {stats.totalCourses} classes</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <Calendar size={20} className="text-[#002A22]" />
          </div>
          <p className="text-slate-500 text-sm font-medium">Cours aujourd'hui</p>
          <h3 className="text-3xl font-bold text-slate-900 mt-1">{stats.todayCourses}</h3>
          <p className="text-xs mt-4 text-slate-500">{new Date().toLocaleDateString('fr-FR', { weekday: 'long' })}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Emploi du temps du jour */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-bold text-slate-900">Emploi du temps du jour</h2>
            <Link 
              to="/dashboard/enseignant/emploi-du-temps"
              className="text-[#002A22] hover:text-[#003a30] transition-colors"
            >
              <Calendar size={18} className="text-[#002A22]" />
            </Link>
          </div>
          <div className="p-6">
            {getTodaySchedule().length > 0 ? (
              <div className="space-y-4">
                {getTodaySchedule().map((course, index) => (
                  <motion.div
                    key={course.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                    className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors"
                  >
                    <div className="w-3 h-12 rounded-full bg-[#002A22]"></div>
                    <div className="flex-1">
                      <h3 className="font-bold text-slate-900">{course.courseName}</h3>
                      <div className="flex items-center gap-4 text-sm text-slate-500 mt-1">
                        <span className="flex items-center gap-1">
                          <Clock size={14} className="text-[#002A22]" />
                          {course.startTime} - {course.endTime}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar size={14} className="text-[#002A22]" />
                          {course.room}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 size={32} className="text-[#002A22]" />
                </div>
                <p className="text-sm font-medium text-slate-900">Aucun cours aujourd'hui</p>
                <p className="text-xs text-slate-500 mt-1">Profitez de votre journée libre !</p>
              </div>
            )}
          </div>
        </div>

        {/* Notes Récentes */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-bold text-slate-900">Dernières notes saisies</h2>
            <Link 
              to="/dashboard/enseignant/notes"
              className="text-[#002A22] hover:text-[#003a30] flex items-center gap-1 text-sm font-medium transition-colors"
            >
              Voir tout
              <ArrowRight size={16} className="text-[#002A22]" />
            </Link>
          </div>
          <div className="p-6 space-y-4">
            {recentGrades.map((grade, index) => (
              <motion.div
                key={grade.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="flex items-center justify-between p-3 bg-slate-50 rounded-xl"
              >
                <div>
                  <p className="text-sm font-bold text-slate-900">Étudiant {grade.studentId}</p>
                  <p className="text-xs text-slate-500">Cours {grade.courseId} • Moyenne: {grade.average}/20</p>
                </div>
                <div className="text-sm font-bold text-[#002A22]">
                  CC: {grade.cc} | Exam: {grade.exam}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Actions Rapides */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Link 
          to="/dashboard/enseignant/cours"
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group"
        >
          <div className="flex items-center gap-4">
            <BookOpen size={24} className="text-[#002A22]" />
            <div>
              <h3 className="font-bold text-slate-900">Mes Cours</h3>
              <p className="text-sm text-slate-500">Gérer mes cours</p>
            </div>
          </div>
        </Link>

        <Link 
          to="/dashboard/enseignant/notes"
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group"
        >
          <div className="flex items-center gap-4">
            <ClipboardList size={24} className="text-[#002A22]" />
            <div>
              <h3 className="font-bold text-slate-900">Notes</h3>
              <p className="text-sm text-slate-500">Saisir les notes</p>
            </div>
          </div>
        </Link>

        <Link 
          to="/dashboard/enseignant/absences"
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group"
        >
          <div className="flex items-center gap-4">
            <Users size={24} className="text-[#002A22]" />
            <div>
              <h3 className="font-bold text-slate-900">Absences</h3>
              <p className="text-sm text-slate-500">Faire l'appel</p>
            </div>
          </div>
        </Link>

        <Link 
          to="/dashboard/enseignant/emploi-du-temps"
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group"
        >
          <div className="flex items-center gap-4">
            <Calendar size={24} className="text-[#002A22]" />
            <div>
              <h3 className="font-bold text-slate-900">Emploi du temps</h3>
              <p className="text-sm text-slate-500">Voir mon planning</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}
