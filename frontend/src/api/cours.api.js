import api from './axios.js';

export const coursAPI = {
  // Tous les cours
  getAllCours: async () => {
    const response = await api.get('/cours');
    return response.data;
  },

  // Cours par ID
  getCoursById: async (coursId) => {
    const response = await api.get(`/cours/${coursId}`);
    return response.data;
  },

  // Créer un cours
  createCours: async (coursData) => {
    const response = await api.post('/cours', coursData);
    return response.data;
  },

  // Mettre à jour un cours
  updateCours: async (coursId, coursData) => {
    const response = await api.put(`/cours/${coursId}`, coursData);
    return response.data;
  },

  // Supprimer un cours
  deleteCours: async (coursId) => {
    const response = await api.delete(`/cours/${coursId}`);
    return response.data;
  },

  // Cours par enseignant
  getCoursByEnseignant: async (enseignantId) => {
    const response = await api.get(`/cours/enseignant/${enseignantId}`);
    return response.data;
  },

  // Cours par semestre
  getCoursBySemestre: async (semestreId) => {
    const response = await api.get(`/cours/semestre/${semestreId}`);
    return response.data;
  }
};

export default coursAPI;
