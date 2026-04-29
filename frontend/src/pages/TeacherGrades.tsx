import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  ClipboardList,
  Save,
  Users,
  BookOpen,
  Filter,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import teacherService, { Course, Student, Grade } from '../services/teacherService';
import { useCurrentUser } from '../hooks/useCurrentUser';

interface GradeInput {
  id?: string;
  studentId: string;
  cc: number;
  exam: number;
  average: number;
}

export default function TeacherGrades() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [grades, setGrades] = useState<GradeInput[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<string>('');
  const [selectedSemester, setSelectedSemester] = useState<string>('');
  const [semesters, setSemesters] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');
  const { getCurrentUserId } = useCurrentUser();

  const currentUserId = getCurrentUserId();

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      loadStudentsAndGrades();
    }
  }, [selectedCourse, selectedSemester]);

  const loadInitialData = async () => {
    if (!currentUserId) {
      setError('Utilisateur non connecté');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const [coursesData, semestersData] = await Promise.all([
        teacherService.getCourses(currentUserId),
        teacherService.getSemesters()
      ]);
      setCourses(coursesData);
      setSemesters(semestersData);
      if (semestersData.length > 0) {
        setSelectedSemester(semestersData[0].id.toString());
      }
      if (coursesData.length > 0) {
        setSelectedCourse(coursesData[0].id);
      }
    } catch (err) {
      setError('Erreur lors du chargement des données');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadStudentsAndGrades = async () => {
    if (!selectedCourse) return;

    try {
      setLoading(true);
      const [studentsData, gradesData] = await Promise.all([
        teacherService.getStudentsByCourse(selectedCourse),
        teacherService.getGradesByCourse(selectedCourse, selectedSemester)
      ]);

      setStudents(studentsData);

      // Initialiser les notes avec les valeurs existantes ou des valeurs par défaut
      const initialGrades = studentsData.map(student => {
        const existingGrade = gradesData.find(g => g.studentId === student.id);
        return {
          id: existingGrade?.id,
          studentId: student.id,
          cc: existingGrade?.cc || 0,
          exam: existingGrade?.exam || 0,
          average: existingGrade?.average || 0
        };
      });
      setGrades(initialGrades);
    } catch (err) {
      setError('Erreur lors du chargement des étudiants et notes');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const calculateAverage = (cc: number, exam: number): number => {
    return Math.round((cc * 0.4 + exam * 0.6) * 100) / 100;
  };

  const handleGradeChange = (studentId: string, field: 'cc' | 'exam', value: number) => {
    setGrades(prevGrades =>
      prevGrades.map(grade => {
        if (grade.studentId === studentId) {
          const updatedGrade = { ...grade, [field]: value };
          updatedGrade.average = calculateAverage(updatedGrade.cc, updatedGrade.exam);
          return updatedGrade;
        }
        return grade;
      })
    );
  };

  const handleSave = async () => {
    if (!selectedCourse) return;

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const gradesToSave = grades.map(grade => ({
        id: grade.id,
        studentId: grade.studentId,
        cc: grade.cc,
        exam: grade.exam
      }));

      await teacherService.saveGrades(selectedCourse, gradesToSave, selectedSemester);
      setSuccess('Notes sauvegardées avec succès');

      // Effacer le message de succès après 3 secondes
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Erreur lors de la sauvegarde des notes');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const getStudentName = (studentId: string) => {
    const student = students.find(s => s.id === studentId);
    return student?.name || '';
  };

  const getAverageColor = (average: number) => {
    if (average >= 16) return 'text-emerald-600';
    if (average >= 14) return 'text-blue-600';
    if (average >= 12) return 'text-indigo-600';
    if (average >= 10) return 'text-amber-600';
    return 'text-red-600';
  };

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
          <h1 className="text-2xl font-bold text-slate-900">Gestion des Notes</h1>
          <p className="text-slate-500">Saisissez et modifiez les notes des étudiants</p>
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

          <button
            onClick={handleSave}
            disabled={saving || !selectedCourse || grades.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-[#002A22] text-white rounded-xl text-sm font-bold hover:bg-[#003a30] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Sauvegarde...
              </>
            ) : (
              <>
                <Save size={18} />
                Sauvegarder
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

      {/* Tableau des notes */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-bold text-slate-900">
            Liste des étudiants ({students.length})
          </h2>
          <Users size={20} className="text-slate-400" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                <th className="px-6 py-4">Étudiant</th>
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Note CC</th>
                <th className="px-6 py-4">Note Examen</th>
                <th className="px-6 py-4">Moyenne</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {grades.map((grade, index) => (
                <motion.tr
                  key={grade.studentId}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="hover:bg-slate-50 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center">
                        <Users size={16} className="text-slate-600" />
                      </div>
                      <span className="text-sm font-bold text-slate-900">
                        {getStudentName(grade.studentId)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    {students.find(s => s.id === grade.studentId)?.studentId}
                  </td>
                  <td className="px-6 py-4">
                    <input
                      type="number"
                      min="0"
                      max="20"
                      step="0.5"
                      value={grade.cc}
                      onChange={(e) => handleGradeChange(grade.studentId, 'cc', parseFloat(e.target.value) || 0)}
                      className="w-20 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
                    />
                  </td>
                  <td className="px-6 py-4">
                    <input
                      type="number"
                      min="0"
                      max="20"
                      step="0.5"
                      value={grade.exam}
                      onChange={(e) => handleGradeChange(grade.studentId, 'exam', parseFloat(e.target.value) || 0)}
                      className="w-20 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
                    />
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#002A22]">
                        {grade.average.toFixed(2)}/20
                      </span>
                    </div>
                  </td>
                </motion.tr>
              ))}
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
