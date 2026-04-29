import api from './axios.js';

export const absenceAPI = {
  // Absences par étudiant
  getAbsencesByEtudiant: async (etudiantId) => {
    const response = await api.get(`/absence/etudiant/${etudiantId}`);
    return response.data;
  },

  // Absences par cours
  getAbsencesByCours: async (coursId) => {
    const response = await api.get(`/absence/cours/${coursId}`);
    return response.data;
  },

  // Créer une absence
  createAbsence: async (absenceData) => {
    const response = await api.post('/absence', absenceData);
    return response.data;
  },

  // Justifier une absence
  justifyAbsence: async (absenceId, justification) => {
    const response = await api.put(`/absence/${absenceId}/justifier`, { justification });
    return response.data;
  },

  // Supprimer une absence
  deleteAbsence: async (absenceId) => {
    const response = await api.delete(`/absence/${absenceId}`);
    return response.data;
  },

  // Statistiques des absences
  getStatsByEtudiant: async (etudiantId) => {
    const response = await api.get(`/absence/stats/etudiant/${etudiantId}`);
    return response.data;
  },

  getStatsByCours: async (coursId) => {
    const response = await api.get(`/absence/stats/cours/${coursId}`);
    return response.data;
  },

  // Signaler une absence en masse
  signalerAbsences: async (coursId, date, absences) => {
    const response = await api.post(`/absence/signaler/${coursId}`, { date, absences });
    return response.data;
  }
};

export default absenceAPI;
