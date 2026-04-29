import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  Calendar, 
  BookOpen, 
  Save, 
  CheckCircle2,
  AlertCircle,
  UserX
} from 'lucide-react';
import teacherService, { Course, Student, Absence } from '../services/teacherService';
import { useCurrentUser } from '../hooks/useCurrentUser';

interface StudentPresence {
  studentId: string;
  present: boolean;
}

export default function TeacherAbsences() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [presence, setPresence] = useState<StudentPresence[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');
  const { getCurrentUserId } = useCurrentUser();
  
  const currentUserId = getCurrentUserId();

  useEffect(() => {
    loadCourses();
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      loadStudents();
    }
  }, [selectedCourse]);

  useEffect(() => {
    if (selectedCourse && students.length > 0) {
      loadExistingAbsences();
    }
  }, [selectedCourse, selectedDate, students]);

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
      if (coursesData.length > 0) {
        setSelectedCourse(coursesData[0].id);
      }
    } catch (err) {
      setError('Erreur lors du chargement des cours');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadStudents = async () => {
    if (!selectedCourse) return;
    
    try {
      setLoading(true);
      const studentsData = await teacherService.getStudentsByCourse(selectedCourse);
      setStudents(studentsData);
      
      // Initialiser tous les étudiants comme présents
      setPresence(studentsData.map(student => ({
        studentId: student.id,
        present: true
      })));
    } catch (err) {
      setError('Erreur lors du chargement des étudiants');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadExistingAbsences = async () => {
    if (!selectedCourse) return;

    try {
      const absences = await teacherService.getAbsencesByCourse(selectedCourse, selectedDate);
      
      // Mettre à jour l'état de présence en fonction des absences existantes
      setPresence(prev => 
        prev.map(p => {
          const absence = absences.find(a => a.studentId === p.studentId);
          return {
            ...p,
            present: !absence
          };
        })
      );
    } catch (err) {
      console.error('Erreur lors du chargement des absences existantes:', err);
    }
  };

  const handlePresenceChange = (studentId: string, present: boolean) => {
    setPresence(prev => 
      prev.map(p => 
        p.studentId === studentId ? { ...p, present } : p
      )
    );
  };

  const handleSave = async () => {
    if (!selectedCourse) return;

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      await teacherService.saveAbsences(selectedCourse, presence, selectedDate);
      
      const absentCount = presence.filter(p => !p.present).length;
      setSuccess(`${absentCount} absence(s) enregistrée(s) avec succès`);
      
      // Effacer le message de succès après 3 secondes
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Erreur lors de l\'enregistrement des absences');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const getStudentName = (studentId: string) => {
    const student = students.find(s => s.id === studentId);
    return student?.name || '';
  };

  const getStudentId = (studentId: string) => {
    const student = students.find(s => s.id === studentId);
    return student?.studentId || '';
  };

  const presentCount = presence.filter(p => p.present).length;
  const absentCount = presence.filter(p => !p.present).length;

  if (loading && courses.length === 0) {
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
          <h1 className="text-2xl font-bold text-slate-900">Gestion des Absences</h1>
          <p className="text-slate-500">Marquez les absences pour vos cours</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2">
            <BookOpen size={18} className="text-slate-400" />
            <select 
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="bg-transparent border-none focus:ring-0 text-sm font-medium"
            >
              {courses.map(course => (
                <option key={course.id} value={course.id}>{course.name}</option>
              ))}
            </select>
          </div>
          
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2">
            <Calendar size={18} className="text-slate-400" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent border-none focus:ring-0 text-sm font-medium"
            />
          </div>
          
          <button
            onClick={handleSave}
            disabled={saving || !selectedCourse || students.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-[#002A22] text-white rounded-xl text-sm font-bold hover:bg-[#003a30] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Enregistrement...
              </>
            ) : (
              <>
                <Save size={18} />
                Enregistrer
              </>
            )}
          </button>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
          <AlertCircle size={20} className="text-red-600" />
          <span className="text-red-600">{error}</span>
        </div>
      )}
      
      {success && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-3">
          <CheckCircle2 size={20} className="text-emerald-600" />
          <span className="text-emerald-600">{success}</span>
        </div>
      )}

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <CheckCircle2 size={20} className="text-[#002A22]" />
          </div>
          <p className="text-slate-500 text-sm font-medium">Présents</p>
          <h3 className="text-3xl font-bold text-[#002A22] mt-1">{presentCount}</h3>
          <p className="text-xs mt-4 text-slate-500">
            {students.length > 0 && `${((presentCount / students.length) * 100).toFixed(1)}% de présence`}
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <UserX size={20} className="text-[#002A22]" />
          </div>
          <p className="text-slate-500 text-sm font-medium">Absents</p>
          <h3 className="text-3xl font-bold text-[#002A22] mt-1">{absentCount}</h3>
          <p className="text-xs mt-4 text-slate-500">
            {students.length > 0 && `${((absentCount / students.length) * 100).toFixed(1)}% d'absence`}
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <Users size={20} className="text-[#002A22]" />
          </div>
          <p className="text-slate-500 text-sm font-medium">Total étudiants</p>
          <h3 className="text-3xl font-bold text-slate-900 mt-1">{students.length}</h3>
          <p className="text-xs mt-4 text-slate-500">Dans ce cours</p>
        </div>
      </div>

      {/* Liste des étudiants */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h2 className="font-bold text-slate-900">
            Liste d'appel - {new Date(selectedDate).toLocaleDateString('fr-FR')}
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Cochez les étudiants absents
          </p>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={presence.filter(p => !p.present).length === 0}
                      onChange={(e) => {
                        const allPresent = e.target.checked;
                        setPresence(prev => 
                          prev.map(p => ({ ...p, present: allPresent }))
                        );
                      }}
                      className="w-4 h-4 text-[#002A22] rounded focus:ring-[#002A22]/20"
                    />
                    <span>Étudiant</span>
                  </div>
                </th>
                <th className="px-6 py-4 text-center">ID Étudiant</th>
                <th className="px-6 py-4 text-center">Présent</th>
                <th className="px-6 py-4 text-center">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((student, index) => {
                const studentPresence = presence.find(p => p.studentId === student.id);
                const isPresent = studentPresence?.present ?? true;
                
                return (
                  <motion.tr
                    key={student.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className={`flex items-center gap-3 ${
                        isPresent ? 'text-emerald-600' : 'text-red-600'
                      }`}>
                        {isPresent ? <CheckCircle2 size={16} /> : <UserX size={16} />}
                        <span className="text-sm font-bold text-slate-900">{student.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500 text-center">
                      {student.studentId}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <input
                        type="checkbox"
                        checked={isPresent}
                        onChange={(e) => handlePresenceChange(student.id, e.target.checked)}
                        className="w-5 h-5 text-[#002A22] rounded focus:ring-[#002A22]/20"
                      />
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`text-xs font-bold ${
                        isPresent 
                          ? 'text-emerald-700' 
                          : 'text-red-700'
                      }`}>
                        {isPresent ? 'Présent' : 'Absent'}
                      </span>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        {students.length === 0 && (
          <div className="text-center py-12">
            <Users size={48} className="text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">
              {selectedCourse ? 'Aucun étudiant inscrit à ce cours' : 'Sélectionnez un cours'}
            </p>
          </div>
        )}
      </div>

      </div>
  );
}
