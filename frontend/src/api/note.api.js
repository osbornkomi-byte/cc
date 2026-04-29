import api from './axios.js';

export const noteAPI = {
  // Notes par étudiant
  getNotesByEtudiant: async (etudiantId, semestreId = null) => {
    const params = semestreId ? `?semestre_id=${semestreId}` : '';
    const response = await api.get(`/note/etudiant/${etudiantId}${params}`);
    return response.data;
  },

  // Notes par cours
  getNotesByCours: async (coursId) => {
    const response = await api.get(`/note/cours/${coursId}`);
    return response.data;
  },

  // Bulletin
  getBulletin: async (etudiantId, semestreId) => {
    const response = await api.get(`/note/bulletin/${etudiantId}/${semestreId}`);
    return response.data;
  },

  // Créer une note
  createNote: async (noteData) => {
    const response = await api.post('/note', noteData);
    return response.data;
  },

  // Mettre à jour une note
  updateNote: async (noteId, noteData) => {
    const response = await api.put(`/note/${noteId}`, noteData);
    return response.data;
  },

  // Sauvegarde groupée
  batchSave: async (notesData) => {
    const response = await api.post('/note/batch', { notes: notesData });
    return response.data;
  },

  // Supprimer une note
  deleteNote: async (noteId) => {
    const response = await api.delete(`/note/${noteId}`);
    return response.data;
  },

  // Statistiques des notes
  getStatsByCours: async (coursId) => {
    const response = await api.get(`/note/stats/cours/${coursId}`);
    return response.data;
  },

  getStatsByEtudiant: async (etudiantId, semestreId) => {
    const response = await api.get(`/note/stats/etudiant/${etudiantId}/${semestreId}`);
    return response.data;
  }
};

export default noteAPI;
