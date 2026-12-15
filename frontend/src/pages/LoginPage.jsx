import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, KeyRound, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('manjula@students.nsbm.ac.lk');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.errors?.email?.[0] ||
          'Login failed. Check your credentials and Laravel API server.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const applyDemoAccount = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('password123');
    setError('');
  };

  return (
    <div className="min-vh-100 bg-light d-flex align-items-center justify-content-center p-3">
      <div className="card border-0 shadow-sm w-100" style={{ maxWidth: '460px' }}>
        <div className="card-body p-4 p-md-5">
          <div className="text-center mb-4">
            <div className="d-inline-flex align-items-center justify-content-center bg-dark text-success rounded-circle p-3 mb-2">
              <BookOpen size={28} />
            </div>
            <h1 className="h4 fw-bold mb-1">E-Learn LMS</h1>
            <p className="text-muted small mb-0">
              BSc (Hons) in Computer Science • Learning Portal
            </p>
          </div>

          {error && (
            <div className="alert alert-danger py-2 small" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label small fw-semibold">University Email</label>
              <div className="input-group">
                <span className="input-group-text bg-white">
                  <Mail size={16} className="text-muted" />
                </span>
                <input
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label small fw-semibold">Password</label>
              <div className="input-group">
                <span className="input-group-text bg-white">
                  <KeyRound size={16} className="text-muted" />
                </span>
                <input
                  type="password"
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-dark w-100 py-2 fw-semibold"
              disabled={submitting}
            >
              {submitting ? 'Signing in...' : 'Sign In to LMS'}
            </button>
          </form>

          <hr className="my-4" />

          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-outline-success btn-sm"
              onClick={() => applyDemoAccount('manjula@students.nsbm.ac.lk')}
            >
              Student
            </button>
            <button
              type="button"
              className="btn btn-outline-primary btn-sm"
              onClick={() => applyDemoAccount('kasun.p@nsbm.ac.lk')}
            >
              Lecturer
            </button>
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => applyDemoAccount('admin@nsbm.ac.lk')}
            >
              Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}