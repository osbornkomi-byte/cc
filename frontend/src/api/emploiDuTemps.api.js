import api from './axios.js';

export const emploiDuTempsAPI = {
  // Tous les emplois du temps
  getAllEmploiDuTemps: async () => {
    const response = await api.get('/emploi_du_temps');
    return response.data;
  },

  // Emploi du temps par semestre
  getEmploiDuTempsBySemestre: async (semestreId) => {
    const response = await api.get(`/emploi_du_temps/semestre/${semestreId}`);
    return response.data;
  },

  // Emploi du temps par enseignant
  getEmploiDuTempsByEnseignant: async (enseignantId, semestreId = null) => {
    const params = semestreId ? `?semestre_id=${semestreId}` : '';
    const response = await api.get(`/emploi_du_temps/enseignant/${enseignantId}${params}`);
    return response.data;
  },

  // Emploi du temps par étudiant
  getEmploiDuTempsByEtudiant: async (etudiantId, semestreId = null) => {
    const params = semestreId ? `?semestre_id=${semestreId}` : '';
    const response = await api.get(`/emploi_du_temps/etudiant/${etudiantId}${params}`);
    return response.data;
  },

  // Créer un créneau d'emploi du temps
  createCreneau: async (creneauData) => {
    const response = await api.post('/emploi_du_temps', creneauData);
    return response.data;
  },

  // Mettre à jour un créneau
  updateCreneau: async (creneauId, creneauData) => {
    const response = await api.put(`/emploi_du_temps/${creneauId}`, creneauData);
    return response.data;
  },

  // Supprimer un créneau
  deleteCreneau: async (creneauId) => {
    const response = await api.delete(`/emploi_du_temps/${creneauId}`);
    return response.data;
  },

  // Emploi du temps par salle
  getEmploiDuTempsBySalle: async (salleId) => {
    const response = await api.get(`/emploi_du_temps/salle/${salleId}`);
    return response.data;
  },

  // Vérifier les conflits
  checkConflits: async (creneauData) => {
    const response = await api.post('/emploi_du_temps/check-conflits', creneauData);
    return response.data;
  }
};

export default emploiDuTempsAPI;
