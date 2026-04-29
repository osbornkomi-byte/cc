import { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import { BookOpen, Users, Clock, GraduationCap, Filter } from 'lucide-react';
import teacherService, { Course } from '../services/teacherService';
import { useCurrentUser } from '../hooks/useCurrentUser';

export default function TeacherCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedSemester, setSelectedSemester] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const { getCurrentUserId } = useCurrentUser();
  
  const currentUserId = getCurrentUserId();

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    if (!currentUserId) {
      setError('Utilisateur non connecté');
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      const coursesData = await teacherService.getCourses(currentUserId);
      setCourses(coursesData);
    } catch (err) {
      setError('Erreur lors du chargement des cours');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredCourses = useMemo(() => {
    if (!selectedSemester) return courses;
    return courses.filter(course => course.semester === selectedSemester);
  }, [courses, selectedSemester]);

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

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mes Cours</h1>
          <p className="text-slate-500">Consultez les cours qui vous sont assignés</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2">
            <Filter size={18} className="text-slate-400" />
            <select 
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(e.target.value)}
              className="bg-transparent border-none focus:ring-0 text-sm font-medium"
            >
              <option value="">Tous les semestres</option>
              <option value="Semestre 1">Semestre 1</option>
              <option value="Semestre 2">Semestre 2</option>
            </select>
          </div>
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <BookOpen size={20} className="text-[#002A22]" />
          </div>
          <p className="text-slate-500 text-sm font-medium">Total des cours</p>
          <h3 className="text-3xl font-bold text-slate-900 mt-1">{filteredCourses.length}</h3>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <Users size={20} className="text-[#002A22]" />
          </div>
          <p className="text-slate-500 text-sm font-medium">Total étudiants</p>
          <h3 className="text-3xl font-bold text-slate-900 mt-1">
            {filteredCourses.reduce((acc, course) => acc + course.studentsCount, 0)}
          </h3>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <Clock size={20} className="text-[#002A22]" />
          </div>
          <p className="text-slate-500 text-sm font-medium">Volume horaire</p>
          <h3 className="text-3xl font-bold text-slate-900 mt-1">
            {filteredCourses.reduce((acc, course) => acc + course.hourlyVolume, 0)} <span className="text-lg font-normal text-slate-400">h</span>
          </h3>
        </div>
      </div>

      {/* Liste des cours */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h2 className="font-bold text-slate-900">Liste des cours</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                <th className="px-6 py-4">Nom du cours</th>
                <th className="px-6 py-4">Filière</th>
                <th className="px-6 py-4">Niveau</th>
                <th className="px-6 py-4">Semestre</th>
                <th className="px-6 py-4">Volume Horaire</th>
                <th className="px-6 py-4">Étudiants</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCourses.map((course, index) => (
                <motion.tr
                  key={course.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className="hover:bg-slate-50 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <BookOpen size={16} className="text-[#002A22]" />
                      <span className="text-sm font-bold text-slate-900">{course.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-900">{course.field}</td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium text-slate-900">{course.level}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-bold px-2 py-1 text-[#002A22]">
                      {course.semester}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Clock size={14} className="text-[#002A22]" />
                      <span className="text-sm font-medium text-slate-900">{course.hourlyVolume}h</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Users size={14} className="text-[#002A22]" />
                      <span className="text-sm font-medium text-slate-900">{course.studentsCount}</span>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredCourses.length === 0 && (
          <div className="text-center py-12">
            <BookOpen size={48} className="text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">Aucun cours assigné</p>
          </div>
        )}
      </div>
    </div>
  );
}
