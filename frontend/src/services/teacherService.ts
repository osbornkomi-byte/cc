import enseignantAPI from '../api/enseignant.api.js';
import noteAPI from '../api/note.api.js';
import absenceAPI from '../api/absence.api.js';
import emploiDuTempsAPI from '../api/emploiDuTemps.api.js';
import api from '../api/axios.js';

const cache: any = {};

export interface Course {
  id: string;
  name: string;
  field: string;
  level: string;
  specialty: string;
  semester: string;
  hourlyVolume: number;
  studentsCount: number;
}

export interface Student {
  id: string;
  name: string;
  email: string;
  studentId: string;
}

export interface Grade {
  id: string;
  studentId: string;
  courseId: string;
  cc: number;
  exam: number;
  average: number;
  semester: string;
}

export interface Absence {
  id: string;
  studentId: string;
  courseId: string;
  date: string;
  justified: boolean;
}

export interface TeacherSchedule {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
  courseName: string;
  room: string;
  semester: string;
}

export const teacherService = {
  getCourses: async (enseignantId: string): Promise<Course[]> => {
    try {
      const response = await enseignantAPI.getCours(enseignantId);
      if (!Array.isArray(response)) return [];

      return response.map((c: any) => ({
        id: c.id ? c.id.toString() : '',
        name: c.nom_cours || 'Cours inconnu',
        field: c.filiere ? c.filiere.nom_filiere : '-',
        level: c.niveau ? c.niveau.nom_niveau : '-',
        specialty: '-',
        semester: c.semestre ? c.semestre.nom_semestre : '-',
        hourlyVolume: c.volume_horaire || 0,
        studentsCount: 30
      }));
    } catch {
      return [];
    }
  },

  // Récupérer les étudiants d'un cours
  getStudentsByCourse: async (courseId: string): Promise<Student[]> => {
    const response = await enseignantAPI.getEtudiantsByCours(courseId);
    return response;
  },

  getGradesByCourse: async (courseId: string, semester: string): Promise<Grade[]> => {
    try {
      const response = await noteAPI.getNotesByCours(courseId);
      if (!Array.isArray(response)) return [];

      return response.map((n: any) => ({
        id: n.id ? n.id.toString() : '',
        studentId: n.etudiant_id ? n.etudiant_id.toString() : '',
        courseId: n.cours_id ? n.cours_id.toString() : '',
        cc: n.note_cc || 0,
        exam: n.note_exam || 0,
        average: n.moyenne || 0,
        semester: n.semestre ? n.semestre.nom_semestre : ''
      }));
    } catch {
      return [];
    }
  },

  // Sauvegarder les notes
  saveGrades: async (courseId: string, grades: { id?: string; studentId: string; cc: number; exam: number }[], semester: string): Promise<void> => {
    const formattedSemId = semester.replace('Semestre ', '');

    const payload = grades.map(grade => ({
      etudiant_id: grade.studentId,
      cours_id: courseId,
      note_cc: grade.cc,
      note_exam: grade.exam,
      semestre_id: formattedSemId
    }));

    await noteAPI.batchSave(payload);
  },

  // Récupérer les absences d'un cours
  getAbsencesByCourse: async (courseId: string, date: string): Promise<Absence[]> => {
    const response = await absenceAPI.getAbsencesByCours(courseId);
    return response.filter(absence => absence.date === date);
  },

  // Enregistrer les absences
  saveAbsences: async (courseId: string, absences: { studentId: string; present: boolean }[], date: string): Promise<void> => {
    const absentStudents = absences.filter(a => !a.present);
    const promises = absentStudents.map(student =>
      absenceAPI.createAbsence({
        etudiant_id: student.studentId,
        cours_id: courseId,
        date_absence: date,
        justifiee: false
      })
    );
    await Promise.all(promises);
  },

  getSchedule: async (enseignantId: string, semestreId?: string): Promise<TeacherSchedule[]> => {
    try {
      const response = await emploiDuTempsAPI.getEmploiDuTempsByEnseignant(enseignantId, semestreId);
      if (!Array.isArray(response)) return [];

      return response.map((slot: any) => ({
        id: slot.id ? slot.id.toString() : Math.random().toString(),
        day: slot.jour ? slot.jour.trim() : 'Lundi',
        startTime: slot.heure_debut || '08:00',
        endTime: slot.heure_fin || '10:00',
        courseName: slot.cours ? slot.cours.nom_cours : 'Cours inconnu',
        room: slot.salle ? slot.salle.nom_salle : 'Salle',
        semester: slot.semestre ? slot.semestre.nom_semestre : 'Semestre'
      }));
    } catch {
      return [];
    }
  },

  // Récupérer la liste des semestres
  getSemesters: async (): Promise<any[]> => {
    if (cache.semesters) return cache.semesters;
    try {
      const response = await api.get('/semestre');
      cache.semesters = response.data;
      return response.data;
    } catch {
      return [];
    }
  },

  getDashboardData: async (teacherId: string, semesterId?: string): Promise<any> => {
    try {
      const semQuery = semesterId ? `?semestre_id=${semesterId}` : '';
      const response = await api.get(`/teacher/stats/${teacherId}${semQuery}`);
      const data = response.data;

      return {
        courses: (data.courses || []).map((c: any) => ({
          id: c.id ? c.id.toString() : '',
          name: c.nom_cours || 'Cours inconnu',
          field: c.filiere ? c.filiere.nom_filiere : '-',
          level: c.niveau ? c.niveau.nom_niveau : '-',
          specialty: '-',
          semester: c.semestre ? c.semestre.nom_semestre : '-',
          hourlyVolume: c.volume_horaire || 0,
          studentsCount: 30
        })),
        schedule: (data.schedule || []).map((slot: any) => ({
          id: slot.id ? slot.id.toString() : Math.random().toString(),
          day: slot.jour ? slot.jour.trim() : 'Lundi',
          startTime: slot.heure_debut || '08:00',
          endTime: slot.heure_fin || '10:00',
          courseName: slot.cours ? slot.cours.nom_cours : 'Cours inconnu',
          room: slot.salle ? slot.salle.nom_salle : 'Salle',
          semester: slot.semestre ? slot.semestre.nom_semestre : 'Semestre'
        }))
      };
    } catch (error) {
      console.error('Erreur getDashboardData:', error);
      throw error;
    }
  }
};

export default teacherService;
