import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { BellRing, ChevronRight } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import MainContent from './components/MainContent';
import AttendanceContent from './components/AttendanceContent';
import StudentsContent from './components/StudentsContent';
import EmployeesContent from './components/EmployeesContent';
import CoursesContent from './components/CoursesContent';
import FeesContent from './components/FeesContent';
import SalesCrmContent from './components/SalesCrmContent';
import WhatsappContent from './components/WhatsappContent';
import LeaderboardContent from './components/LeaderboardContent';
import AcademicJourneyContent from './components/AcademicJourneyContent';
import SeoAgentContent from './components/SeoAgentContent';
import PayrollContent from './components/PayrollContent';
import WorkReportsContent from './components/WorkReportsContent';
import RecruitmentContent from './components/RecruitmentContent';
import BlogDashboardContent from './components/BlogDashboardContent';
import SettingsContent from './components/SettingsContent';
import SupportContent from './components/SupportContent';
import GalleryContent from './components/GalleryContent';
import Login from './components/Login';
import Fab from './components/Fab';

const initialEmployees = [
  {
    id: 1,
    eid: 'EMP001',
    name: 'Alice Johnson',
    department: 'Engineering',
    phone: '+1 (555) 123-4567',
    status: 'Active',
    joinDate: 'Jan 2023',
    avatar: null
  },
  {
    id: 2,
    eid: 'EMP002',
    name: 'Bob Smith',
    department: 'Marketing',
    phone: '+1 (555) 987-6543',
    status: 'On Leave',
    joinDate: 'Mar 2023',
    avatar: null
  }
];

// Employee Components
import EmployeeSidebar from './components/employee/EmployeeSidebar';
import EmployeeHeader from './components/employee/EmployeeHeader';
import EmployeeDashboard from './components/employee/EmployeeDashboard';
import EmployeeTasks from './components/employee/EmployeeTasks';
import EmployeeAttendance from './components/employee/EmployeeAttendance';
import EmployeePayroll from './components/employee/EmployeePayroll';
import EmployeeSettings from './components/employee/EmployeeSettings';

const initialCourses = [
  {
    id: 1,
    category: 'DEVELOPMENT',
    title: 'Full Stack Web Engineering',
    duration: '24 Weeks',
    price: '$1,200.00',
    mentorName: 'Sarah Mitchell',
    mentorInitials: 'SM',
    imgUrl: null
  },
  {
    id: 2,
    category: 'MARKETING',
    title: 'Advanced Digital Strategy',
    duration: '12 Weeks',
    price: '$850.00',
    mentorName: 'David Chen',
    mentorInitials: 'DC',
    imgUrl: null
  },
  {
    id: 3,
    category: 'DESIGN',
    title: 'UI/UX Design Masterclass',
    duration: '16 Weeks',
    price: '$990.00',
    mentorName: 'Elena Lopez',
    mentorInitials: 'EL',
    imgUrl: null
  },
  {
    id: 4,
    category: 'HR',
    title: 'Strategic HR Management',
    duration: '8 Weeks',
    price: '$600.00',
    mentorName: 'James Baxter',
    mentorInitials: 'JB',
    imgUrl: null
  },
  {
    id: 5,
    category: 'DEVELOPMENT',
    title: 'Data Science & Analytics',
    duration: '20 Weeks',
    price: '$1,450.00',
    mentorName: 'Rajiv Kapoor',
    mentorInitials: 'RK',
    imgUrl: null
  }
];

