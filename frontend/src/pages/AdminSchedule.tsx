import { useState, useEffect, useMemo } from 'react';

import { motion } from 'motion/react';
import { 
  Calendar, 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  X,
  CheckCircle2,
  AlertCircle,
  Clock,
  MapPin,
  BookOpen
} from 'lucide-react';
import adminService, { ScheduleSlot } from '../services/adminService';

export default function AdminSchedule() {
  const [schedule, setSchedule] = useState<ScheduleSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  
  // États pour le formulaire
  const [showSlotForm, setShowSlotForm] = useState(false);
  const [slotForm, setSlotForm] = useState({
    day: '',
    startTime: '',
    endTime: '',
    courseId: '',
    roomId: '',
    field: '',
    level: '',
    specialty: '',
    semester: '',
    teacherName: ''
  });

  // Options pour les sélecteurs
  const [courses, setCourses] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [fields, setFields] = useState<any[]>([]);
  const [levels, setLevels] = useState<any[]>([]);
  const [specialties, setSpecialties] = useState<any[]>([]);
  const [semesters, setSemesters] = useState<any[]>([]);

  const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];


  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const data = await adminService.getAdminSchedulePageData();
      
      setSchedule(data.schedule);
      setCourses(data.courses);
      setRooms(data.rooms);
      
      const metadata = data.metadata || {};
      setFields((metadata.filieres || []).map((f: any) => ({ id: f.id, name: f.nom_filiere })));
      setLevels((metadata.niveaux || []).map((l: any) => ({ id: l.id, name: l.nom_niveau })));
      setSpecialties((metadata.specialites || []).map((s: any) => ({ id: s.id, name: s.nom_specialite })));
      setSemesters((metadata.semestres || []).map((s: any) => ({ id: s.id, name: s.nom_semestre })));
      
    } catch (err) {
      setError('Erreur lors du chargement des données');
      console.error('Erreur détaillée:', err);
    } finally {
      setLoading(false);
    }
  };


  const handleCreateSlot = async () => {
    try {
      setError('');
      setSuccess('');
      
      // Trouver le cours pour récupérer son semestre_id si nécessaire
      const selectedCourse = courses.find(c => c.id === slotForm.courseId);
      
      const payload = {
        ...slotForm,
        // On s'assure que le semestre envoyé est celui du cours si non spécifié
        semester: slotForm.semester || selectedCourse?.semesterId || ''
      };

      await adminService.createScheduleSlot(payload);
      setSlotForm({
        day: '',
        startTime: '',
        endTime: '',
        courseId: '',
        roomId: '',
        field: '',
        level: '',
        specialty: '',
        semester: ''
      });
      setShowSlotForm(false);
      
      const scheduleData = await adminService.getSchedule();
      setSchedule(scheduleData);
      
      setSuccess('Créneau créé avec succès');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      const mainMessage = err.response?.data?.message || err.message || 'Erreur lors de la création';
      if (err.response?.data?.errors) {
        const details = Object.values(err.response.data.errors).flat().join(', ');
        setError(`Erreur: ${details}`);
      } else {
        setError(mainMessage);
      }
      console.error(err);
    }
  };

  const handleDeleteSlot = async (slotId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce créneau ?')) return;
    
    try {
      setError('');
      setSuccess('');
      
      // Simulation de suppression (à implémenter dans le service)
      console.log('Suppression créneau:', slotId);
      setSchedule(schedule.filter(s => s.id !== slotId));
      
      setSuccess('Créneau supprimé avec succès');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Erreur lors de la suppression du créneau');
      console.error(err);
    }
  };

  const getCourseName = (courseId: string) => {
    const course = courses.find(c => c.id === courseId);
    return course?.name || 'Non assigné';
  };

  const getRoomName = (roomId: string) => {
    const room = rooms.find(r => r.id === roomId);
    return room?.name || 'Non assignée';
  };



  const getCourseColor = (courseName: string = '') => {
    if (!courseName) return 'bg-slate-500';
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

  const filteredSchedule = useMemo(() => {
    return schedule.filter(slot =>
      getCourseName(slot.courseId).toLowerCase().includes(searchTerm.toLowerCase()) ||
      getRoomName(slot.roomId).toLowerCase().includes(searchTerm.toLowerCase()) ||
      slot.day.toLowerCase().includes(searchTerm.toLowerCase()) ||
      slot.field.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [schedule, searchTerm, courses, rooms]);

  if (loading) {

    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#002A22]"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <div className="text-red-600 mb-4">{error}</div>
        <button
          onClick={loadData}
          className="px-4 py-2 bg-[#002A22] text-white rounded-lg hover:bg-[#003a30] transition-colors"
        >
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Gestion de l'Emploi du Temps</h1>
          <p className="text-slate-500">Créez et gérez les créneaux horaires</p>
        </div>
        <button
          onClick={() => setShowSlotForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#002A22] text-white rounded-xl text-sm font-bold hover:bg-[#003a30] transition-all"
        >
          <Plus size={18} />
          Créer un créneau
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

      {/* Formulaire de création de créneau */}
      {showSlotForm && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl border border-slate-200 p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-900">Créer un nouveau créneau</h3>
            <button
              onClick={() => setShowSlotForm(false)}
              className="p-2 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Jour</label>
              <select
                value={slotForm.day}
                onChange={(e) => setSlotForm(prev => ({ ...prev, day: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
              >
                <option value="">Sélectionner un jour</option>
                {days.map(day => (
                  <option key={day} value={day}>{day}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Heure de début</label>
              <input
                type="time"
                value={slotForm.startTime}
                onChange={(e) => setSlotForm(prev => ({ ...prev, startTime: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Heure de fin</label>
              <input
                type="time"
                value={slotForm.endTime}
                onChange={(e) => setSlotForm(prev => ({ ...prev, endTime: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Cours</label>
              <select
                value={slotForm.courseId}
                onChange={(e) => {
                  const courseId = e.target.value;
                  const course = courses.find(c => c.id === courseId);
                  setSlotForm(prev => ({ 
                    ...prev, 
                    courseId,
                    field: course?.fieldName || '',
                    level: course?.levelName || '',
                    specialty: course?.specialtyName || '',
                    semester: course?.semesterId || '',
                    teacherName: course?.teacherName || ''
                  }));
                }}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
              >
                <option value="">Sélectionner un cours</option>
                {courses.map(course => (
                  <option key={course.id} value={course.id}>{course.name} ({course.fieldName})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Salle</label>
              <select
                value={slotForm.roomId}
                onChange={(e) => setSlotForm(prev => ({ ...prev, roomId: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
              >
                <option value="">Sélectionner une salle</option>
                {rooms.map(room => (
                  <option key={room.id} value={room.id}>{room.name}</option>
                ))}
              </select>
            </div>
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <p className="text-xs text-slate-500 uppercase font-bold mb-1">Informations du Cours</p>
              <p className="text-sm font-medium text-slate-900">
                {slotForm.courseId ? (
                  <>
                    Filière: {slotForm.field || '-'}<br />
                    Niveau: {slotForm.level || '-'}<br />
                    Spécialité: {slotForm.specialty || '-'}<br />
                    Enseignant: <span className="text-[#002A22] font-bold">{slotForm.teacherName || '-'}</span><br />
                  </>
                ) : (
                  <span className="text-slate-400 italic">Sélectionnez un cours pour voir les détails</span>
                )}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Semestre (Hérité du cours)</label>
              <select
                value={slotForm.semester}
                onChange={(e) => setSlotForm(prev => ({ ...prev, semester: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:outline-none"
                disabled
              >
                <option value="">Semestre du cours</option>
                {semesters.map(semester => (
                  <option key={semester.id} value={semester.id}>{semester.name}</option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="flex justify-end gap-3">
            <button
              onClick={() => setShowSlotForm(false)}
              className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Annuler
            </button>
            <button
              onClick={handleCreateSlot}
              disabled={!slotForm.day || !slotForm.startTime || !slotForm.endTime || !slotForm.courseId || !slotForm.roomId || !slotForm.semester || !slotForm.teacherName || slotForm.teacherName === 'Non assigné'}
              className="px-4 py-2 bg-[#002A22] text-white rounded-lg hover:bg-[#003a30] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Créer le créneau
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
            placeholder="Rechercher un créneau..." 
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

      {/* Emploi du temps global */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h2 className="font-bold text-slate-900">Emploi du temps global</h2>
          <p className="text-sm text-slate-500 mt-1">Vue d'ensemble de tous les créneaux</p>
        </div>
        
        <div className="overflow-x-auto">
          <div className="min-w-[1200px]">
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
                const daySlots = schedule
                  .filter(slot => slot.day.trim().toLowerCase() === day.trim().toLowerCase())
                  .sort((a, b) => a.startTime.localeCompare(b.startTime));
                  
                return (
                  <div key={day} className="bg-white border-r border-slate-100 last:border-0 p-2 space-y-3">
                    {daySlots.map(slot => (
                      <motion.div
                        key={slot.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-3 rounded-xl text-white bg-[#002A22] shadow-sm flex flex-col gap-2"
                      >
                        <div className="flex items-center gap-2 text-[10px] font-bold opacity-80">
                          <Clock size={10} />
                          {slot.startTime} - {slot.endTime}
                        </div>
                        <div className="font-bold text-sm leading-tight">{getCourseName(slot.courseId)}</div>
                        <div className="flex items-center gap-1 text-xs opacity-90">
                          <MapPin size={10} />
                          <span>{getRoomName(slot.roomId)}</span>
                        </div>
                        <div className="text-[10px] opacity-75 mt-1 border-t border-white/10 pt-1">
                          {slot.field} • {slot.level}
                        </div>
                      </motion.div>
                    ))}
                    {daySlots.length === 0 && (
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

      {/* Liste des créneaux */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h2 className="font-bold text-slate-900">Liste des créneaux</h2>
          <p className="text-sm text-slate-500 mt-1">{schedule.length} créneau(x) programmé(s)</p>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                <th className="px-6 py-4">Jour</th>
                <th className="px-6 py-4">Heures</th>
                <th className="px-6 py-4">Cours</th>
                <th className="px-6 py-4">Salle</th>
                <th className="px-6 py-4">Filière</th>
                <th className="px-6 py-4">Niveau</th>
                <th className="px-6 py-4">Spécialité</th>
                <th className="px-6 py-4">Semestre</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSchedule.map((slot, index) => (

                <motion.tr
                  key={slot.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="hover:bg-slate-50 transition-colors"
                >
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium text-[#002A22]">
                      {slot.day}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Clock size={14} />
                      {slot.startTime} - {slot.endTime}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <BookOpen size={16} className="text-slate-400" />
                      <span className="text-sm text-slate-900">{getCourseName(slot.courseId)}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-slate-600">{getRoomName(slot.roomId)}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-medium text-[#002A22]">
                      {slot.field}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-medium text-[#002A22]">
                      {slot.level}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-medium text-[#002A22]">
                      {slot.specialty}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-medium text-[#002A22]">
                      {slot.semester}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                        <Edit size={16} />
                      </button>
                      <button 
                        onClick={() => handleDeleteSlot(slot.id)}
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
        
        {schedule.length === 0 && (
          <div className="text-center py-12">
            <Calendar size={48} className="text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">Aucun créneau programmé</p>
          </div>
        )}
      </div>
    </div>
  );
}
