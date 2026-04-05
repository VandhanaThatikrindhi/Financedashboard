import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import ThemeToggle from './ThemeToggle';
import { useAuth } from '../context/AuthContext';
import { HiOutlineShieldCheck, HiOutlineEye, HiOutlineChartBar } from 'react-icons/hi2';

export default function AppLayout() {
  const { user } = useAuth();
  const location = useLocation();

  const getPageTitle = () => {
    if (location.pathname.includes('/transactions')) return 'Transactions';
    if (location.pathname.includes('/users')) return 'User Management';
    return 'Dashboard Overview';
  };

  const roleBarConfig = {
    ADMIN: {
      className: 'admin',
      icon: <HiOutlineShieldCheck size={16} />,
      message: 'Administrator Mode - Full creation, update, and deletion access.'
    },
    ANALYST: {
      className: 'analyst',
      icon: <HiOutlineChartBar size={16} />,
      message: 'Analyst Mode - View financial records and dashboard insights.'
    },
    USER: {
      className: 'viewer',
      icon: <HiOutlineEye size={16} />,
      message: 'User Mode - Manage your own financial transactions.'
    }
  };

  const currentRole = user?.role || 'USER';
  const roleConfig = roleBarConfig[currentRole];

  return (
    <div className="app-container">
      <Sidebar />
      <main className="app-main">
        <header className="app-header">
          <div className="header-title">{getPageTitle()}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)' }}>{user?.username}</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{user?.role}</div>
            </div>
            <div className="profile-avatar">
              {user?.username?.charAt(0).toUpperCase()}
            </div>
            <ThemeToggle />
          </div>
        </header>

        {roleConfig && (
          <div className={`role-bar ${roleConfig.className}`}>
            {roleConfig.icon}
            <span>{roleConfig.message}</span>
          </div>
        )}

        <div className="app-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
