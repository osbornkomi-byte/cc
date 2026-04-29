import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Calendar, Clock, MapPin, BookOpen, Filter } from 'lucide-react';
import teacherService, { TeacherSchedule as TeacherScheduleType } from '../services/teacherService';
import { useCurrentUser } from '../hooks/useCurrentUser';

export default function TeacherSchedule() {
  const [schedule, setSchedule] = useState<TeacherScheduleType[]>([]);
  const [semesters, setSemesters] = useState<any[]>([]);
  const [selectedSemester, setSelectedSemester] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const { getCurrentUserId } = useCurrentUser();
  
  const currentUserId = getCurrentUserId();

  useEffect(() => {
    loadSchedule();
  }, []);

  const loadSchedule = async (semesterId?: string) => {
    if (!currentUserId) {
      setError('Utilisateur non connecté');
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      const semId = semesterId || selectedSemester;
      const [scheduleData, semestersData] = await Promise.all([
        teacherService.getSchedule(currentUserId, semId),
        teacherService.getSemesters()
      ]);
      setSchedule(scheduleData);
      setSemesters(semestersData);
      if (semestersData.length > 0 && !selectedSemester) {
        setSelectedSemester(semestersData[0].id.toString());
      }
    } catch (err) {
      setError('Erreur lors du chargement de l\'emploi du temps');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getCourseColor = (courseName: string) => {
    const colors = [
      'bg-blue-500',
      'bg-indigo-500', 
      'bg-purple-500',
      'bg-emerald-500',
      'bg-amber-500',
      'bg-rose-500'
    ];
    
    const hash = courseName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  };

  const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];




  const getTodaySchedule = () => {
    const today = days[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];
    return schedule.filter(item => item.day === today);
  };

  const getWeeklyStats = () => {
    return {
      totalHours: schedule.length * 2,
      totalCourses: schedule.length,
      uniqueCourses: [...new Set(schedule.map(item => item.courseName))].length,
      uniqueRooms: [...new Set(schedule.map(item => item.room))].length
    };
  };

  if (loading) {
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

  const stats = getWeeklyStats();

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Emploi du Temps</h1>
          <p className="text-slate-500">Votre planning hebdomadaire d'enseignement</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2">
            <Filter size={18} className="text-slate-400" />
            <select 
              value={selectedSemester}
              onChange={(e) => {
                setSelectedSemester(e.target.value);
                loadSchedule(e.target.value);
              }}
              className="bg-transparent border-none focus:ring-0 text-sm font-medium"
            >
              <option value="">Sélectionner un semestre</option>
              {semesters.map(semester => (
                <option key={semester.id} value={semester.id.toString()}>{semester.nom_semestre}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <Calendar size={20} className="text-[#002A22]" />
          </div>
          <p className="text-slate-500 text-sm font-medium">Cours/semaine</p>
          <h3 className="text-3xl font-bold text-slate-900 mt-1">{stats.totalCourses}</h3>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <Clock size={20} className="text-[#002A22]" />
          </div>
          <p className="text-slate-500 text-sm font-medium">Heures/semaine</p>
          <h3 className="text-3xl font-bold text-slate-900 mt-1">{stats.totalHours}</h3>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <BookOpen size={20} className="text-[#002A22]" />
          </div>
          <p className="text-slate-500 text-sm font-medium">Matières</p>
          <h3 className="text-3xl font-bold text-slate-900 mt-1">{stats.uniqueCourses}</h3>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <MapPin size={20} className="text-[#002A22]" />
          </div>
          <p className="text-slate-500 text-sm font-medium">Salles</p>
          <h3 className="text-3xl font-bold text-slate-900 mt-1">{stats.uniqueRooms}</h3>
        </div>
      </div>

      {/* Emploi du temps du jour */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h2 className="font-bold text-slate-900">Aujourd'hui</h2>
          <p className="text-sm text-slate-500">{new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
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
                  className="flex items-center gap-4 p-4 bg-slate-50 hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-3 h-12 bg-[#002A22]"></div>
                    <div className="flex-1">
                      <h3 className="font-bold text-slate-900">{course.courseName}</h3>
                      <div className="flex items-center gap-4 text-sm text-slate-500 mt-1">
                        <span className="flex items-center gap-1">
                          <Clock size={14} className="text-[#002A22]" />
                          {course.startTime} - {course.endTime}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin size={14} className="text-[#002A22]" />
                          {course.room}
                        </span>
                        <span className="text-xs px-2 py-1 text-[#002A22]">
                          {course.semester}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Calendar size={48} className="text-[#002A22] mx-auto mb-4" />
              <p className="text-slate-500">Aucun cours aujourd'hui</p>
            </div>
          )}
        </div>
      </div>

      {/* Tableau emploi du temps hebdomadaire */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h2 className="font-bold text-slate-900">Planning Hebdomadaire</h2>
        </div>
        
        <div className="overflow-x-auto">
          <div className="min-w-[800px]">
            {/* En-têtes des jours */}
            <div className="grid grid-cols-5 bg-slate-50 border-b border-slate-200">
              {days.map(day => (
                <div key={day} className="px-4 py-3 text-center text-xs font-bold text-slate-500 uppercase tracking-wider border-r border-slate-200 last:border-0">
                  {day}
                </div>
              ))}
            </div>

            {/* Lignes horaires */}
            <div className="grid grid-cols-5 min-h-[400px]">
              {days.map(day => {
                const dayCourses = schedule
                  .filter(item => item.day.trim().toLowerCase() === day.trim().toLowerCase())
                  .sort((a, b) => a.startTime.localeCompare(b.startTime));
                  
                return (
                  <div key={day} className="bg-white border-r border-slate-100 last:border-0 p-2 space-y-3">
                    {dayCourses.map(course => (
                      <motion.div
                        key={course.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-3 rounded-xl text-white bg-[#002A22] shadow-sm flex flex-col gap-2"
                      >
                        <div className="flex items-center gap-2 text-[10px] font-bold opacity-80">
                          <Clock size={10} />
                          {course.startTime} - {course.endTime}
                        </div>
                        <div className="font-bold text-sm leading-tight">{course.courseName}</div>
                        <div className="flex items-center gap-1 text-xs opacity-90">
                          <MapPin size={10} />
                          <span>{course.room}</span>
                        </div>
                        <div className="text-[10px] opacity-75 mt-1 border-t border-white/10 pt-1">
                          {course.semester}
                        </div>
                      </motion.div>
                    ))}
                    {dayCourses.length === 0 && (
                      <div className="h-full flex items-center justify-center">
                        <p className="text-[10px] text-slate-300 italic uppercase tracking-widest">Libre</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Liste des cours */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h2 className="font-bold text-slate-900">Liste des Cours</h2>
        </div>
        
        <div className="divide-y divide-slate-100">
          {schedule.map((course, index) => (
            <motion.div
              key={course.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className="p-4 hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-3 h-3 bg-[#002A22] rounded-full"></div>
                  <div>
                    <h4 className="font-bold text-slate-900">{course.courseName}</h4>
                    <div className="flex items-center gap-4 text-xs text-slate-500 mt-1">
                      <span className="flex items-center gap-1">
                        <Calendar size={12} className="text-[#002A22]" />
                        {course.day}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={12} className="text-[#002A22]" />
                        {course.startTime} - {course.endTime}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin size={12} className="text-[#002A22]" />
                        {course.room}
                      </span>
                      <span className="text-xs px-2 py-1 text-[#002A22]">
                        {course.semester}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
          
          {schedule.length === 0 && (
            <div className="text-center py-12">
              <Calendar size={48} className="text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500">Aucun cours programmé cette semaine</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
