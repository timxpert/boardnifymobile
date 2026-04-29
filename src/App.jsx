import React from 'react';
import { BrowserRouter, Routes, Route, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Home, LayoutDashboard, MessageSquare, Settings } from 'lucide-react';
import { useStore } from './store';

import SignIn from './components/SignIn';
import Dashboard from './components/Dashboard';
import TaskTracker from './components/TaskTracker';
import Moodboard from './components/Moodboard';
import StyleFrames from './components/StyleFrames';
import ScriptList from './components/ScriptList';
import ScriptEditor from './components/ScriptEditor';
import MotionProjects from './components/MotionProjects';
import VideoReview from './components/VideoReview';
import ClientAcceptInvite from './components/ClientAcceptInvite';
import ClientWelcome from './components/ClientWelcome';
import ManageClients from './components/ManageClients';
import InviteClient from './components/InviteClient';
import ClientPermissions from './components/ClientPermissions';
import DesignerSettings from './components/DesignerSettings';
import RecoverAccount from './components/RecoverAccount';
import Sidebar from './components/Sidebar';
import SignUp from './components/SignUp';
import { AuthProvider, useAuth } from './AuthContext';
import { supabase } from './supabase';

// Page wrapper for fade transitions
const PageWrapper = ({ children }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className="w-full h-full"
    >
      {children}
    </motion.div>
  );
};

const AuthGuard = ({ children }) => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const clientToken = localStorage.getItem('boardnify_client_token');

  React.useEffect(() => {
    if (!loading && !user && !clientToken) {
      navigate('/', { replace: true });
    }
  }, [user, loading, navigate, clientToken]);

  if (loading) return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  return (user || clientToken) ? children : null;
};

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageWrapper><SignIn /></PageWrapper>} />
        <Route path="/signup" element={<PageWrapper><SignUp /></PageWrapper>} />
        <Route path="/recover-account" element={<PageWrapper><RecoverAccount /></PageWrapper>} />
        <Route path="/account-deleted" element={<PageWrapper><RecoverAccount /></PageWrapper>} />
        <Route path="/invite/:token" element={<PageWrapper><ClientAcceptInvite /></PageWrapper>} />
        <Route path="/invite/:token/welcome" element={<PageWrapper><ClientWelcome /></PageWrapper>} />
        <Route path="/settings/clients" element={<PageWrapper><ManageClients /></PageWrapper>} />
        <Route path="/settings/clients/invite" element={<PageWrapper><InviteClient /></PageWrapper>} />
        <Route path="/settings/clients/:id" element={<PageWrapper><ClientPermissions /></PageWrapper>} />
        
        {/* Protected Routes */}
        <Route path="/dashboard" element={<AuthGuard><PageWrapper><Dashboard /></PageWrapper></AuthGuard>} />
        <Route path="/tasks" element={<AuthGuard><PageWrapper><TaskTracker /></PageWrapper></AuthGuard>} />
        <Route path="/moodboard" element={<AuthGuard><PageWrapper><Moodboard /></PageWrapper></AuthGuard>} />
        <Route path="/style-frames" element={<AuthGuard><PageWrapper><StyleFrames /></PageWrapper></AuthGuard>} />
        <Route path="/script" element={<AuthGuard><PageWrapper><ScriptList /></PageWrapper></AuthGuard>} />
        <Route path="/script/:id" element={<AuthGuard><PageWrapper><ScriptEditor /></PageWrapper></AuthGuard>} />
        <Route path="/motion" element={<AuthGuard><PageWrapper><MotionProjects /></PageWrapper></AuthGuard>} />
        <Route path="/motion/:id/review" element={<AuthGuard><PageWrapper><VideoReview /></PageWrapper></AuthGuard>} />
        <Route path="/settings" element={<AuthGuard><PageWrapper><DesignerSettings /></PageWrapper></AuthGuard>} />
        
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AnimatePresence>
  );
};

function App() {
  const [clientToken, setClientToken] = React.useState(localStorage.getItem('boardnify_client_token'));
  const [featureAccess, setFeatureAccess] = React.useState(null);

  React.useEffect(() => {
    const handleStorage = () => setClientToken(localStorage.getItem('boardnify_client_token'));
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  React.useEffect(() => {
    if (clientToken) {
      fetchFeatureAccess();
    }
  }, [clientToken]);

  const fetchFeatureAccess = async () => {
    const { data, error } = await supabase
      .from('client_invites')
      .select('feature_access')
      .eq('token', clientToken)
      .single();
    
    if (data) setFeatureAccess(data.feature_access);
  };

  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="w-full min-h-screen flex justify-center bg-gray-100 font-sans text-darkText">
          <div className="w-full max-w-[430px] bg-background min-h-screen relative shadow-2xl flex flex-col overflow-hidden">
            
            <Sidebar isClient={!!clientToken} featureAccess={featureAccess} />

            <div className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-hide relative">
              <AnimatedRoutes />
            </div>
            
          </div>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
