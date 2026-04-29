import { useState, useEffect, useMemo } from 'react';

import { motion } from 'motion/react';
import { 
  BookOpen, 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  X,
  CheckCircle2,
  AlertCircle,
  UserSquare2
} from 'lucide-react';
import adminService, { Course } from '../services/adminService';

export default function AdminCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // États pour le formulaire
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [courseForm, setCourseForm] = useState({
    code: '',
    name: '',
    hourlyVolume: '',
    credits: '',
    teacherId: '',
    fieldId: '',
    levelId: '',
    specialtyId: '',
    semesterId: ''
  });

  // Options pour les sélecteurs
  const [teachers, setTeachers] = useState<any[]>([]);
  const [fields, setFields] = useState<any[]>([]);
  const [levels, setLevels] = useState<any[]>([]);
  const [semesters, setSemesters] = useState<any[]>([]);
  const [specialties, setSpecialties] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');


  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');

      const data = await adminService.getAdminCoursesPageData();
      
      setCourses(data.courses);
      setTeachers(data.teachers);
      
      const metadata = data.metadata || {};
      setFields((metadata.filieres || []).map((f: any) => ({ id: f.id, name: f.nom_filiere })));
      setLevels((metadata.niveaux || []).map((l: any) => ({ id: l.id, name: l.nom_niveau })));
      setSpecialties((metadata.specialites || []).map((s: any) => ({ id: s.id, name: s.nom_specialite })));
      setSemesters((metadata.semestres || []).map((s: any) => ({ id: s.id, name: s.nom_semestre })));

    } catch (err) {
      setError('Erreur lors du chargement des données.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };


  const handleCreateCourse = async () => {
    try {
      setError('');
      setSuccess('');
      
      await adminService.createCourse({
        code: courseForm.code,
        name: courseForm.name,
        hourlyVolume: parseInt(courseForm.hourlyVolume),
        credits: parseInt(courseForm.credits),
        teacherId: courseForm.teacherId,
        teacherName: '',
        fieldId: courseForm.fieldId,
        fieldName: '',
        levelId: courseForm.levelId,
        levelName: '',
        specialtyId: courseForm.specialtyId || undefined,
        specialtyName: '',
        semesterId: courseForm.semesterId,
        semesterName: ''
      });

      setCourseForm({
        code: '',
        name: '',
        hourlyVolume: '',
        credits: '',
        teacherId: '',
        fieldId: '',
        levelId: '',
        specialtyId: '',
        semesterId: ''
      });
      setShowCourseForm(false);
      
      // Recharger les cours
      const coursesData = await adminService.getCourses();
      setCourses(coursesData);
      
      setSuccess('Cours créé avec succès');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Erreur lors de la création du cours');
      console.error(err);
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce cours ?')) return;
    
    try {
      setError('');
      setSuccess('');
      
      await adminService.deleteCourse(courseId);
      setCourses(courses.filter(c => c.id !== courseId));
      
      setSuccess('Cours supprimé avec succès');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Erreur lors de la suppression du cours');
      console.error(err);
    }
  };

  const getTeacherName = (teacherId: string) => {
    const teacher = teachers.find(t => t.id === teacherId);
    return teacher?.name || 'Non assigné';
  };

  const filteredCourses = useMemo(() => {
    return courses.filter(course =>
      course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.teacherName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [courses, searchTerm]);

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
          <h1 className="text-2xl font-bold text-slate-900">Gestion des Cours</h1>
          <p className="text-slate-500">Créez et gérez les cours</p>
        </div>
        <button
          onClick={() => setShowCourseForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#002A22] text-white rounded-xl text-sm font-bold hover:bg-[#003a30] transition-all"
        >
          <Plus size={18} />
          Créer un cours
        </button>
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

      {/* Formulaire de création de cours */}
      {showCourseForm && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl border border-slate-200 p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-900">Créer un nouveau cours</h3>
            <button
              onClick={() => setShowCourseForm(false)}
              className="p-2 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Code du cours</label>
              <input
                type="text"
                value={courseForm.code}
                onChange={(e) => setCourseForm(prev => ({ ...prev, code: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
                placeholder="INF101"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Nom du cours</label>
              <input
                type="text"
                value={courseForm.name}
                onChange={(e) => setCourseForm(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
                placeholder="Algorithmique Avancée"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Volume horaire</label>
              <input
                type="number"
                value={courseForm.hourlyVolume}
                onChange={(e) => setCourseForm(prev => ({ ...prev, hourlyVolume: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
                placeholder="45"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Crédits ECTS</label>
              <input
                type="number"
                value={courseForm.credits}
                onChange={(e) => setCourseForm(prev => ({ ...prev, credits: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
                placeholder="6"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Enseignant</label>
              <select
                value={courseForm.teacherId}
                onChange={(e) => setCourseForm(prev => ({ ...prev, teacherId: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
              >
                <option value="">Sélectionner un enseignant</option>
                {teachers.map(teacher => (
                  <option key={teacher.id} value={teacher.id}>{teacher.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Filière</label>
              <select
                value={courseForm.fieldId}
                onChange={(e) => setCourseForm(prev => ({ ...prev, fieldId: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
              >
                <option value="">Sélectionner une filière</option>
                {fields.map(field => (
                  <option key={field.id} value={field.id}>{field.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Niveau</label>
              <select
                value={courseForm.levelId}
                onChange={(e) => setCourseForm(prev => ({ ...prev, levelId: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
              >
                <option value="">Sélectionner un niveau</option>
                {levels.map(level => (
                  <option key={level.id} value={level.id}>{level.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Spécialité (Optionnel)</label>
              <select
                value={courseForm.specialtyId}
                onChange={(e) => setCourseForm(prev => ({ ...prev, specialtyId: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
              >
                <option value="">Cours commun (aucune)</option>
                {/* On pourrait filtrer les spécialités par niveau si nécessaire */}
                {adminService.getSpecialties && specialties.map(spec => (
                  <option key={spec.id} value={spec.id}>{spec.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Semestre</label>
              <select
                value={courseForm.semesterId}
                onChange={(e) => setCourseForm(prev => ({ ...prev, semesterId: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
              >
                <option value="">Sélectionner un semestre</option>
                {semesters.map(semester => (
                  <option key={semester.id} value={semester.id}>{semester.name}</option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="flex justify-end gap-3">
            <button
              onClick={() => setShowCourseForm(false)}
              className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Annuler
            </button>
            <button
              onClick={handleCreateCourse}
              disabled={!courseForm.code || !courseForm.name || !courseForm.hourlyVolume || !courseForm.credits}
              className="px-4 py-2 bg-[#002A22] text-white rounded-lg hover:bg-[#003a30] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Créer le cours
            </button>
          </div>
        </motion.div>
      )}

      {/* Barre de recherche et filtres */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 flex-1 max-w-md">
          <Search size={18} className="text-slate-400" />
          <input 
            type="text" 
            placeholder="Rechercher un cours..." 
            className="bg-transparent border-none focus:ring-0 text-sm w-full"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors">
            <Filter size={16} />
            Filtrer
          </button>
        </div>
      </div>

      {/* Tableau des cours */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                <th className="px-6 py-4">Code</th>
                <th className="px-6 py-4">Nom du cours</th>
                <th className="px-6 py-4">Volume Horaire</th>
                <th className="px-6 py-4">Crédits</th>
                <th className="px-6 py-4">Enseignant</th>
                <th className="px-6 py-4">Filière</th>
                <th className="px-6 py-4">Niveau</th>
                <th className="px-6 py-4">Spécialité</th>
                <th className="px-6 py-4">Semestre</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCourses.map((course, index) => (
                <motion.tr
                  key={course.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="hover:bg-slate-50 transition-colors"
                >

                  <td className="px-6 py-4 text-sm font-bold text-slate-400">{course.code}</td>
                  <td className="px-6 py-4 text-sm font-bold text-slate-900">{course.name}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{course.hourlyVolume}h</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{course.credits} ECTS</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <UserSquare2 size={16} className="text-slate-400" />
                      <span className="text-sm text-slate-600">{getTeacherName(course.teacherId)}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-medium text-[#002A22]">
                      {course.fieldName}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-medium text-[#002A22]">
                      {course.levelName}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-medium text-[#002A22]">
                      {course.specialtyName || '-'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-medium text-[#002A22]">
                      {course.semesterName}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                        <Edit size={16} />
                      </button>
                      <button 
                        onClick={() => handleDeleteCourse(course.id)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {courses.length === 0 && (
          <div className="text-center py-12">
            <BookOpen size={48} className="text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">Aucun cours trouvé</p>
          </div>
        )}
      </div>
    </div>
  );
}
