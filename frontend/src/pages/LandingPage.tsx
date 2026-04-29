import { Link } from 'react-router-dom';
import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  GraduationCap, 
  CheckCircle2, 
  ArrowRight, 
  Users, 
  BookOpen, 
  ShieldCheck, 
  Zap,
  Github,
  Twitter,
  Linkedin,
  UserSquare2,
  Menu,
  X
} from 'lucide-react';

export default function LandingPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <img 
                src="/5.png" 
                alt="Cursus" 
                className="w-20 h-20 object-contain"
              />
            </div>
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm font-medium text-slate-600 hover:text-[#002A22] transition-colors">Fonctionnalités</a>
              <a href="#about" className="text-sm font-medium text-slate-600 hover:text-[#002A22] transition-colors">À propos</a>
              <a href="#contact" className="text-sm font-medium text-slate-600 hover:text-[#002A22] transition-colors">Contact</a>
            </div>
            
            {/* Desktop buttons */}
            <div className="hidden md:flex items-center gap-4">
              <Link to="/login" className="text-sm font-semibold text-slate-900 hover:text-[#002A22] transition-colors">Se connecter</Link>
              <Link to="/register" className="bg-[#002A22] text-white px-5 py-2 rounded-full text-sm font-semibold hover:bg-[#003a30] transition-all shadow-lg shadow-[#002A22]/20">
                S'inscrire
              </Link>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center gap-4">
              <Link to="/login" className="text-sm font-semibold text-slate-900 hover:text-[#002A22] transition-colors">Se connecter</Link>
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="p-2 rounded-lg text-slate-600 hover:text-[#002A22] hover:bg-slate-100 transition-colors"
              >
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile menu */}
      {isMenuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="md:hidden fixed top-16 left-0 right-0 z-40 bg-white border-b border-slate-100 shadow-lg"
        >
          <div className="px-4 py-6 space-y-4">
            <a href="#features" className="block text-sm font-medium text-slate-600 hover:text-[#002A22] transition-colors py-2">Fonctionnalités</a>
            <a href="#about" className="block text-sm font-medium text-slate-600 hover:text-[#002A22] transition-colors py-2">À propos</a>
            <a href="#contact" className="block text-sm font-medium text-slate-600 hover:text-[#002A22] transition-colors py-2">Contact</a>
            <div className="pt-4 border-t border-slate-100">
              <Link to="/register" className="w-full bg-[#002A22] text-white px-6 py-3 rounded-full text-sm font-semibold hover:bg-[#003a30] transition-all shadow-lg shadow-[#002A22]/20 block text-center">
                S'inscrire
              </Link>
            </div>
          </div>
        </motion.div>
      )}

      {/* Hero Section */}
      <section className="pt-32 pb-20 lg:pt-48 lg:pb-32 px-4">
        <div className="max-w-7xl mx-auto flex">
          {/* Partie gauche */}
          <div className="w-full lg:w-3/5 text-left">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight mb-6 lg:mb-8">
                Gestion de scolarité <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#002A22] to-[#003a30]">
                  avec Cursus.
                </span>
              </h1>
              <p className="max-w-xl text-base lg:text-lg text-slate-600 mb-8 lg:mb-10 leading-relaxed">
                Une plateforme tout-en-un pour les administrateurs, enseignants et étudiants. 
                Automatisez vos processus et concentrez-vous sur l'essentiel : l'éducation.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-start gap-4">
                <Link to="/login" className="w-full sm:w-auto bg-[#002A22] text-white px-6 lg:px-8 py-3 lg:py-4 rounded-full text-base lg:text-lg font-bold hover:bg-[#003a30] transition-all shadow-xl shadow-[#002A22]/25 flex items-center justify-center gap-2 group">
                  Se connecter
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </motion.div>
          </div>
          
          {/* Partie droite */}
          <div className="hidden lg:flex lg:w-2/5 items-center justify-center relative">
            <div className="absolute w-96 h-96 bg-[#002A22] rounded-full"></div>
            <img 
              src="/4.png" 
              alt="Illustration" 
              className="w-[120%] h-auto object-contain relative z-10"
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 lg:mb-16">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-slate-900 mb-4">Une solution pour chaque profil</h2>
            <p className="text-slate-600 max-w-2xl mx-auto text-sm md:text-base">Conçu pour répondre aux besoins spécifiques de tous les acteurs de la vie scolaire.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {/* Admin */}
            <div className="bg-white p-6 lg:p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 text-[#002A22] flex items-center justify-center mb-6">
                <ShieldCheck size={24} />
              </div>
              <h3 className="text-lg lg:text-xl font-bold text-slate-900 mb-4">Administrateurs</h3>
              <ul className="space-y-3">
                <li className="flex items-start gap-2 text-slate-600 text-sm">
                  <CheckCircle2 size={18} className="text-green-500 shrink-0 mt-0.5" />
                  Gestion complète des cours et semestres
                </li>
                <li className="flex items-start gap-2 text-slate-600 text-sm">
                  <CheckCircle2 size={18} className="text-green-500 shrink-0 mt-0.5" />
                  Planification des emplois du temps
                </li>
                <li className="flex items-start gap-2 text-slate-600 text-sm">
                  <CheckCircle2 size={18} className="text-green-500 shrink-0 mt-0.5" />
                  Suivi des effectifs et des enseignants
                </li>
              </ul>
            </div>

            {/* Teacher */}
            <div className="bg-white p-6 lg:p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 text-[#002A22] flex items-center justify-center mb-6">
                <UserSquare2 size={24} />
              </div>
              <h3 className="text-lg lg:text-xl font-bold text-slate-900 mb-4">Enseignants</h3>
              <ul className="space-y-3">
                <li className="flex items-start gap-2 text-slate-600 text-sm">
                  <CheckCircle2 size={18} className="text-green-500 shrink-0 mt-0.5" />
                  Saisie rapide des notes et évaluations
                </li>
                <li className="flex items-start gap-2 text-slate-600 text-sm">
                  <CheckCircle2 size={18} className="text-green-500 shrink-0 mt-0.5" />
                  Gestion des absences en temps réel
                </li>
                <li className="flex items-start gap-2 text-slate-600 text-sm">
                  <CheckCircle2 size={18} className="text-green-500 shrink-0 mt-0.5" />
                  Accès simplifié aux listes d'étudiants
                </li>
              </ul>
            </div>

            {/* Student */}
            <div className="bg-white p-6 lg:p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 text-[#002A22] flex items-center justify-center mb-6">
                <GraduationCap size={24} />
              </div>
              <h3 className="text-lg lg:text-xl font-bold text-slate-900 mb-4">Étudiants</h3>
              <ul className="space-y-3">
                <li className="flex items-start gap-2 text-slate-600 text-sm">
                  <CheckCircle2 size={18} className="text-green-500 shrink-0 mt-0.5" />
                  Consultation immédiate des notes
                </li>
                <li className="flex items-start gap-2 text-slate-600 text-sm">
                  <CheckCircle2 size={18} className="text-green-500 shrink-0 mt-0.5" />
                  Téléchargement des bulletins
                </li>
                <li className="flex items-start gap-2 text-slate-600 text-sm">
                  <CheckCircle2 size={18} className="text-green-500 shrink-0 mt-0.5" />
                  Emploi du temps interactif
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#002A22] text-white py-8 lg:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 mb-8 lg:mb-12">
            <div className="col-span-1 lg:col-span-2">
              <div className="flex items-center gap-2 mb-4 lg:mb-6">
                <img 
                  src="/3.png" 
                  alt="Cursus" 
                  className="w-20 h-20 object-contain"
                />
              </div>
              <p className="text-slate-400 max-w-sm mb-4 lg:mb-6 text-sm">
                La solution SaaS leader pour la gestion des établissements d'enseignement supérieur. 
                Moderne, rapide et sécurisée.
              </p>
              <div className="flex gap-4">
                <a href="#" className="p-2 bg-slate-800 rounded-lg hover:bg-primary transition-colors"><Twitter size={20} /></a>
                <a href="#" className="p-2 bg-slate-800 rounded-lg hover:bg-primary transition-colors"><Linkedin size={20} /></a>
                <a href="#" className="p-2 bg-slate-800 rounded-lg hover:bg-primary transition-colors"><Github size={20} /></a>
              </div>
            </div>
            <div>
              <h4 className="font-bold mb-4 lg:mb-6">Produit</h4>
              <ul className="space-y-4 text-slate-400 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Fonctionnalités</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Tarifs</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Sécurité</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4 lg:mb-6">Support</h4>
              <ul className="space-y-3 lg:space-y-4 text-slate-400 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Centre d'aide</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
          </div>
          <div className="pt-6 lg:pt-8 border-t border-slate-800 text-center text-slate-500 text-xs lg:text-sm">
            <p>© 2026 cursus. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
