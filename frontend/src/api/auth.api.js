import api from './axios.js';

export const authAPI = {
  // Connexion étudiant
  loginEtudiant: async (credentials) => {
    const response = await api.post('/etudiant/connexion', credentials);
    return response.data;
  },

  // Inscription étudiant
  inscriptionEtudiant: async (formData) => {
    const response = await api.post('/etudiant/inscription', formData);
    return response.data;
  },

  // Connexion enseignant
  loginEnseignant: async (credentials) => {
    const response = await api.post('/enseignant/connexion', credentials);
    return response.data;
  },

  // Connexion admin
  loginAdmin: async (credentials) => {
    const response = await api.post('/admin/connexion', credentials);
    return response.data;
  },

  // Rafraîchir le token
  refreshToken: async () => {
    const response = await api.post('/refresh-token');
    return response.data;
  },

  // Déconnexion
  logout: async () => {
    try {
      await api.post('/deconnexion');
    } catch (error) {
      // Ignorer l'erreur lors de la déconnexion
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
    }
  }
};

export default authAPI;
