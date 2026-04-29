import api from './axios.js';

export const enseignantAPI = {
  // Cours de l'enseignant
  getCours: async (enseignantId) => {
    const response = await api.get(`/cours/enseignant/${enseignantId}`);
    return response.data;
  },

  // Notes
  getNotesByCours: async (coursId) => {
    const response = await api.get(`/note/cours/${coursId}`);
    return response.data;
  },

  createNote: async (noteData) => {
    const response = await api.post('/note', noteData);
    return response.data;
  },

  updateNote: async (noteId, noteData) => {
    const response = await api.put(`/note/${noteId}`, noteData);
    return response.data;
  },

  deleteNote: async (noteId) => {
    const response = await api.delete(`/note/${noteId}`);
    return response.data;
  },

  // Absences
  getAbsencesByCours: async (coursId) => {
    const response = await api.get(`/absence/cours/${coursId}`);
    return response.data;
  },

  createAbsence: async (absenceData) => {
    const response = await api.post('/absence', absenceData);
    return response.data;
  },

  // Emploi du temps
  getEmploiDuTemps: async (semestreId) => {
    const response = await api.get(`/emploi_du_temps/semestre/${semestreId}`);
    return response.data;
  },

  // Étudiants d'un cours
  getEtudiantsByCours: async (coursId) => {
    try {
      // Fallback: la route spécifique par cours n'existe pas dans api.php
      const response = await api.get(`/etudiant`);
      if (Array.isArray(response.data)) {
        return response.data.map(e => ({
          id: e.id,
          name: `${e.nom} ${e.prenom}`,
          email: e.email,
          studentId: e.id.toString()
        }));
      }
      return [];
    } catch (e) {
      return [];
    }
  },

  // Profil enseignant
  getProfil: async (enseignantId) => {
    const response = await api.get(`/enseignant/${enseignantId}`);
    return response.data;
  },

  updateProfil: async (enseignantId, data) => {
    const response = await api.put(`/enseignant/${enseignantId}`, data);
    return response.data;
  }
};

export default enseignantAPI;
