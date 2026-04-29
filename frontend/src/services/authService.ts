import { authAPI } from '../api/auth.api.js';
import { useAuth } from '../store/AuthContext';

export const authService = {
  // Connexion étudiant
  loginEtudiant: async (email: string, password: string) => {
    try {
      const response = await authAPI.loginEtudiant({ email, password });
      const { token, user } = response;
      
      // Stocker les informations
      localStorage.setItem('token', token);
      localStorage.setItem('role', 'etudiant');
      localStorage.setItem('user', JSON.stringify(user));
      
      return { success: true, user };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Erreur de connexion' 
      };
    }
  },

  // Connexion enseignant
  loginEnseignant: async (email: string, password: string) => {
    try {
      const response = await authAPI.loginEnseignant({ email, password });
      const { token, user } = response;
      
      // Stocker les informations
      localStorage.setItem('token', token);
      localStorage.setItem('role', 'enseignant');
      localStorage.setItem('user', JSON.stringify(user));
      
      return { success: true, user };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Erreur de connexion' 
      };
    }
  },

  // Connexion admin
  loginAdmin: async (email: string, password: string) => {
    try {
      const response = await authAPI.loginAdmin({ email, password });
      const { token, user } = response;
      
      // Stocker les informations
      localStorage.setItem('token', token);
      localStorage.setItem('role', 'admin');
      localStorage.setItem('user', JSON.stringify(user));
      
      return { success: true, user };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Erreur de connexion' 
      };
    }
  },

  // Déconnexion
  logout: async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      // Ignorer l'erreur lors de la déconnexion
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
  },

  // Obtenir l'utilisateur connecté
  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  // Vérifier si l'utilisateur est authentifié
  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  },

  // Obtenir le rôle de l'utilisateur
  getRole: () => {
    return localStorage.getItem('role');
  }
};

export default authService;
