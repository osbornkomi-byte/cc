import structureAPI from '../api/structure.api.js';
import coursAPI from '../api/cours.api.js';
import emploiDuTempsAPI from '../api/emploiDuTemps.api.js';
import api from '../api/axios.js';

// Interfaces pour les utilisateurs
export interface Teacher {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  hireDate: string;
}

export interface Student {
  id: string;
  name: string;
  email: string;
  studentId: string;
  field: string;
  level: string;
  specialty: string;
  semester: string;
  enrollmentDate: string;
}

// Interfaces pour les cours
export interface Course {
  id: string;
  code: string;
  name: string;
  hourlyVolume: number;
  credits: number;
  teacherId: string;
  teacherName: string;
  fieldId: string;
  fieldName: string;
  levelId: string;
  levelName: string;
  specialtyId?: string;
  specialtyName?: string;
  semesterId: string;
  semesterName: string;
}

// Interfaces pour les structures académiques
export interface Field {
  id: string;
  name: string;
  description: string;
}

export interface Level {
  id: string;
  name: string;
  fieldId: string;
}

export interface Specialty {
  id: string;
  name: string;
  levelId: string;
}

export interface Semester {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

// Interfaces pour les salles
export interface Room {
  id: string;
  name: string;
  capacity: number;
  type: string;
  equipment: string[];
}

// Interfaces pour l'emploi du temps
export interface ScheduleSlot {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
  courseId: string;
  roomId: string;
  field: string;
  level: string;
  specialty: string;
  semester: string;
}

// Cache pour les données statiques
const serviceCache: Record<string, { data: any, timestamp: number }> = {};
const CACHE_TTL = 1000 * 60 * 5; // 5 minutes

const getFromCache = (key: string) => {
  const cached = serviceCache[key];
  if (cached && (Date.now() - cached.timestamp < CACHE_TTL)) {
    return cached.data;
  }
  return null;
};

const setInCache = (key: string, data: any) => {
  serviceCache[key] = { data, timestamp: Date.now() };
};

export const adminService = {
  // GESTION DES UTILISATEURS

  getTeachers: async (): Promise<Teacher[]> => {
    const response = await api.get('/enseignant');
    if (!Array.isArray(response.data)) return [];
    return response.data.map((t: any) => ({
      id: t.id ? t.id.toString() : '',
      name: `${t.nom || ''} ${t.prenom || ''}`.trim(),
      email: t.email || '',
      phone: '-',
      department: t.departement || 'Général',
      hireDate: t.created_at ? t.created_at.substring(0, 10) : ''
    }));
  },

  addTeacher: async (teacher: Omit<Teacher, 'id'>): Promise<Teacher> => {
    const [nom, ...prenomParts] = teacher.name.split(' ');
    const prenom = prenomParts.join(' ').trim() || 'Professeur';
    const payload = {
      nom: nom || 'Enseignant',
      prenom: prenom,
      email: teacher.email,
      password: 'password123',
      departement: teacher.department || null
    };
    const response = await api.post('/enseignant', payload);
    return response.data;
  },

  deleteTeacher: async (teacherId: string): Promise<void> => {
    await api.delete(`/enseignant/${teacherId}`);
  },

  getStudents: async (filters?: { field?: string; level?: string; specialty?: string }): Promise<Student[]> => {
    const params = new URLSearchParams();
    if (filters?.field) params.append('field', filters.field);
    if (filters?.level) params.append('level', filters.level);
    if (filters?.specialty) params.append('specialty', filters.specialty);

    const response = await api.get(`/etudiant?${params.toString()}`);
    if (!Array.isArray(response.data)) return [];
    return response.data.map((s: any) => ({
      id: s.id ? s.id.toString() : '',
      name: `${s.nom || ''} ${s.prenom || ''}`.trim(),
      email: s.email || '',
      studentId: s.id ? s.id.toString() : '',
      field: s.filiere_id ? s.filiere_id.toString() : '',
      level: s.niveau_id ? s.niveau_id.toString() : '',
      specialty: s.specialite_id ? s.specialite_id.toString() : '',
      semester: 'Semestre',
      enrollmentDate: s.created_at ? s.created_at.substring(0, 10) : ''
    }));
  },

  deleteStudent: async (studentId: string): Promise<void> => {
    await api.delete(`/etudiant/${studentId}`);
  },

  getCourses: async (): Promise<Course[]> => {
    try {
      const responseData = await coursAPI.getAllCours();
      const courses = Array.isArray(responseData) ? responseData : (responseData?.data || []);
      
      return courses.map((c: any) => ({
        id: c?.id?.toString() ?? '',
        code: c?.code_cours ?? `C${c?.id}`,
        name: c?.nom_cours ?? 'Cours',
        hourlyVolume: c?.volume_horaire ?? 0,
        credits: c?.credits ?? 0,
        teacherId: c?.enseignant_id?.toString() ?? '',
        teacherName: c?.enseignant ? `${c.enseignant.nom} ${c.enseignant.prenom}` : 'Non assigné',
        fieldId: c?.filiere_id?.toString() ?? '',
        fieldName: c?.filiere?.nom_filiere ?? '-',
        levelId: c?.niveau_id?.toString() ?? '',
        levelName: c?.niveau?.nom_niveau ?? '-',
        specialtyId: c?.specialite_id?.toString(),
        specialtyName: c?.specialite?.nom_specialite ?? '-',
        semesterId: c?.semestre_id?.toString() ?? '',
        semesterName: c?.semestre?.nom_semestre ?? '-'
      }));
    } catch (error) {
      console.error('Erreur dans adminService.getCourses:', error);
      return [];
    }
  },

  createCourse: async (course: Omit<Course, 'id'>): Promise<Course> => {
    const payload = {
      nom_cours: course.name,
      code_cours: course.code,
      volume_horaire: course.hourlyVolume,
      credits: course.credits,
      enseignant_id: course.teacherId,
      filiere_id: course.fieldId,
      niveau_id: course.levelId,
      specialite_id: course.specialtyId,
      semestre_id: course.semesterId
    };
    const response = await coursAPI.createCours(payload);
    return response?.cours || response;
  },

  deleteCourse: async (courseId: string): Promise<void> => {
    await coursAPI.deleteCours(courseId);
  },

  // GESTION DES STRUCTURES
  getFields: async (): Promise<Field[]> => {
    const cached = getFromCache('fields');
    if (cached) return cached;
    
    const response = await structureAPI.getFilieres();
    if (!Array.isArray(response)) return [];
    const data = response.map((f: any) => ({ id: f.id, name: f.nom_filiere, description: '' }));
    setInCache('fields', data);
    return data;
  },

  addField: async (field: Omit<Field, 'id'>): Promise<Field> => {
    const payload = { nom_filiere: field.name };
    const response = await structureAPI.createFiliere(payload);
    return response;
  },

  getLevels: async (): Promise<Level[]> => {
    const cached = getFromCache('levels');
    if (cached) return cached;
    
    const response = await structureAPI.getNiveaux();
    if (!Array.isArray(response)) return [];
    const data = response.map((l: any) => ({ id: l.id, name: l.nom_niveau, fieldId: l.filiere_id }));
    setInCache('levels', data);
    return data;
  },

  addLevel: async (level: Omit<Level, 'id'>): Promise<Level> => {
    const payload = { nom_niveau: level.name, filiere_id: level.fieldId };
    const response = await structureAPI.createNiveau(payload);
    return response;
  },

  getSpecialties: async (): Promise<Specialty[]> => {
    const response = await structureAPI.getSpecialites();
    if (!Array.isArray(response)) return [];
    return response.map((s: any) => ({ id: s.id, name: s.nom_specialite, levelId: s.filiere_id || s.niveau_id }));
  },

  addSpecialty: async (specialty: Omit<Specialty, 'id'>): Promise<Specialty> => {
    const payload = { nom_specialite: specialty.name, filiere_id: specialty.levelId }; // Utilise levelId comme solution de repli pour filiere_id si nécessaire
    const response = await structureAPI.createSpecialite(payload);
    return response;
  },

  getSemesters: async (): Promise<Semester[]> => {
    const response = await structureAPI.getSemestres();
    if (!Array.isArray(response)) return [];
    return response.map((s: any) => ({ 
      id: s.id, 
      name: s.nom_semestre, 
      startDate: s.date_debut, 
      endDate: s.date_fin,
      isActive: true
    }));
  },

  addSemester: async (semester: Omit<Semester, 'id'>): Promise<Semester> => {
    const payload = { nom_semestre: semester.name, date_debut: semester.startDate, date_fin: semester.endDate };
    const response = await structureAPI.createSemestre(payload);
    return response;
  },

  // GESTION DES SALLES
  getRooms: async (): Promise<Room[]> => {
    const cached = getFromCache('rooms');
    if (cached) return cached;
    
    const response = await structureAPI.getSalles();
    if (!Array.isArray(response)) return [];
    const data = response.map((r: any) => ({
      id: r.id ? r.id.toString() : '',
      name: r.nom_salle || 'Salle',
      capacity: r.capacite || 30,
      type: 'Classique',
      equipment: ['Projecteur', 'Tableau']
    }));
    setInCache('rooms', data);
    return data;
  },

  addRoom: async (room: Omit<Room, 'id'>): Promise<Room> => {
    const payload = { nom_salle: room.name, capacite: room.capacity };
    const response = await structureAPI.createSalle(payload);
    return response;
  },

  updateRoom: async (roomId: string, room: Partial<Room>): Promise<Room> => {
    const response = await structureAPI.updateSalle(roomId, room);
    return response;
  },

  deleteRoom: async (roomId: string): Promise<void> => {
    await structureAPI.deleteSalle(roomId);
  },

  // GESTION DES EMPLOIS DU TEMPS
  getDashboardStats: async (): Promise<any> => {
    const response = await api.get('/admin/stats');
    return response.data;
  },

  getRecentActivity: async (): Promise<any[]> => {
    try {
      const response = await api.get('/admin/recent-activity'); // Assuming this exists or we add it
      return response.data;
    } catch {
      return [];
    }
  },

  getAdminDashboardData: async (): Promise<any> => {
    const response = await api.get('/admin/dashboard-data');
    return response.data;
  },

  getSchedule: async (): Promise<ScheduleSlot[]> => {

    const response = await emploiDuTempsAPI.getAllEmploiDuTemps();
    if (!Array.isArray(response)) return [];
    return response.map((s: any) => ({
      id: s?.id?.toString() ?? '',
      day: s?.jour ? s.jour.trim() : 'Lundi',
      startTime: s?.heure_debut ? s.heure_debut.substring(0, 5) : '08:00',
      endTime: s?.heure_fin ? s.heure_fin.substring(0, 5) : '10:00',
      courseId: s?.cours_id?.toString() ?? '',
      roomId: s?.salle_id?.toString() ?? '',
      field: s?.cours?.filiere?.nom_filiere ?? '-',
      level: s?.cours?.niveau?.nom_niveau ?? '-',
      specialty: s?.cours?.specialite?.nom_specialite ?? '-',
      semester: s?.semestre?.nom_semestre ?? '-'
    }));
  },

  createScheduleSlot: async (slot: Omit<ScheduleSlot, 'id'>): Promise<ScheduleSlot> => {
    const payload = {
      jour: slot.day,
      heure_debut: slot.startTime.length >= 5 ? slot.startTime.substring(0, 5) : slot.startTime,
      heure_fin: slot.endTime.length >= 5 ? slot.endTime.substring(0, 5) : slot.endTime,
      cours_id: slot.courseId,
      salle_id: slot.roomId,
      semestre_id: slot.semester
    };
    const response = await emploiDuTempsAPI.createCreneau(payload);
    return response;
  },

  // CONSOLIDATED DATA FETCHING
  getAdminMetadata: async (): Promise<any> => {
    const cached = getFromCache('admin_metadata');
    if (cached) return cached;
    
    const response = await api.get('/admin/metadata');
    setInCache('admin_metadata', response.data);
    return response.data;
  },

  getAdminUsersPageData: async (): Promise<any> => {
    const response = await api.get('/admin/users-page');
    const data = response.data;
    
    return {
      teachers: (data.teachers || []).map((t: any) => ({
        id: t.id ? t.id.toString() : '',
        name: `${t.nom || ''} ${t.prenom || ''}`.trim(),
        email: t.email || '',
        phone: '-',
        department: t.departement || 'Général',
        hireDate: t.created_at ? t.created_at.substring(0, 10) : ''
      })),
      students: (data.students || []).map((s: any) => ({
        id: s.id ? s.id.toString() : '',
        name: `${s.nom || ''} ${s.prenom || ''}`.trim(),
        email: s.email || '',
        studentId: s.id ? s.id.toString() : '',
        field: s.filiere_id ? s.filiere_id.toString() : '',
        level: s.niveau_id ? s.niveau_id.toString() : '',
        specialty: s.specialite_id ? s.specialite_id.toString() : '',
        semester: 'Semestre',
        enrollmentDate: s.created_at ? s.created_at.substring(0, 10) : ''
      })),
      metadata: data.metadata
    };
  },

  getAdminCoursesPageData: async (): Promise<any> => {
    const response = await api.get('/admin/courses-page');
    const data = response.data;
    
    return {
      courses: (data.courses || []).map((c: any) => ({
        id: c?.id?.toString() ?? '',
        code: c?.code_cours ?? `C${c?.id}`,
        name: c?.nom_cours ?? 'Cours',
        hourlyVolume: c?.volume_horaire ?? 0,
        credits: c?.credits ?? 0,
        teacherId: c?.enseignant_id?.toString() ?? '',
        teacherName: c?.enseignant ? `${c.enseignant.nom} ${c.enseignant.prenom}` : 'Non assigné',
        fieldId: c?.filiere_id?.toString() ?? '',
        fieldName: c?.filiere?.nom_filiere ?? '-',
        levelId: c?.niveau_id?.toString() ?? '',
        levelName: c?.niveau?.nom_niveau ?? '-',
        specialtyId: c?.specialite_id?.toString(),
        specialtyName: c?.specialite?.nom_specialite ?? '-',
        semesterId: c?.semestre_id?.toString() ?? '',
        semesterName: c?.semestre?.nom_semestre ?? '-'
      })),
      teachers: (data.teachers || []).map((t: any) => ({
        id: t.id ? t.id.toString() : '',
        name: `${t.nom || ''} ${t.prenom || ''}`.trim()
      })),
      metadata: data.metadata
    };
  },

  getAdminSchedulePageData: async (): Promise<any> => {
    const response = await api.get('/admin/schedule-page');
    const data = response.data;
    
    return {
      schedule: (data.schedule || []).map((s: any) => ({
        id: s?.id?.toString() ?? '',
        day: s?.jour ? s.jour.trim() : 'Lundi',
        startTime: s?.heure_debut ? s.heure_debut.substring(0, 5) : '08:00',
        endTime: s?.heure_fin ? s.heure_fin.substring(0, 5) : '10:00',
        courseId: s?.cours_id?.toString() ?? '',
        roomId: s?.salle_id?.toString() ?? '',
        field: s?.cours?.filiere?.nom_filiere ?? '-',
        level: s?.cours?.niveau?.nom_niveau ?? '-',
        specialty: s?.cours?.specialite?.nom_specialite ?? '-',
        semester: s?.semestre?.nom_semestre ?? '-'
      })),
      courses: (data.courses || []).map((c: any) => ({
        id: c.id.toString(),
        name: c.nom_cours,
        fieldName: c.filiere?.nom_filiere || '-',
        levelName: c.niveau?.nom_niveau || '-',
        specialtyName: c.specialite?.nom_specialite || '',
        semesterId: c.semestre_id?.toString() || '',
        teacherName: c.enseignant ? `${c.enseignant.nom} ${c.enseignant.prenom}` : 'Non assigné'
      })),
      rooms: (data.rooms || []).map((r: any) => ({
        id: r.id.toString(),
        name: r.nom_salle
      })),
      metadata: data.metadata
    };
  },


  // Utilitaires supprimés
};

export default adminService;
