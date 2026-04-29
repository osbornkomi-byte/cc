import etudiantAPI from '../api/etudiant.api.js';
import api from '../api/axios.js';

const cache: any = {};

export interface Grade {
  id: string;
  courseId: string;
  courseName: string;
  cc: number;
  exam: number;
  average: number;
  mention: string;
  semester: string;
}

export interface Bulletin {
  id: string;
  semester: string;
  studentName: string;
  studentId: string;
  grades: Grade[];
  generalAverage: number;
  classAverage: number;
  rank: number;
  totalStudents: number;
  appreciation: string;
  mention: string;
  date: string;
}

export interface Schedule {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
  courseName: string;
  room: string;
  teacher: string;
  semester: string;
}

export const studentService = {
  getGrades: async (etudiantId: string, semesterId?: string): Promise<Grade[]> => {
    const response = await etudiantAPI.getNotes(etudiantId, semesterId);
    if (!Array.isArray(response)) return [];
    
    return response.map((note: any) => ({
      id: note?.id?.toString() ?? Math.random().toString(),
      courseId: note?.cours_id?.toString() ?? '',
      courseName: note?.cours?.nom_cours ?? 'Cours inconnu',
      cc: note?.note_cc ?? 0,
      exam: note?.note_exam ?? 0,
      average: note?.moyenne ?? 0,
      mention: note?.mention ?? 'Non défini',
      semester: note?.semestre?.nom_semestre ?? 'Semestre inconnu'
    }));
  },

  getBulletin: async (etudiantId: string, semesterId: string): Promise<Bulletin> => {
    try {
      const response = await etudiantAPI.getBulletin(etudiantId, semesterId);
      
      const notesArray = response.note || [];
      const firstNote = notesArray[0];

      const mappedGrades: Grade[] = notesArray.map((n: any) => ({
        id: n?.id?.toString() ?? Math.random().toString(),
        courseId: n?.cours_id?.toString() ?? '',
        courseName: n?.cours?.nom_cours ?? 'Cours inconnu',
        cc: n?.note_cc ?? 0,
        exam: n?.note_exam ?? 0,
        average: n?.moyenne ?? 0,
        mention: n?.mention ?? 'Non défini',
        semester: `Semestre ${semesterId}`
      }));

      return {
        id: Math.random().toString(),
        semester: `Semestre ${semesterId}`,
        studentName: firstNote?.etudiant ? `${firstNote.etudiant.nom} ${firstNote.etudiant.prenom}` : 'Étudiant',
        studentId: etudiantId,
        grades: mappedGrades,
        generalAverage: response.moyenne_generale || 0,
        classAverage: 12.5,
        rank: 1,
        totalStudents: 30,
        appreciation: "Bon travail, continuez ainsi.",
        mention: "Bien",
        date: new Date().toLocaleDateString('fr-FR')
      };
    } catch (e) {
      console.error(e);
      return null as any;
    }
  },

  getSchedule: async (etudiantId: string, semesterId?: string): Promise<Schedule[]> => {
    try {
      const response = await etudiantAPI.getEmploiDuTemps(etudiantId, semesterId);
      if (!Array.isArray(response)) return [];
      
      return response.map((slot: any) => ({
        id: slot?.id?.toString() ?? Math.random().toString(),
        day: slot?.jour ? slot.jour.trim() : 'Lundi',
        startTime: slot?.heure_debut ?? '08:00',
        endTime: slot?.heure_fin ?? '10:00',
        courseName: slot?.cours?.nom_cours ?? 'Cours inconnu',
        room: slot?.salle?.nom_salle ?? 'Salle inconnue',
        teacher: slot?.cours?.enseignant 
          ? `${slot.cours.enseignant.nom ?? ''} ${slot.cours.enseignant.prenom ?? ''}`.trim() || 'Enseignant'
          : 'Enseignant',
        semester: slot?.semestre?.nom_semestre ?? 'Semestre'
      }));
    } catch (error) {
      console.error(error);
      return [];
    }
  },

  getSemesters: async (): Promise<any[]> => {
    if (cache.semesters) return cache.semesters;
    try {
      const response = await etudiantAPI.getSemestres();
      cache.semesters = response;
      return response;
    } catch {
      return [];
    }
  },

  getDashboardData: async (etudiantId: string, semesterId: string): Promise<any> => {
    try {
      const response = await api.get(`/student/stats/${etudiantId}?semestre_id=${semesterId}`);
      const data = response.data;
      
      return {
        grades: (data.grades || []).map((note: any) => ({
          id: note?.id?.toString() ?? Math.random().toString(),
          courseId: note?.cours_id?.toString() ?? '',
          courseName: note?.cours?.nom_cours ?? 'Cours inconnu',
          cc: note?.note_cc ?? 0,
          exam: note?.note_exam ?? 0,
          average: note?.moyenne ?? 0,
          mention: note?.mention ?? 'Non défini',
          semester: note?.semestre?.nom_semestre ?? 'Semestre inconnu'
        })),
        schedule: (data.schedule || []).map((slot: any) => ({
          id: slot?.id?.toString() ?? Math.random().toString(),
          day: slot?.jour ? slot.jour.trim() : 'Lundi',
          startTime: slot?.heure_debut ?? '08:00',
          endTime: slot?.heure_fin ?? '10:00',
          courseName: slot?.cours?.nom_cours ?? 'Cours inconnu',
          room: slot?.salle?.nom_salle ?? 'Salle inconnue',
          teacher: slot?.cours?.enseignant 
            ? `${slot.cours.enseignant.nom ?? ''} ${slot.cours.enseignant.prenom ?? ''}`.trim() || 'Enseignant'
            : 'Enseignant',
          semester: slot?.semestre?.nom_semestre ?? 'Semestre'
        })),
        bulletin: data.bulletin ? {
          id: Math.random().toString(),
          semester: `Semestre ${semesterId}`,
          studentName: data.bulletin.studentName || 'Étudiant',
          studentId: etudiantId,
          grades: (data.bulletin.note || []).map((n: any) => ({
             id: n?.id?.toString() ?? Math.random().toString(),
             courseName: n?.cours?.nom_cours ?? 'Cours inconnu',
             average: n?.moyenne ?? 0,
             mention: n?.mention ?? 'Non défini'
          })),
          generalAverage: data.bulletin.moyenne_generale || 0,
          rank: data.bulletin.rang || 0,
          totalStudents: data.bulletin.total_etudiants || 30
        } : null
      };
    } catch (error) {
      console.error('Erreur getDashboardData:', error);
      throw error;
    }
  }
};

export default studentService;
