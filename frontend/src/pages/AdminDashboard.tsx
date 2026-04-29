import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  UserSquare2, 
  BookOpen, 
  GraduationCap, 
  MapPin, 
  Calendar, 
  TrendingUp, 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Edit, 
  Trash2,
  ArrowRight,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';
import adminService from '../services/adminService';
import { useCurrentUser } from '../hooks/useCurrentUser';

export default function AdminDashboard() {
  const { getCurrentUserData } = useCurrentUser();
  const currentUser = getCurrentUserData();
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    totalCourses: 0,
    totalRooms: 0,
    activeScheduleSlots: 0
  });
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const data = await adminService.getAdminDashboardData();
      
      const statsData = data.stats || {};
      const activityData = data.recentActivity || [];
      
      setStats({
        totalStudents: statsData.totalStudents || 0,
        totalTeachers: statsData.totalTeachers || 0,
        totalCourses: statsData.totalCourses || 0,
        totalRooms: statsData.totalRooms || 0,
        activeScheduleSlots: statsData.activeScheduleSlots || 0
      });

      // Mapper les activités réelles venant du backend
      const mappedActivity = activityData.map((act: any) => ({
        type: act.type,
        action: act.action,
        entity: act.entity,
        date: act.date,
        icon: act.type === 'utilisateur' ? Users : (act.type === 'cours' ? BookOpen : Calendar),
        color: act.type === 'utilisateur' ? 'text-blue-500' : (act.type === 'cours' ? 'text-purple-500' : 'text-emerald-500')
      }));
      
      setRecentActivity(mappedActivity);
    } catch (error) {
      console.error('Erreur lors du chargement des données du dashboard:', error);
    } finally {
      setLoading(false);
    }
  };


  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#002A22]"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tableau de bord Administrateur</h1>
          <p className="text-slate-500">Bienvenue {currentUser?.nom_admin || 'Administrateur'}, voici un aperçu de l'activité du système.</p>
        </div>
      </div>

      {/* Grille de statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-[#002A22] p-6 rounded-2xl text-white shadow-xl shadow-[#002A22]/20"
        >
          <div className="flex items-center justify-between mb-4">
            <Users size={24} className="text-white" />
          </div>
          <h3 className="text-white/80 text-sm font-medium">Total Étudiants</h3>
          <p className="text-2xl font-bold text-white mt-1">{stats.totalStudents}</p>
          <p className="text-xs mt-4 text-white/60">Inscrits cette année</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <UserSquare2 size={24} className="text-[#002A22]" />
          </div>
          <h3 className="text-slate-500 text-sm font-medium">Enseignants</h3>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.totalTeachers}</p>
          <p className="text-xs mt-4 text-slate-500">Actifs cette année</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <BookOpen size={24} className="text-[#002A22]" />
          </div>
          <h3 className="text-slate-500 text-sm font-medium">Cours Actifs</h3>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.totalCourses}</p>
          <p className="text-xs mt-4 text-slate-500">Au catalogue</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <MapPin size={24} className="text-[#002A22]" />
          </div>
          <h3 className="text-slate-500 text-sm font-medium">Salles</h3>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.totalRooms}</p>
          <p className="text-xs mt-4 text-slate-500">{stats.activeScheduleSlots} créneaux cette semaine</p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Activités Récentes */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-bold text-slate-900">Activités Récentes</h2>
              <Link 
                to="/dashboard/admin/utilisateurs"
                className="text-[#002A22] hover:text-[#003a30] flex items-center gap-1 text-sm font-medium transition-colors"
              >
                Voir tout
                <ArrowRight size={16} className="text-[#002A22]" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                    <th className="px-6 py-4">Type</th>
                    <th className="px-6 py-4">Action</th>
                    <th className="px-6 py-4">Entité</th>
                    <th className="px-6 py-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentActivity.map((activity, i) => (
                    <motion.tr
                      key={i}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: i * 0.1 }}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <activity.icon size={16} className="text-[#002A22]" />
                          <span className="text-sm font-medium text-slate-900 capitalize">{activity.type}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">{activity.action}</td>
                      <td className="px-6 py-4 text-sm font-bold text-slate-900">{activity.entity}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{activity.date}</td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Actions Rapides */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="font-bold text-slate-900 mb-6">Actions Rapides</h2>
          <div className="space-y-4">
            <Link 
              to="/dashboard/admin/utilisateurs"
              className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-all group"
            >
              <Users size={24} className="text-[#002A22]" />
              <div>
                <h3 className="font-bold text-slate-900">Utilisateurs</h3>
                <p className="text-sm text-slate-500">Gérer enseignants et étudiants</p>
              </div>
            </Link>

            <Link 
              to="/dashboard/admin/cours"
              className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-all group"
            >
              <BookOpen size={24} className="text-[#002A22]" />
              <div>
                <h3 className="font-bold text-slate-900">Cours</h3>
                <p className="text-sm text-slate-500">Créer et assigner des cours</p>
              </div>
            </Link>

            <Link 
              to="/dashboard/admin/structures"
              className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-all group"
            >
              <GraduationCap size={24} className="text-[#002A22]" />
              <div>
                <h3 className="font-bold text-slate-900">Structures</h3>
                <p className="text-sm text-slate-500">Filières, niveaux, spécialités</p>
              </div>
            </Link>

            <Link 
              to="/dashboard/admin/salles"
              className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-all group"
            >
              <MapPin size={24} className="text-[#002A22]" />
              <div>
                <h3 className="font-bold text-slate-900">Salles</h3>
                <p className="text-sm text-slate-500">Gérer les salles et équipements</p>
              </div>
            </Link>

            <Link 
              to="/dashboard/admin/emploi-du-temps"
              className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-all group"
            >
              <Calendar size={24} className="text-[#002A22]" />
              <div>
                <h3 className="font-bold text-slate-900">Emploi du temps</h3>
                <p className="text-sm text-slate-500">Créer les plannings</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
