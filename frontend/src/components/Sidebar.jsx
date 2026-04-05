import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  HiOutlineChartPie,
  HiOutlineBanknotes,
  HiOutlineUsers,
  HiOutlineArrowRightOnRectangle,
} from 'react-icons/hi2';

export default function Sidebar() {
  const { logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="app-sidebar">
      <div className="sidebar-brand">FinDash</div>

      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <HiOutlineChartPie className="nav-icon" />
          Dashboard
        </NavLink>

        <NavLink to="/transactions" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <HiOutlineBanknotes className="nav-icon" />
          Transactions
        </NavLink>

        {isAdmin() && (
          <NavLink to="/users" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <HiOutlineUsers className="nav-icon" />
            Users
          </NavLink>
        )}
      </nav>

      <div style={{ padding: '16px 12px', borderTop: '1px solid var(--border-color)' }}>
        <button
          onClick={handleLogout}
          className="nav-item"
          style={{ width: '100%', border: 'none', background: 'none', cursor: 'pointer', fontFamily: 'inherit' }}
        >
          <HiOutlineArrowRightOnRectangle className="nav-icon" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
