import api from './axios.js';

export const structureAPI = {
  // Filières
  getFilieres: async () => {
    const response = await api.get('/filiere');
    return response.data;
  },

  createFiliere: async (filiereData) => {
    const response = await api.post('/filiere', filiereData);
    return response.data;
  },

  updateFiliere: async (filiereId, filiereData) => {
    const response = await api.put(`/filiere/${filiereId}`, filiereData);
    return response.data;
  },

  deleteFiliere: async (filiereId) => {
    const response = await api.delete(`/filiere/${filiereId}`);
    return response.data;
  },

  // Niveaux
  getNiveaux: async () => {
    const response = await api.get('/niveau');
    return response.data;
  },

  createNiveau: async (niveauData) => {
    const response = await api.post('/niveau', niveauData);
    return response.data;
  },

  updateNiveau: async (niveauId, niveauData) => {
    const response = await api.put(`/niveau/${niveauId}`, niveauData);
    return response.data;
  },

  deleteNiveau: async (niveauId) => {
    const response = await api.delete(`/niveau/${niveauId}`);
    return response.data;
  },

  // Spécialités
  getSpecialites: async () => {
    const response = await api.get('/specialite');
    return response.data;
  },

  createSpecialite: async (specialiteData) => {
    const response = await api.post('/specialite', specialiteData);
    return response.data;
  },

  updateSpecialite: async (specialiteId, specialiteData) => {
    const response = await api.put(`/specialite/${specialiteId}`, specialiteData);
    return response.data;
  },

  deleteSpecialite: async (specialiteId) => {
    const response = await api.delete(`/specialite/${specialiteId}`);
    return response.data;
  },

  // Semestres
  getSemestres: async () => {
    const response = await api.get('/semestre');
    return response.data;
  },

  createSemestre: async (semestreData) => {
    const response = await api.post('/semestre', semestreData);
    return response.data;
  },

  updateSemestre: async (semestreId, semestreData) => {
    const response = await api.put(`/semestre/${semestreId}`, semestreData);
    return response.data;
  },

  deleteSemestre: async (semestreId) => {
    const response = await api.delete(`/semestre/${semestreId}`);
    return response.data;
  },

  // Salles
  getSalles: async () => {
    const response = await api.get('/salle');
    return response.data;
  },

  createSalle: async (salleData) => {
    const response = await api.post('/salle', salleData);
    return response.data;
  },

  updateSalle: async (salleId, salleData) => {
    const response = await api.put(`/salle/${salleId}`, salleData);
    return response.data;
  },

  deleteSalle: async (salleId) => {
    const response = await api.delete(`/salle/${salleId}`);
    return response.data;
  },

  // Relations et dépendances
  getSpecialitesByFiliere: async (filiereId) => {
    const response = await api.get(`/specialite/filiere/${filiereId}`);
    return response.data;
  }
};

export default structureAPI;
