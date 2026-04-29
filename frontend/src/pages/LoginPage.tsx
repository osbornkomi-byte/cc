import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  ArrowLeft,
  User, 
  Lock, 
  AlertCircle, 
  Eye, 
  EyeOff,
  Mail,
  ShieldCheck,
  GraduationCap,
  BookOpen,
  Users,
  Zap,
  Github,
  Twitter,
  Linkedin,
  UserSquare2,
  Menu,
  X,
  Loader2
} from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { authAPI } from '../api';

export default function LoginPage() {
  const [role, setRole] = useState<'admin' | 'enseignant' | 'etudiant'>('etudiant');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      let response;
      let userData;
      
      switch (role) {
        case 'etudiant':
          response = await authAPI.loginEtudiant({ email: identifier, password });
          userData = response.etudiant;
          break;
        case 'enseignant':
          response = await authAPI.loginEnseignant({ email: identifier, password });
          userData = response.enseignant;
          break;
        case 'admin':
          response = await authAPI.loginAdmin({ nom_admin: identifier, password });
          userData = response.admin;
          break;
        default:
          throw new Error('Rôle non valide');
      }
      
      if (response && response.token && userData) {
        login(response.token, role, userData);
        navigate(`/dashboard/${role}`);
      } else {
        setError('Identifiants incorrects. Veuillez réessayer.');
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Identifiants incorrects. Veuillez réessayer.';
      setError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Partie gauche */}
      <div className="hidden lg:flex lg:w-3/5 bg-[#002A22] relative overflow-hidden rounded-tr-sm rounded-br-full items-center justify-center">
        <img 
          src="/3.png" 
          alt="Logo" 
          className="w-96 h-96 object-contain"
        />
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-64 h-96 bg-[#002A22] rounded-full translate-x-32"></div>
      </div>
      
      {/* Partie droite */}
      <div className="w-full lg:w-2/5 flex items-center justify-center p-4 lg:p-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md"
        >
          <div className="p-8">
            <div className="flex justify-between items-center mb-4">
              <Link to="/" className="p-2 rounded-lg text-slate-600 hover:text-[#002A22] hover:bg-slate-100 transition-colors">
                <ArrowLeft size={20} />
              </Link>
              <h2 className="text-2xl font-bold text-slate-900">Connexion</h2>
              <div></div>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl flex items-center gap-3 text-sm">
                  <AlertCircle size={18} />
                  {error}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Type d'utilisateur</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['admin', 'enseignant', 'etudiant'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-all ${
                        role === r 
                          ? 'bg-[#002A22]/10 border-[#002A22] text-[#002A22]' 
                          : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {r.charAt(0).toUpperCase() + r.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Identifiant / Email</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
                    placeholder="votre.nom@ecole.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Mot de passe</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary" />
                  <span className="text-sm text-slate-600">Se souvenir de moi</span>
                </label>
                <a href="#" className="text-sm font-semibold text-[#002A22] hover:underline">Mot de passe oublié ?</a>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#002A22] text-white py-2 rounded-lg font-bold hover:bg-[#003a30] transition-all shadow-lg shadow-[#002A22]/20 flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {isLoading ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  'Se connecter'
                )}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-slate-100 text-center">
              <p className="text-sm text-slate-600">
                Vous êtes un nouvel étudiant ?{' '}
                <Link to="/register" className="font-bold text-[#002A22] hover:underline">Créer un compte</Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
