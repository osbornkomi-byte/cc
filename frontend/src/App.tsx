import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './store/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminDashboard from './pages/AdminDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import StudentDashboard from './pages/StudentDashboard';
import StudentGrades from './pages/StudentGrades';
import StudentBulletin from './pages/StudentBulletin';
import StudentSchedule from './pages/StudentSchedule';
import TeacherCourses from './pages/TeacherCourses';
import TeacherGrades from './pages/TeacherGrades';
import TeacherAbsences from './pages/TeacherAbsences';
import TeacherSchedule from './pages/TeacherSchedule';
import AdminUsers from './pages/AdminUsers';
import AdminCourses from './pages/AdminCourses';
import AdminStructures from './pages/AdminStructures';
import AdminRooms from './pages/AdminRooms';
import AdminSchedule from './pages/AdminSchedule';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Routes Publiques */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Routes Admin */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/dashboard/admin" element={<DashboardLayout><AdminDashboard /></DashboardLayout>} />
            <Route path="/dashboard/admin/utilisateurs" element={<DashboardLayout><AdminUsers /></DashboardLayout>} />
            <Route path="/dashboard/admin/cours" element={<DashboardLayout><AdminCourses /></DashboardLayout>} />
            <Route path="/dashboard/admin/structures" element={<DashboardLayout><AdminStructures /></DashboardLayout>} />
            <Route path="/dashboard/admin/salles" element={<DashboardLayout><AdminRooms /></DashboardLayout>} />
            <Route path="/dashboard/admin/emploi-du-temps" element={<DashboardLayout><AdminSchedule /></DashboardLayout>} />
          </Route>

          {/* Routes Enseignant */}
          <Route element={<ProtectedRoute allowedRoles={['enseignant']} />}>
            <Route path="/dashboard/enseignant" element={<DashboardLayout><TeacherDashboard /></DashboardLayout>} />
            <Route path="/dashboard/enseignant/cours" element={<DashboardLayout><TeacherCourses /></DashboardLayout>} />
            <Route path="/dashboard/enseignant/notes" element={<DashboardLayout><TeacherGrades /></DashboardLayout>} />
            <Route path="/dashboard/enseignant/absences" element={<DashboardLayout><TeacherAbsences /></DashboardLayout>} />
            <Route path="/dashboard/enseignant/emploi-du-temps" element={<DashboardLayout><TeacherSchedule /></DashboardLayout>} />
          </Route>

          {/* Routes Étudiant */}
          <Route element={<ProtectedRoute allowedRoles={['etudiant']} />}>
            <Route path="/dashboard/etudiant" element={<DashboardLayout><StudentDashboard /></DashboardLayout>} />
            <Route path="/dashboard/etudiant/notes" element={<DashboardLayout><StudentGrades /></DashboardLayout>} />
            <Route path="/dashboard/etudiant/bulletin" element={<DashboardLayout><StudentBulletin /></DashboardLayout>} />
            <Route path="/dashboard/etudiant/emploi-du-temps" element={<DashboardLayout><StudentSchedule /></DashboardLayout>} />
          </Route>

          {/* Redirection par défaut */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
