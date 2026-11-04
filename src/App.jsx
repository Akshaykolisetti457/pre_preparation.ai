import { AppProvider, useApp } from './context/AppContext';
import Login       from './pages/Login';
import Dashboard   from './pages/Dashboard';
import Interview   from './pages/Interview';
import Roadmap     from './pages/Roadmap';
import AllFeedback from './pages/AllFeedback';
import Profile     from './pages/Profile';

function Router() {
  const { page } = useApp();
  switch (page) {
    case 'login':     return <Login />;
    case 'dashboard': return <Dashboard />;
    case 'interview': return <Interview />;
    case 'roadmap':   return <Roadmap />;
    case 'feedback':  return <AllFeedback />;
    case 'profile':   return <Profile />;
    default:          return <Dashboard />;
  }
}

export default function App() {
  return (
    <AppProvider>
      <Router />
    </AppProvider>
  );
}
