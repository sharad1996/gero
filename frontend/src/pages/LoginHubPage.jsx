import { Link } from 'react-router-dom';
import '../styles/auth.css';

function LoginHubPage() {
  return (
    <div className="auth-hub-page">
      <div className="auth-hub-wrap">
        <div className="auth-hub-card">
          <h1>Welcome</h1>
          <p className="auth-subtitle">Choose how you want to sign in or create an account</p>

          <div className="auth-hub-actions">
            <Link to="/admin/login" className="auth-hub-btn primary">
              Admin Login
            </Link>
            <Link to="/user/login" className="auth-hub-btn primary">
              User Login
            </Link>
          </div>

          <div className="auth-divider">or create account</div>

          <div className="auth-hub-actions">
            <Link to="/admin/register" className="auth-hub-btn">
              Register as Admin
            </Link>
            <Link to="/user/register" className="auth-hub-btn">
              Register as User
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginHubPage;
