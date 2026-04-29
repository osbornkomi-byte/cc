import { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  BookOpen, 
  Calendar, 
  Users, 
  UserSquare2, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  Bell,
  GraduationCap,
  Clock,
  MapPin,
  ClipboardList,
  CircleUser
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../store/AuthContext';
import { cn } from '../utils/cn';
import { useCurrentUser } from '../hooks/useCurrentUser';

interface SidebarItem {
  title: string;
  path: string;
  icon: any;
}

const adminItems: SidebarItem[] = [
  { title: 'Dashboard', path: '/dashboard/admin', icon: LayoutDashboard },
  { title: 'Utilisateurs', path: '/dashboard/admin/utilisateurs', icon: Users },
  { title: 'Cours', path: '/dashboard/admin/cours', icon: BookOpen },
  { title: 'Structures', path: '/dashboard/admin/structures', icon: GraduationCap },
  { title: 'Salles', path: '/dashboard/admin/salles', icon: MapPin },
  { title: 'Emploi du temps', path: '/dashboard/admin/emploi-du-temps', icon: Calendar },
];

const teacherItems: SidebarItem[] = [
  { title: 'Dashboard', path: '/dashboard/enseignant', icon: LayoutDashboard },
  { title: 'Mes cours', path: '/dashboard/enseignant/cours', icon: BookOpen },
  { title: 'Notes', path: '/dashboard/enseignant/notes', icon: ClipboardList },
  { title: 'Absences', path: '/dashboard/enseignant/absences', icon: Users },
  { title: 'Emploi du temps', path: '/dashboard/enseignant/emploi-du-temps', icon: Calendar },
];

const studentItems: SidebarItem[] = [
  { title: 'Dashboard', path: '/dashboard/etudiant', icon: LayoutDashboard },
  { title: 'Mes notes', path: '/dashboard/etudiant/notes', icon: ClipboardList },
  { title: 'Mon bulletin', path: '/dashboard/etudiant/bulletin', icon: GraduationCap },
  { title: 'Emploi du temps', path: '/dashboard/etudiant/emploi-du-temps', icon: Calendar },
];

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { role, logout } = useAuth();
  const { getCurrentUserData } = useCurrentUser();
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const menuItems = role === 'admin' ? adminItems : role === 'enseignant' ? teacherItems : studentItems;
  const currentUser = getCurrentUserData();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="h-screen flex bg-slate-50 overflow-hidden">
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <aside 
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 flex-shrink-0",
          !isSidebarOpen && "-translate-x-full"
        )}
      >
        <div className="h-full flex flex-col">
          <div className="px-6 py-4 flex items-center gap-3">
            <img 
              src="/5.png" 
              alt="SukuXɔ" 
              className="h-16 w-auto"
            />
          </div>

          <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                    isActive 
                      ? "bg-primary text-white shadow-lg shadow-primary/20" 
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  )}
                >
                  <item.icon size={20} className={cn(isActive ? "text-white" : "text-slate-400 group-hover:text-slate-900")} />
                  <span className="font-medium">{item.title}</span>
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-slate-100">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 text-slate-600 hover:bg-[#002A22] hover:text-white rounded-xl transition-all duration-200"
            >
              <LogOut size={20} />
              <span className="font-medium">Déconnexion</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 lg:px-8 z-40 flex-shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

          </div>

          <div className="flex items-center gap-4">
            <div className="h-8 w-px bg-slate-200 mx-2"></div>
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-slate-900">
                  {currentUser?.prenom && currentUser?.nom 
                    ? `${currentUser.prenom} ${currentUser.nom}` 
                    : currentUser?.nom_admin || currentUser?.name || currentUser?.email || 'Utilisateur'}
                </p>
                <p className="text-xs text-slate-500 capitalize">{role}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-slate-100 border-2 border-white shadow-sm flex items-center justify-center text-slate-500">
                <CircleUser size={24} />
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          <div className="h-full">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              {children}
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  );
}
