import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Container, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { ShieldCheck, LogIn } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(form);
      toast.success('Welcome back to InsureEase!');
      navigate(from, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid email or password';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container className="py-12">
      <div className="max-w-md mx-auto">
        <Card className="border-0 shadow-lg rounded-3xl overflow-hidden">
          <Card.Body className="p-6 md:p-8">
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center mx-auto mb-3">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Sign in to InsureEase</h2>
              <p className="text-sm text-slate-500 mt-1">Access your policies, profile, and dashboard</p>
            </div>

            {error && (
              <Alert variant="danger" className="rounded-xl text-sm">
                {error}
              </Alert>
            )}

            <Form onSubmit={handleSubmit} className="space-y-4">
              <Form.Group>
                <Form.Label className="fw-medium text-sm text-slate-700">Email Address</Form.Label>
                <Form.Control
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="rounded-xl py-2.5"
                />
              </Form.Group>

              <Form.Group>
                <Form.Label className="fw-medium text-sm text-slate-700">Password</Form.Label>
                <Form.Control
                  type="password"
                  required
                  minLength={6}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="rounded-xl py-2.5"
                />
              </Form.Group>

              <Button
                type="submit"
                disabled={submitting}
                className="w-100 py-2.5 rounded-xl fw-semibold bg-indigo-600 border-indigo-600 flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <Spinner size="sm" animation="border" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>Sign In</span>
                  </>
                )}
              </Button>
            </Form>

            <div className="text-center mt-5 text-sm text-slate-600">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="text-indigo-600 font-semibold no-underline hover:underline">
                Create one
              </Link>
            </div>
          </Card.Body>
        </Card>
      </div>
    </Container>
  );
}
