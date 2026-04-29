import { useAuth } from '../store/AuthContext';

export const useCurrentUser = () => {
  const { token, role, user } = useAuth();
  
  const getCurrentUserId = () => {
    if (user) return user.id;
    
    // Fallback vers localStorage
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    
    const userData = JSON.parse(userStr);
    return userData.id;
  };

  const getCurrentUserData = () => {
    if (user) return user;
    
    // Fallback vers localStorage
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    
    return JSON.parse(userStr);
  };

  return {
    token,
    role,
    user,
    getCurrentUserId,
    getCurrentUserData,
    isAuthenticated: !!token
  };
};

export default useCurrentUser;
