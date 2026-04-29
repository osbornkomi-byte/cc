import { useState, useEffect, useMemo } from 'react';

import { motion } from 'motion/react';
import { 
  GraduationCap, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  X,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  Calendar,
  Layers
} from 'lucide-react';
import adminService, { Field, Level, Specialty, Semester } from '../services/adminService';

export default function AdminStructures() {
  const [activeTab, setActiveTab] = useState<'fields' | 'levels' | 'specialties' | 'semesters'>('fields');
  const [fields, setFields] = useState<Field[]>([]);
  const [levels, setLevels] = useState<Level[]>([]);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  
  // États pour les formulaires
  const [showForm, setShowForm] = useState(false);
  const [fieldForm, setFieldForm] = useState({ name: '', description: '' });
  const [levelForm, setLevelForm] = useState({ name: '', fieldId: '' });
  const [specialtyForm, setSpecialtyForm] = useState({ name: '', levelId: '' });
  const [semesterForm, setSemesterForm] = useState({ name: '', startDate: '', endDate: '', isActive: false });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const data = await adminService.getAdminMetadata();
      
      setFields((data.filieres || []).map((f: any) => ({ id: f.id, name: f.nom_filiere, description: f.description || '' })));
      setLevels((data.niveaux || []).map((l: any) => ({ id: l.id, name: l.nom_niveau, fieldId: l.filiere_id })));
      setSpecialties((data.specialites || []).map((s: any) => ({ id: s.id, name: s.nom_specialite, levelId: s.niveau_id })));
      setSemesters((data.semestres || []).map((s: any) => ({ 
        id: s.id, 
        name: s.nom_semestre, 
        startDate: s.date_debut, 
        endDate: s.date_fin,
        isActive: !!s.is_active 
      })));
      
    } catch (err) {
      setError('Erreur lors du chargement des données');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };


  const handleAddField = async () => {
    try {
      setError('');
      setSuccess('');
      
      await adminService.addField(fieldForm);
      setFieldForm({ name: '', description: '' });
      setShowForm(false);
      
      const fieldsData = await adminService.getFields();
      setFields(fieldsData);
      
      setSuccess('Filière ajoutée avec succès');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Erreur lors de l\'ajout de la filière');
      console.error(err);
    }
  };

  const handleAddLevel = async () => {
    try {
      setError('');
      setSuccess('');
      
      await adminService.addLevel(levelForm);
      setLevelForm({ name: '', fieldId: '' });
      setShowForm(false);
      
      const levelsData = await adminService.getLevels();
      setLevels(levelsData);
      
      setSuccess('Niveau ajouté avec succès');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Erreur lors de l\'ajout du niveau');
      console.error(err);
    }
  };

  const handleAddSpecialty = async () => {
    try {
      setError('');
      setSuccess('');
      
      await adminService.addSpecialty(specialtyForm);
      setSpecialtyForm({ name: '', levelId: '' });
      setShowForm(false);
      
      const specialtiesData = await adminService.getSpecialties();
      setSpecialties(specialtiesData);
      
      setSuccess('Spécialité ajoutée avec succès');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Erreur lors de l\'ajout de la spécialité');
      console.error(err);
    }
  };

  const handleAddSemester = async () => {
    try {
      setError('');
      setSuccess('');
      
      await adminService.addSemester(semesterForm);
      setSemesterForm({ name: '', startDate: '', endDate: '', isActive: false });
      setShowForm(false);
      
      const semestersData = await adminService.getSemesters();
      setSemesters(semestersData);
      
      setSuccess('Semestre ajouté avec succès');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Erreur lors de l\'ajout du semestre');
      console.error(err);
    }
  };

  const handleDelete = async (type: string, id: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer cet élément ?`)) return;
    
    try {
      setError('');
      setSuccess('');
      
      // Simulation de suppression (à implémenter dans le service)
      console.log(`Suppression ${type}:`, id);
      
      setSuccess('Élément supprimé avec succès');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Erreur lors de la suppression');
      console.error(err);
    }
  };

  const getFieldName = (fieldId: string) => {
    const field = fields.find(f => f.id === fieldId);
    return field?.name || '';
  };

  const getLevelName = (levelId: string) => {
    const level = levels.find(l => l.id === levelId);
    return level?.name || '';
  };

  const filteredFields = useMemo(() => {
    return fields.filter(f => f.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [fields, searchTerm]);

  const filteredLevels = useMemo(() => {
    return levels.filter(l => l.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [levels, searchTerm]);

  const filteredSpecialties = useMemo(() => {
    return specialties.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [specialties, searchTerm]);

  const filteredSemesters = useMemo(() => {
    return semesters.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [semesters, searchTerm]);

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
          <h1 className="text-2xl font-bold text-slate-900">Gestion des Structures</h1>
          <p className="text-slate-500">Gérez les filières, niveaux, spécialités et semestres</p>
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
        <div className="grid grid-cols-2 md:grid-cols-4 gap-1">
          <button
            onClick={() => setActiveTab('fields')}
            className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'fields'
                ? 'bg-[#002A22] text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen size={18} className={activeTab === 'fields' ? 'text-white' : 'text-[#002A22]'} />
            Filières
          </button>
          <button
            onClick={() => setActiveTab('levels')}
            className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'levels'
                ? 'bg-[#002A22] text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers size={18} />
            Niveaux
          </button>
          <button
            onClick={() => setActiveTab('specialties')}
            className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'specialties'
                ? 'bg-[#002A22] text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <GraduationCap size={18} />
            Spécialités
          </button>
          <button
            onClick={() => setActiveTab('semesters')}
            className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'semesters'
                ? 'bg-[#002A22] text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Calendar size={18} />
            Semestres
          </button>
        </div>
      </div>

      {/* Filières */}
      {activeTab === 'fields' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 flex-1 max-w-md">
              <Search size={18} className="text-slate-400" />
              <input 
                type="text" 
                placeholder="Rechercher une filière..." 
                className="bg-transparent border-none focus:ring-0 text-sm w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />

            </div>
            <button
              onClick={() => {
                setShowForm(true);
                setFieldForm({ name: '', description: '' });
              }}
              className="flex items-center gap-2 px-4 py-2 bg-[#002A22] text-white rounded-xl text-sm font-bold hover:bg-[#003a30] transition-all"
            >
              <Plus size={18} />
              Ajouter une filière
            </button>
          </div>

          {showForm && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl border border-slate-200 p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-slate-900">Ajouter une filière</h3>
                <button
                  onClick={() => setShowForm(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Nom de la filière</label>
                  <input
                    type="text"
                    value={fieldForm.name}
                    onChange={(e) => setFieldForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
                    placeholder="Informatique"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Description</label>
                  <textarea
                    value={fieldForm.description}
                    onChange={(e) => setFieldForm(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
                    rows={3}
                    placeholder="Sciences informatiques et technologies"
                  />
                </div>
              </div>
              
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={handleAddField}
                  disabled={!fieldForm.name}
                  className="px-4 py-2 bg-[#002A22] text-white rounded-lg hover:bg-[#003a30] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Ajouter
                </button>
              </div>
            </motion.div>
          )}

          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                    <th className="px-6 py-4">Nom</th>
                    <th className="px-6 py-4">Description</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredFields.map((field, index) => (

                    <motion.tr
                      key={field.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <BookOpen size={16} className="text-[#002A22]" />
                          <span className="text-sm font-bold text-slate-900">{field.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">{field.description}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                            <Edit size={16} />
                          </button>
                          <button 
                            onClick={() => handleDelete('field', field.id)}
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

      {/* Niveaux */}
      {activeTab === 'levels' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 flex-1 max-w-md">
              <Search size={18} className="text-slate-400" />
              <input 
                type="text" 
                placeholder="Rechercher un niveau..." 
                className="bg-transparent border-none focus:ring-0 text-sm w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />

            </div>
            <button
              onClick={() => {
                setShowForm(true);
                setLevelForm({ name: '', fieldId: '' });
              }}
              className="flex items-center gap-2 px-4 py-2 bg-[#002A22] text-white rounded-xl text-sm font-bold hover:bg-[#003a30] transition-all"
            >
              <Plus size={18} />
              Ajouter un niveau
            </button>
          </div>

          {showForm && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl border border-slate-200 p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-slate-900">Ajouter un niveau</h3>
                <button
                  onClick={() => setShowForm(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Nom du niveau</label>
                  <input
                    type="text"
                    value={levelForm.name}
                    onChange={(e) => setLevelForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
                    placeholder="L1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Filière associée</label>
                  <select
                    value={levelForm.fieldId}
                    onChange={(e) => setLevelForm(prev => ({ ...prev, fieldId: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
                  >
                    <option value="">Sélectionner une filière</option>
                    {fields.map(field => (
                      <option key={field.id} value={field.id}>{field.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={handleAddLevel}
                  disabled={!levelForm.name || !levelForm.fieldId}
                  className="px-4 py-2 bg-[#002A22] text-white rounded-lg hover:bg-[#003a30] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Ajouter
                </button>
              </div>
            </motion.div>
          )}

          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                    <th className="px-6 py-4">Nom</th>
                    <th className="px-6 py-4">Filière</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLevels.map((level, index) => (

                    <motion.tr
                      key={level.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <Layers size={16} className="text-[#002A22]" />
                          <span className="text-sm font-bold text-slate-900">{level.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-medium text-[#002A22]">
                          {getFieldName(level.fieldId)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                            <Edit size={16} />
                          </button>
                          <button 
                            onClick={() => handleDelete('level', level.id)}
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

      {/* Spécialités et Semestres (similaires aux précédents) */}
      {activeTab === 'specialties' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 flex-1 max-w-md">
              <Search size={18} className="text-slate-400" />
              <input 
                type="text" 
                placeholder="Rechercher une spécialité..." 
                className="bg-transparent border-none focus:ring-0 text-sm w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />

            </div>
            <button
              onClick={() => {
                setShowForm(true);
                setSpecialtyForm({ name: '', levelId: '' });
              }}
              className="flex items-center gap-2 px-4 py-2 bg-[#002A22] text-white rounded-xl text-sm font-bold hover:bg-[#003a30] transition-all"
            >
              <Plus size={18} />
              Ajouter une spécialité
            </button>
          </div>

          {showForm && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl border border-slate-200 p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-slate-900">Ajouter une spécialité</h3>
                <button
                  onClick={() => setShowForm(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Nom de la spécialité</label>
                  <input
                    type="text"
                    value={specialtyForm.name}
                    onChange={(e) => setSpecialtyForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
                    placeholder="Développement"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Niveau associé</label>
                  <select
                    value={specialtyForm.levelId}
                    onChange={(e) => setSpecialtyForm(prev => ({ ...prev, levelId: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
                  >
                    <option value="">Sélectionner un niveau</option>
                    {levels.map(level => (
                      <option key={level.id} value={level.id}>{level.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={handleAddSpecialty}
                  disabled={!specialtyForm.name || !specialtyForm.levelId}
                  className="px-4 py-2 bg-[#002A22] text-white rounded-lg hover:bg-[#003a30] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Ajouter
                </button>
              </div>
            </motion.div>
          )}

          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                    <th className="px-6 py-4">Nom</th>
                    <th className="px-6 py-4">Niveau</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSpecialties.map((specialty, index) => (

                    <motion.tr
                      key={specialty.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <GraduationCap size={16} className="text-[#002A22]" />
                          <span className="text-sm font-bold text-slate-900">{specialty.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-medium text-[#002A22]">
                          {getLevelName(specialty.levelId)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                            <Edit size={16} />
                          </button>
                          <button 
                            onClick={() => handleDelete('specialty', specialty.id)}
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

      {activeTab === 'semesters' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 flex-1 max-w-md">
              <Search size={18} className="text-slate-400" />
              <input 
                type="text" 
                placeholder="Rechercher un semestre..." 
                className="bg-transparent border-none focus:ring-0 text-sm w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />

            </div>
            <button
              onClick={() => {
                setShowForm(true);
                setSemesterForm({ name: '', startDate: '', endDate: '', isActive: false });
              }}
              className="flex items-center gap-2 px-4 py-2 bg-[#002A22] text-white rounded-xl text-sm font-bold hover:bg-[#003a30] transition-all"
            >
              <Plus size={18} />
              Ajouter un semestre
            </button>
          </div>

          {showForm && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl border border-slate-200 p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-slate-900">Ajouter un semestre</h3>
                <button
                  onClick={() => setShowForm(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Nom du semestre</label>
                  <input
                    type="text"
                    value={semesterForm.name}
                    onChange={(e) => setSemesterForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
                    placeholder="Semestre 1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Date de début</label>
                  <input
                    type="date"
                    value={semesterForm.startDate}
                    onChange={(e) => setSemesterForm(prev => ({ ...prev, startDate: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Date de fin</label>
                  <input
                    type="date"
                    value={semesterForm.endDate}
                    onChange={(e) => setSemesterForm(prev => ({ ...prev, endDate: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
                  />
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={semesterForm.isActive}
                    onChange={(e) => setSemesterForm(prev => ({ ...prev, isActive: e.target.checked }))}
                    className="w-4 h-4 text-[#002A22] rounded focus:ring-[#002A22]/20 mr-2"
                  />
                  <label className="text-sm font-medium text-slate-700">Semestre actif</label>
                </div>
              </div>
              
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={handleAddSemester}
                  disabled={!semesterForm.name || !semesterForm.startDate || !semesterForm.endDate}
                  className="px-4 py-2 bg-[#002A22] text-white rounded-lg hover:bg-[#003a30] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Ajouter
                </button>
              </div>
            </motion.div>
          )}

          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                    <th className="px-6 py-4">Nom</th>
                    <th className="px-6 py-4">Date de début</th>
                    <th className="px-6 py-4">Date de fin</th>
                    <th className="px-6 py-4">Statut</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSemesters.map((semester, index) => (

                    <motion.tr
                      key={semester.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <Calendar size={16} className="text-[#002A22]" />
                          <span className="text-sm font-bold text-slate-900">{semester.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">{semester.startDate}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{semester.endDate}</td>
                      <td className="px-6 py-4">
                        <span className={`text-xs font-bold ${
                          semester.isActive 
                            ? 'text-emerald-600' 
                            : 'text-[#002A22]'
                        }`}>
                          {semester.isActive ? 'Actif' : 'Inactif'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                            <Edit size={16} />
                          </button>
                          <button 
                            onClick={() => handleDelete('semester', semester.id)}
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
