import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function HomePage() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => navigate('/login'), 12000);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="splash-container">
      <div className="splash-card text-center fade-in">
        <div className="profile-avatar" style={{
          width: '64px', height: '64px', margin: '0 auto 28px',
          fontSize: '24px', borderRadius: '18px',
          boxShadow: '0 0 30px rgba(139, 92, 246, 0.4)'
        }}>
          FD
        </div>
        <h1 className="splash-title" style={{ color: 'var(--text-primary)' }}>
          FinDash
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '15px', marginBottom: '36px', lineHeight: '1.7' }}>
          Enterprise Financial Data Management
        </p>
        <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '28px' }}>
          Redirecting to authentication...
        </p>
        <button
          className="ui-btn ui-btn-primary"
          onClick={() => navigate('/login')}
          style={{ width: '100%' }}
        >
          Proceed Now
        </button>
      </div>
    </div>
  );
}
