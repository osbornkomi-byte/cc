import { useState, useEffect, useMemo } from 'react';

import { motion } from 'motion/react';
import {
  Users,
  UserSquare2,
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import adminService, { Teacher, Student } from '../services/adminService';
import { structureAPI } from '../api';

export default function AdminUsers() {
  const [activeTab, setActiveTab] = useState<'teachers' | 'students'>('teachers');
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // États pour les formulaires
  const [showTeacherForm, setShowTeacherForm] = useState(false);
  const [teacherForm, setTeacherForm] = useState({
    name: '',
    email: '',
    department: ''
  });

  // Filtres pour les étudiants
  const [filters, setFilters] = useState({
    field: '',
    level: '',
    specialty: ''
  });

  // Options pour les filtres
  const [filterOptions, setFilterOptions] = useState({
    fields: [],
    levels: [],
    specialties: []
  });
  const [teacherSearch, setTeacherSearch] = useState('');
  const [studentSearch, setStudentSearch] = useState('');


  useEffect(() => {
    loadData();
    loadFilterOptions();
  }, []);

  useEffect(() => {
    if (activeTab === 'students') {
      loadStudents();
    }
  }, [filters, activeTab]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const data = await adminService.getAdminUsersPageData();
      
      setTeachers(data.teachers);
      setStudents(data.students);
      
      const metadata = data.metadata || {};
      setFilterOptions({
        fields: (metadata.filieres || []).map((f: any) => ({ id: f.id, name: f.nom_filiere })),
        levels: (metadata.niveaux || []).map((l: any) => ({ id: l.id, name: l.nom_niveau })),
        specialties: (metadata.specialites || []).map((s: any) => ({ id: s.id, name: s.nom_specialite }))
      });
      
    } catch (err) {
      setError('Erreur lors du chargement des données');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadFilterOptions = async () => {
    // Already handled by loadData to minimize requests
  };

  const loadStudents = async () => {
    // Current filtering is client-side or handled by specific filters
    // If we want server-side filtering we keep this, but for optimization 
    // we've already loaded the full list in loadData.
    // If the list is huge, we'd need pagination/filtering endpoints.
  };


  const handleAddTeacher = async () => {
    try {
      setError('');
      setSuccess('');

      await adminService.addTeacher({
        ...teacherForm,
        phone: '-',
        hireDate: new Date().toISOString().substring(0, 10)
      });
      setTeacherForm({ name: '', email: '', department: '' });
      setShowTeacherForm(false);


      // Recharger les enseignants
      const teachersData = await adminService.getTeachers();
      setTeachers(teachersData);

      setSuccess('Enseignant ajouté avec succès');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Erreur lors de l\'ajout de l\'enseignant');
      console.error(err);
    }
  };

  const handleDeleteTeacher = async (teacherId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet enseignant ?')) return;

    try {
      setError('');
      setSuccess('');

      await adminService.deleteTeacher(teacherId);
      setTeachers(teachers.filter(t => t.id !== teacherId));

      setSuccess('Enseignant supprimé avec succès');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Erreur lors de la suppression de l\'enseignant');
      console.error(err);
    }
  };

  const handleDeleteStudent = async (studentId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet étudiant ?')) return;

    try {
      setError('');
      setSuccess('');

      await adminService.deleteStudent(studentId);
      setStudents(students.filter(s => s.id !== studentId));

      setSuccess('Étudiant supprimé avec succès');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Erreur lors de la suppression de l\'étudiant');
      console.error(err);
    }
  };

  const filteredTeachers = useMemo(() => {
    return teachers.filter(t =>
      t.name.toLowerCase().includes(teacherSearch.toLowerCase()) ||
      t.email.toLowerCase().includes(teacherSearch.toLowerCase()) ||
      t.department.toLowerCase().includes(teacherSearch.toLowerCase())
    );
  }, [teachers, teacherSearch]);

  const getFieldName = (id: string) => filterOptions.fields.find(f => f.id.toString() === id)?.name || id;
  const getLevelName = (id: string) => filterOptions.levels.find(l => l.id.toString() === id)?.name || id;
  const getSpecialtyName = (id: string) => filterOptions.specialties.find(s => s.id.toString() === id)?.name || id;

  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const matchesSearch = 
        s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
        s.email.toLowerCase().includes(studentSearch.toLowerCase()) ||
        s.studentId.toLowerCase().includes(studentSearch.toLowerCase());
      
      const matchesField = !filters.field || s.field === filters.field;
      const matchesLevel = !filters.level || s.level === filters.level;
      const matchesSpecialty = !filters.specialty || s.specialty === filters.specialty;
      
      return matchesSearch && matchesField && matchesLevel && matchesSpecialty;
    });
  }, [students, studentSearch, filters]);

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
          <h1 className="text-2xl font-bold text-slate-900">Gestion des Utilisateurs</h1>
          <p className="text-slate-500">Gérez les enseignants et les étudiants</p>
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

      {/* Onglets */}
      <div className="bg-white rounded-xl border border-slate-200 p-1">
        <div className="flex gap-1">
          <button
            onClick={() => setActiveTab('teachers')}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'teachers'
              ? 'bg-[#002A22] text-white'
              : 'text-slate-600 hover:text-slate-900'
              }`}
          >
            <UserSquare2 size={18} />
            Enseignants ({teachers.length})
          </button>
          <button
            onClick={() => setActiveTab('students')}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'students'
              ? 'bg-[#002A22] text-white'
              : 'text-slate-600 hover:text-slate-900'
              }`}
          >
            <Users size={18} />
            Étudiants ({students.length})
          </button>
        </div>
      </div>

      {/* Enseignants */}
      {activeTab === 'teachers' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 flex-1 max-w-md">
              <Search size={18} className="text-slate-400" />
              <input
                type="text"
                placeholder="Rechercher un enseignant..."
                className="bg-transparent border-none focus:ring-0 text-sm w-full"
                value={teacherSearch}
                onChange={(e) => setTeacherSearch(e.target.value)}
              />

            </div>
            <button
              onClick={() => setShowTeacherForm(true)}
              className="flex items-center gap-2 px-4 py-2 bg-[#002A22] text-white rounded-xl text-sm font-bold hover:bg-[#003a30] transition-all"
            >
              <Plus size={18} />
              Ajouter un enseignant
            </button>
          </div>

          {/* Formulaire d'ajout d'enseignant */}
          {showTeacherForm && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl border border-slate-200 p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-slate-900">Ajouter un enseignant</h3>
                <button
                  onClick={() => setShowTeacherForm(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Nom complet</label>
                  <input
                    type="text"
                    value={teacherForm.name}
                    onChange={(e) => setTeacherForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
                    placeholder="Jean Dupont"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
                  <input
                    type="email"
                    value={teacherForm.email}
                    onChange={(e) => setTeacherForm(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
                    placeholder="jean.dupont@ecole.fr"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Département</label>
                  <input
                    type="text"
                    value={teacherForm.department}
                    onChange={(e) => setTeacherForm(prev => ({ ...prev, department: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
                    placeholder="Informatique"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowTeacherForm(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={handleAddTeacher}
                  disabled={!teacherForm.name || !teacherForm.email}
                  className="px-4 py-2 bg-[#002A22] text-white rounded-lg hover:bg-[#003a30] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Ajouter
                </button>
              </div>
            </motion.div>
          )}

          {/* Tableau des enseignants */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                    <th className="px-6 py-4">Nom</th>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4">Département</th>
                    <th className="px-6 py-4">Date d'embauche</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTeachers.map((teacher, index) => (

                    <motion.tr
                      key={teacher.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center">
                            <UserSquare2 size={16} className="text-slate-600" />
                          </div>
                          <span className="text-sm font-bold text-slate-900">{teacher.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">{teacher.email}</td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-medium text-[#002A22]">
                          {teacher.department}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">{teacher.hireDate}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => handleDeleteTeacher(teacher.id)}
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
          </div>
        </div>
      )}

      {/* Étudiants */}
      {activeTab === 'students' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 flex-1 max-w-md">
              <Search size={18} className="text-slate-400" />
              <input
                type="text"
                placeholder="Rechercher un étudiant..."
                className="bg-transparent border-none focus:ring-0 text-sm w-full"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
              />

            </div>
            <div className="flex items-center gap-2">
              <select
                value={filters.field}
                onChange={(e) => setFilters(prev => ({ ...prev, field: e.target.value }))}
                className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
              >
                <option value="">Toutes les filières</option>
                {filterOptions.fields.map(field => (
                  <option key={field.id} value={field.id}>{field.name}</option>
                ))}
              </select>
              <select
                value={filters.level}
                onChange={(e) => setFilters(prev => ({ ...prev, level: e.target.value }))}
                className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
              >
                <option value="">Tous les niveaux</option>
                {filterOptions.levels.map(level => (
                  <option key={level.id} value={level.id}>{level.name}</option>
                ))}
              </select>
              <select
                value={filters.specialty}
                onChange={(e) => setFilters(prev => ({ ...prev, specialty: e.target.value }))}
                className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
              >
                <option value="">Toutes les spécialités</option>
                {filterOptions.specialties.map(specialty => (
                  <option key={specialty.id} value={specialty.id}>{specialty.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Tableau des étudiants */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                    <th className="px-6 py-4">Nom</th>
                    <th className="px-6 py-4">ID Étudiant</th>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4">Filière</th>
                    <th className="px-6 py-4">Niveau</th>
                    <th className="px-6 py-4">Spécialité</th>
                    <th className="px-6 py-4">Semestre</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.map((student, index) => (

                    <motion.tr
                      key={student.id}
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
                          <span className="text-sm font-bold text-slate-900">{student.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">{student.studentId}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{student.email}</td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-medium text-[#002A22]">
                          {getFieldName(student.field)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-medium text-[#002A22]">
                          {getLevelName(student.level)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-medium text-[#002A22]">
                          {getSpecialtyName(student.specialty)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">{student.semester}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => handleDeleteStudent(student.id)}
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
          </div>
        </div>
      )}
    </div>
  );
}
