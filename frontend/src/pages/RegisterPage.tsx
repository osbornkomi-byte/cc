import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  ArrowLeft,
  GraduationCap,
  User, 
  Mail, 
  Lock, 
  Phone, 
  Calendar, 
  MapPin, 
  Hash, 
  Loader2, 
  ChevronRight, 
  ChevronLeft 
} from 'lucide-react';
import { structureAPI, authAPI } from '../api';
import { useAuth } from '../store/AuthContext';

interface Filiere { id: number; nom_filiere: string; }
interface Niveau { id: number; nom_niveau: string; }
interface Specialite { id: number; nom_specialite: string; }

export default function RegisterPage() {
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  // Form states
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    password: '',
    date_naissance: '',
    lieu_naissance: '',
    telephone: '',
    matricule: '',
    filiere_id: '',
    niveau_id: '',
    specialite_id: '',
  });

  // Dynamic data
  const [filieres, setFilieres] = useState<Filiere[]>([]);
  const [niveaux, setNiveaux] = useState<Niveau[]>([]);
  const [specialites, setSpecialites] = useState<Specialite[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [filieresData, niveauxData] = await Promise.all([
          structureAPI.getFilieres(),
          structureAPI.getNiveaux()
        ]);
        setFilieres(filieresData);
        setNiveaux(niveauxData);
      } catch (err) {
        console.error('Erreur lors du chargement des données:', err);
        // Afficher un message d'erreur à l'utilisateur
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (formData.filiere_id) {
      const fetchSpecialites = async () => {
        try {
          const specialitesData = await structureAPI.getSpecialitesByFiliere(formData.filiere_id);
          setSpecialites(specialitesData);
        } catch (err) {
          console.error('Erreur lors du chargement des spécialités:', err);
          setSpecialites([]);
        }
      };
      fetchSpecialites();
    } else {
      setSpecialites([]);
    }
  }, [formData.filiere_id, formData.niveau_id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      // Utiliser l'API d'inscription
      const response = await authAPI.inscriptionEtudiant(formData);
      if (response.token && response.etudiant) {
        login(response.token, 'etudiant', response.etudiant);
        navigate('/dashboard/etudiant');
      } else {
        throw new Error('Erreur lors de l\'inscription');
      }
    } catch (err) {
      console.error('Erreur d\'inscription:', err);
      // Afficher un message d'erreur à l'utilisateur
    } finally {
      setIsLoading(false);
    }
  };

  const nextStep = () => setStep(step + 1);
  const prevStep = () => setStep(step - 1);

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
          className="w-full max-w-2xl"
        >
          <div className="p-8">
            <div className="flex justify-between items-center mb-4">
              <Link to="/" className="p-2 rounded-lg text-slate-600 hover:text-[#002A22] hover:bg-slate-100 transition-colors">
                <ArrowLeft size={20} />
              </Link>
              <h2 className="text-2xl font-bold text-slate-900">Inscription Étudiant</h2>
              <div></div>
            </div>
          <form onSubmit={handleSubmit}>
            {step === 1 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nom</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input name="nom" value={formData.nom} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-primary/20" placeholder="Doe" />
                    </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Prénom</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input name="prenom" value={formData.prenom} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-primary/20" placeholder="John" />
                    </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input type="email" name="email" value={formData.email} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-primary/20" placeholder="john.doe@example.com" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input type="password" name="password" value={formData.password} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-primary/20" placeholder="•••••" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Date de naissance</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input type="date" name="date_naissance" value={formData.date_naissance} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-primary/20" />
                    </div>
                </div>
                <button type="button" onClick={nextStep} className="w-full mt-4 bg-[#002A22] text-white py-2 rounded-lg font-bold hover:bg-[#003a30] transition-all flex items-center justify-center gap-2">
                  Continuer <ChevronRight size={20} />
                </button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Lieu</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input name="lieu_naissance" value={formData.lieu_naissance} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-primary/20" placeholder="Paris" />
                    </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Filière</label>
                  <select name="filiere_id" value={formData.filiere_id} onChange={handleChange} required className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-primary/20">
                    <option value="">Sélectionner une filière</option>
                    {filieres.map(f => <option key={f.id} value={f.id} className="text-slate-900">{f.nom_filiere}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Niveau</label>
                  <select name="niveau_id" value={formData.niveau_id} onChange={handleChange} required className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-primary/20">
                    <option value="">Sélectionner un niveau</option>
                    {niveaux.map(n => <option key={n.id} value={n.id} className="text-slate-900">{n.nom_niveau}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Spécialité</label>
                  <select name="specialite_id" value={formData.specialite_id} onChange={handleChange} required disabled={!formData.filiere_id} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-50">
                    <option value="">Sélectionner une spécialité</option>
                    {specialites.map(s => <option key={s.id} value={s.id} className="text-slate-900">{s.nom_specialite}</option>)}
                  </select>
                </div>
                <div className="flex gap-4 mt-6">
                  <button type="button" onClick={prevStep} className="flex-1 bg-slate-100 text-slate-600 py-3 rounded-xl font-bold hover:bg-slate-200 transition-all flex items-center justify-center gap-2">
                    <ChevronLeft size={20} /> Retour
                  </button>
                  <button type="button" onClick={nextStep} className="flex-[2] bg-[#002A22] text-white py-2 rounded-lg font-bold hover:bg-[#003a30] transition-all flex items-center justify-center gap-2">
                    Continuer <ChevronRight size={20} />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-3">
                <div className="text-center">
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">Inscription terminée !</h3>
                  <p className="text-slate-600">Votre compte a été créé avec succès.</p>
                </div>
                <div className="flex gap-4 mt-6">
                  <button type="button" onClick={prevStep} className="flex-1 bg-slate-100 text-slate-600 py-3 rounded-xl font-bold hover:bg-slate-200 transition-all flex items-center justify-center gap-2">
                    <ChevronLeft size={20} /> Retour
                  </button>
                  <button type="submit" disabled={isLoading} className="flex-[2] bg-[#002A22] text-white py-2 rounded-lg font-bold hover:bg-[#003a30] transition-all flex items-center justify-center gap-2 disabled:opacity-70">
                    {isLoading ? <Loader2 className="animate-spin" size={20} /> : 'Finaliser l\'inscription'}
                  </button>
                </div>
              </motion.div>
            )}
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100 text-center">
            <p className="text-sm text-slate-600">
              Déjà inscrit ?{' '}
              <Link to="/login" className="font-bold text-[#002A22] hover:underline">Se connecter</Link>
            </p>
          </div>
        </div>
        </motion.div>
      </div>
    </div>
  );
}
