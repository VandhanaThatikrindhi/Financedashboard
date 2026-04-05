import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../services/api';
import { toast } from 'react-toastify';
import { HiOutlineUserCircle, HiOutlineEnvelope, HiOutlineLockClosed, HiOutlineIdentification, HiOutlineShieldExclamation } from 'react-icons/hi2';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    username: '', email: '', fullName: '', password: '', role: 'USER'
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authAPI.register(formData);
      // Wait to execute 150-300ms micro-interaction
      setTimeout(() => {
          toast.success('Account created! Please login.');
          navigate('/login');
      }, 300);
    } catch (error) {
      const serverMessage = error.response?.data?.message;
      if (error.response?.status === 409 || serverMessage?.includes('already exists')) {
        toast.error('Your account already exists - try logging in instead');
      } else {
        toast.error(serverMessage || 'Registration failed. Check server logs.');
      }
      setLoading(false);
    }
  };

  return (
    <div className="splash-container">
      <div className="splash-card fade-in" style={{ maxWidth: '440px' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
             <h2 className="header-title" style={{ fontSize: '28px', marginBottom: '8px' }}>Create Account</h2>
             <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>
                Join FinDash to analyze your data securely.
             </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="pro-max-group">
            <input type="text" name="username" className="pro-max-input" required value={formData.username} onChange={handleChange} disabled={loading} placeholder=" " id="regUser" />
             <label htmlFor="regUser" className="pro-max-label">Username</label>
             <HiOutlineUserCircle style={{ position: 'absolute', right: '16px', top: '16px', color: 'var(--text-muted)', fontSize: '20px' }} />
          </div>
          
          <div className="pro-max-group">
            <input type="text" name="fullName" className="pro-max-input" value={formData.fullName} onChange={handleChange} disabled={loading} placeholder=" " id="regName" />
            <label htmlFor="regName" className="pro-max-label">Full Name</label>
            <HiOutlineIdentification style={{ position: 'absolute', right: '16px', top: '16px', color: 'var(--text-muted)', fontSize: '20px' }} />
          </div>

          <div className="pro-max-group">
            <input type="email" name="email" className="pro-max-input" required value={formData.email} onChange={handleChange} disabled={loading} placeholder=" " id="regEmail" />
            <label htmlFor="regEmail" className="pro-max-label">Email</label>
            <HiOutlineEnvelope style={{ position: 'absolute', right: '16px', top: '16px', color: 'var(--text-muted)', fontSize: '20px' }} />
          </div>

          <div className="pro-max-group">
            <select name="role" className="pro-max-input ui-select" value={formData.role} onChange={handleChange} disabled={loading} id="regRole" style={{ appearance: 'none' }}>
              <option value="USER">User (Standard)</option>
              <option value="ANALYST">Analyst (Supervisor)</option>
              <option value="ADMIN">Admin (God Mode)</option>
            </select>
            <label htmlFor="regRole" className="pro-max-label" style={{ transform: 'translateY(-8px) scale(0.75)', color: 'var(--accent-primary)', fontWeight: '600' }}>Role Selection</label>
            <HiOutlineShieldExclamation style={{ position: 'absolute', right: '16px', top: '16px', color: 'var(--text-muted)', fontSize: '20px', pointerEvents: 'none' }} />
          </div>

          <div className="pro-max-group" style={{ marginBottom: '32px' }}>
            <input type="password" name="password" className="pro-max-input" required minLength={6} value={formData.password} onChange={handleChange} disabled={loading} placeholder=" " id="regPass" />
            <label htmlFor="regPass" className="pro-max-label">Password (Min 6 chars)</label>
            <HiOutlineLockClosed style={{ position: 'absolute', right: '16px', top: '16px', color: 'var(--text-muted)', fontSize: '20px' }} />
          </div>

          <button type="submit" className="ui-btn ui-btn-primary" style={{ width: '100%', padding: '14px', fontSize: '15px', borderRadius: '12px' }} disabled={loading}>
             {loading ? (
                <>
                  <span className="pro-max-spinner"></span>
                  <span style={{ marginLeft: '10px' }}>Processing...</span>
                </>
             ) : (
                'Register securely'
             )}
          </button>
        </form>

        <div style={{ marginTop: '36px', textAlign: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '24px' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--accent-primary)', textDecoration: 'none', fontWeight: '600' }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
