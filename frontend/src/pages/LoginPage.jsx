import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { HiOutlineUserCircle, HiOutlineLockClosed } from 'react-icons/hi2';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      toast.warning('Please enter both username and password');
      return;
    }
    setLoading(true);
    try {
      await login(username, password);
      // Let the 150-300ms micro-interaction play out smoothly for premium feel
      setTimeout(() => {
          toast.success('Login successful');
          navigate('/dashboard');
      }, 300);
    } catch (error) {
      toast.error('Invalid credentials');
      setLoading(false);
    }
  };

  return (
    <div className="splash-container">
      <div className="splash-card fade-in">
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
             <h2 className="header-title" style={{ fontSize: '28px', marginBottom: '8px' }}>Welcome Back</h2>
             <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>
                Enter your credentials to securely access FinDash.
             </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="pro-max-group">
            <input 
               type="text" 
               className="pro-max-input" 
               value={username}
               onChange={e => setUsername(e.target.value)} 
               disabled={loading} 
               placeholder=" " 
               id="usernameInput"
               autoComplete="username"
            />
            <label htmlFor="usernameInput" className="pro-max-label">Username</label>
            <HiOutlineUserCircle style={{ position: 'absolute', right: '16px', top: '16px', color: 'var(--text-muted)', fontSize: '20px' }} />
          </div>

          <div className="pro-max-group" style={{ marginBottom: '32px' }}>
            <input 
               type="password" 
               className="pro-max-input" 
               value={password}
               onChange={e => setPassword(e.target.value)} 
               disabled={loading} 
               placeholder=" " 
               id="passInput"
               autoComplete="current-password"
            />
            <label htmlFor="passInput" className="pro-max-label">Password</label>
            <HiOutlineLockClosed style={{ position: 'absolute', right: '16px', top: '16px', color: 'var(--text-muted)', fontSize: '20px' }} />
          </div>

          <button type="submit" className="ui-btn ui-btn-primary" style={{ width: '100%', padding: '14px', fontSize: '15px', borderRadius: '12px' }} disabled={loading}>
            {loading ? (
                <>
                  <span className="pro-max-spinner"></span>
                  <span style={{ marginLeft: '10px' }}>Authenticating...</span>
                </>
            ) : (
                'Sign In securely'
            )}
          </button>
        </form>

        <div style={{ marginTop: '36px', textAlign: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '24px' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
            New to FinDash?{' '}
            <Link to="/register" style={{ color: 'var(--accent-primary)', textDecoration: 'none', fontWeight: '600' }}>
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
