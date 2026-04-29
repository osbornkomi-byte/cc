import api from './axios.js';

export const etudiantAPI = {
  // Notes
  getNotes: async (etudiantId, semestreId = null) => {
    const params = semestreId ? `?semestre_id=${semestreId}` : '';
    const response = await api.get(`/note/etudiant/${etudiantId}${params}`);
    return response.data;
  },

  // Bulletin
  getBulletin: async (etudiantId, semestreId) => {
    const response = await api.get(`/note/bulletin/${etudiantId}/${semestreId}`);
    return response.data;
  },

  // Emploi du temps
  getEmploiDuTemps: async (etudiantId, semestreId = null) => {
    const params = semestreId ? `?semestre_id=${semestreId}` : '';
    const response = await api.get(`/emploi_du_temps/etudiant/${etudiantId}${params}`);
    return response.data;
  },

  // Profil étudiant
  getProfil: async (etudiantId) => {
    const response = await api.get(`/etudiant/${etudiantId}`);
    return response.data;
  },

  // Mettre à jour le profil
  updateProfil: async (etudiantId, data) => {
    const response = await api.put(`/etudiant/${etudiantId}`, data);
    return response.data;
  },

  // Absences de l'étudiant
  getAbsences: async (etudiantId) => {
    const response = await api.get(`/absence/etudiant/${etudiantId}`);
    return response.data;
  },

  // Semestres
  getSemestres: async () => {
    const response = await api.get('/semestre');
    return response.data;
  }
};

export default etudiantAPI;