function App() {
  const userInfoStr = sessionStorage.getItem('userInfo');
  const initialUserInfo = userInfoStr ? JSON.parse(userInfoStr) : null;

  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(!!initialUserInfo);
  const [userRole, setUserRole] = useState(initialUserInfo ? initialUserInfo.role : null);
  const [courses, setCourses] = useState(initialCourses);
  const [employees, setEmployees] = useState(initialEmployees);
  const [externalApprovals, setExternalApprovals] = useState([]);

  const location = useLocation();

  const userInfo = initialUserInfo;
  const isHR = userRole === 'Employee' && userInfo?.subRole === 'HR';
  const isDesign = userRole === 'Employee' && userInfo?.subRole === 'Design';
  const isDevelopment = userRole === 'Employee' && userInfo?.subRole === 'Development';

  const basePath = isHR ? '/hr' : isDesign ? '/design' : isDevelopment ? '/development' : '/admin';

  // Force redirect to dashboard on refresh
  const isInitialMount = React.useRef(true);
  useEffect(() => {
    if (isInitialMount.current && isAuthenticated) {
      isInitialMount.current = false;
      const targetDashboard = (userRole === 'Employee' && !isHR && !isDesign && !isDevelopment) 
        ? '/employee/dashboard' 
        : `${basePath}/dashboard`;
        
      if (location.pathname !== targetDashboard) {
        navigate(targetDashboard, { replace: true });
      }
    }
  }, [isAuthenticated, userRole, isHR, isDesign, isDevelopment, basePath, location.pathname, navigate]);

  const handleLogin = (role) => {
    setIsAuthenticated(true);
    setUserRole(role);
    navigate('/');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUserRole(null);
    sessionStorage.removeItem('userInfo');
    navigate('/');
  };

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'light';
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  if (userRole === 'Employee' && !isHR && !isDesign && !isDevelopment) {
    return (
      <div className="flex h-screen w-screen bg-white overflow-hidden font-sans text-slate-800 relative">
        <EmployeeSidebar />
        <main className="flex-1 flex flex-col h-full overflow-hidden bg-white min-w-0">
          <EmployeeHeader onLogout={handleLogout} />
          <div className="flex-1 overflow-y-auto">
            <Routes>
              <Route path="/" element={<Navigate to="/employee/dashboard" replace />} />
              <Route path="/employee/dashboard" element={<EmployeeDashboard />} />
              <Route path="/employee/tasks" element={<EmployeeTasks />} />
              <Route path="/employee/attendance" element={<EmployeeAttendance />} />
              <Route path="/employee/payroll" element={<EmployeePayroll />} />
              <Route path="/employee/settings" element={<EmployeeSettings />} />
              <Route path="*" element={<Navigate to="/employee/dashboard" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen bg-white overflow-hidden font-sans text-slate-800 relative">
      <Sidebar isHR={isHR} isDesign={isDesign} isDevelopment={isDevelopment} basePath={basePath} />
      
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-white min-w-0">
        <Header onLogout={handleLogout} isHR={isHR} isDesign={isDesign} isDevelopment={isDevelopment} userInfo={userInfo} basePath={basePath} />
        
        {/* Global External Approval Toast */}
        {externalApprovals.length > 0 && !location.pathname.includes('/gallery') && (
          <div className="absolute top-[80px] right-6 z-50 animate-[fade-in-up_0.3s_ease-out_forwards]">
            <style>{`
              @keyframes ring-shake {
                0%, 100% { transform: rotate(0deg); }
                25% { transform: rotate(15deg); }
                50% { transform: rotate(-15deg); }
                75% { transform: rotate(15deg); }
              }
              .animate-ring { animation: ring-shake 0.5s ease-in-out infinite; }
            `}</style>
            <div 
              onClick={() => navigate(`${basePath}/gallery`, { state: { defaultTab: 'requests' } })}
              className="relative bg-gradient-to-r from-red-600 to-rose-500 rounded-xl shadow-[0_8px_20px_-5px_rgba(225,29,72,0.5)] p-3 flex items-center gap-3 cursor-pointer hover:scale-105 transition-all duration-300 w-72 border border-red-400 overflow-hidden group"
            >
              {/* Pulsing background effect */}
              <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              
              <div className="relative bg-white text-red-600 p-2 rounded-full shadow-md shrink-0">
                <div className="absolute inset-0 rounded-full bg-white animate-ping opacity-75"></div>
                <BellRing size={18} className="animate-ring relative z-10" />
              </div>
              <div className="flex-1 relative z-10">
                <div className="flex items-center gap-2 mb-0.5">
                  <h4 className="text-sm font-extrabold text-white tracking-wide">ACTION REQUIRED</h4>
                  <span className="bg-white text-red-600 text-[9px] font-bold px-1.5 py-0.5 rounded-full">{externalApprovals.length} NEW</span>
                </div>
                <p className="text-xs text-red-50 font-medium leading-tight drop-shadow-sm">External image detected.<br/>Click to review.</p>
              </div>
              <ChevronRight size={18} className="text-white relative z-10 group-hover:translate-x-1 transition-transform shrink-0 drop-shadow-sm" />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto">
          <Routes>
            <Route path="/" element={<Navigate to={`${basePath}/dashboard`} replace />} />
            <Route path={basePath} element={<Navigate to={`${basePath}/dashboard`} replace />} />
            <Route path={`${basePath}/dashboard`} element={<MainContent activeTab="dashboard" employees={employees} setExternalApprovals={setExternalApprovals} />} />
            <Route path={`${basePath}/attendance`} element={<AttendanceContent employees={employees} courses={courses} />} />
            <Route path={`${basePath}/students`} element={<StudentsContent courses={courses} />} />
            {!(isDesign || isDevelopment) && <Route path={`${basePath}/employees`} element={<EmployeesContent employees={employees} setEmployees={setEmployees} />} />}
            {!(isDesign || isDevelopment) && <Route path={`${basePath}/courses`} element={<CoursesContent courses={courses} setCourses={setCourses} employees={employees} />} />}
            <Route path={`${basePath}/fees`} element={<FeesContent />} />
            {!(isDesign || isDevelopment) && <Route path={`${basePath}/payroll`} element={<PayrollContent />} />}
            <Route path={`${basePath}/work-reports`} element={<WorkReportsContent />} />
            {!(isDesign || isDevelopment) && <Route path={`${basePath}/sales-crm`} element={<SalesCrmContent courses={courses} />} />}
            <Route path={`${basePath}/recruitment`} element={<RecruitmentContent />} />
            {!(isDesign || isDevelopment) && <Route path={`${basePath}/whatsapp-automation`} element={<WhatsappContent />} />}
            <Route path={`${basePath}/leaderboard`} element={<LeaderboardContent />} />
            <Route path={`${basePath}/journey`} element={<AcademicJourneyContent />} />
            {!(isHR || isDesign || isDevelopment) && <Route path={`${basePath}/seo`} element={<SeoAgentContent />} />}
            <Route path={`${basePath}/settings`} element={<SettingsContent />} />
            <Route path={`${basePath}/support`} element={<SupportContent />} />
            {!(isHR || isDesign || isDevelopment) && <Route path={`${basePath}/blog`} element={<BlogDashboardContent />} />}
            <Route path={`${basePath}/gallery`} element={<GalleryContent externalApprovals={externalApprovals} setExternalApprovals={setExternalApprovals} />} />
            <Route path="*" element={<Navigate to={`${basePath}/dashboard`} replace />} />
          </Routes>
        </div>
      </main>
      
      
    </div>
  );
}

export default App;

