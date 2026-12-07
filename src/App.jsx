import { AppProvider, useApp } from './context/AppContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Interview from './pages/Interview';
import Roadmap from './pages/Roadmap';
import AllFeedback from './pages/AllFeedback';
import Profile from './pages/Profile';
import BottomNav from './components/BottomNav';

function Router() {
  const { page, user } = useApp();

  // Never allow unauthenticated access to any user page
  if (!user || page === 'login') {
    return <Login />;
  }

  switch (page) {
    case 'dashboard':
      return <Dashboard />;
    case 'interview':
      return <Interview />;
    case 'roadmap':
      return <Roadmap />;
    case 'feedback':
      return <AllFeedback />;
    case 'profile':
      return <Profile key={user.id} />;
    default:
      return <Dashboard />;
  }
}

export default function App() {
  return (
    <AppProvider>
      <Router />
      <BottomNav />
    </AppProvider>
  );
}
