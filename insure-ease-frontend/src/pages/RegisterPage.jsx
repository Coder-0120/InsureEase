import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Container, Card, Form, Row, Col, Button, Alert, Spinner } from 'react-bootstrap';
import { UserPlus } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    username: '',
    password: '',
    phone: '',
    address: '',
    dateOfBirth: ''
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (field) => (e) => {
    setForm({ ...form, [field]: e.target.value });
    if (fieldErrors[field]) {
      setFieldErrors({ ...fieldErrors, [field]: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setSubmitting(true);

    const payload = {
      ...form,
      phone: form.phone || null,
      address: form.address || null,
      dateOfBirth: form.dateOfBirth || null
    };

    try {
      await register(payload);
      toast.success('Account created successfully!');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const data = err.response?.data;
      if (data?.validationErrors) {
        setFieldErrors(data.validationErrors);
      }
      setError(data?.message || 'Registration failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container className="py-10">
      <div className="max-w-2xl mx-auto">
        <Card className="border-0 shadow-lg rounded-3xl">
          <Card.Body className="p-6 md:p-8">
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center mx-auto mb-3">
                <UserPlus className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Create Your Account</h2>
              <p className="text-sm text-slate-500 mt-1">Register as a customer to explore and manage insurance plans</p>
            </div>

            {error && <Alert variant="danger" className="rounded-xl text-sm">{error}</Alert>}

            <Form onSubmit={handleSubmit}>
              <Row className="g-3">
                <Col md={6}>
                  <Form.Group>
                    <Form.Label className="fw-medium text-sm">First Name *</Form.Label>
                    <Form.Control
                      required
                      value={form.firstName}
                      onChange={handleChange('firstName')}
                      isInvalid={!!fieldErrors.firstName}
                      placeholder="Anshul"
                      className="rounded-xl"
                    />
                    <Form.Control.Feedback type="invalid">{fieldErrors.firstName}</Form.Control.Feedback>
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group>
                    <Form.Label className="fw-medium text-sm">Last Name *</Form.Label>
                    <Form.Control
                      required
                      value={form.lastName}
                      onChange={handleChange('lastName')}
                      isInvalid={!!fieldErrors.lastName}
                      placeholder="Verma"
                      className="rounded-xl"
                    />
                    <Form.Control.Feedback type="invalid">{fieldErrors.lastName}</Form.Control.Feedback>
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group>
                    <Form.Label className="fw-medium text-sm">Email *</Form.Label>
                    <Form.Control
                      type="email"
                      required
                      value={form.email}
                      onChange={handleChange('email')}
                      isInvalid={!!fieldErrors.email}
                      placeholder="you@example.com"
                      className="rounded-xl"
                    />
                    <Form.Control.Feedback type="invalid">{fieldErrors.email}</Form.Control.Feedback>
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group>
                    <Form.Label className="fw-medium text-sm">Username *</Form.Label>
                    <Form.Control
                      required
                      minLength={3}
                      maxLength={50}
                      value={form.username}
                      onChange={handleChange('username')}
                      isInvalid={!!fieldErrors.username}
                      placeholder="anshul_v"
                      className="rounded-xl"
                    />
                    <Form.Control.Feedback type="invalid">{fieldErrors.username}</Form.Control.Feedback>
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group>
                    <Form.Label className="fw-medium text-sm">Password *</Form.Label>
                    <Form.Control
                      type="password"
                      required
                      minLength={8}
                      value={form.password}
                      onChange={handleChange('password')}
                      isInvalid={!!fieldErrors.password}
                      placeholder="Min 8 chars, e.g. Pass@123"
                      className="rounded-xl"
                    />
                    <Form.Text className="text-xs text-slate-500">
                      Must include uppercase, lowercase, digit &amp; special character (@$!%*?&)
                    </Form.Text>
                    <Form.Control.Feedback type="invalid">{fieldErrors.password}</Form.Control.Feedback>
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group>
                    <Form.Label className="fw-medium text-sm">Mobile Number</Form.Label>
                    <Form.Control
                      value={form.phone}
                      onChange={handleChange('phone')}
                      isInvalid={!!fieldErrors.phone}
                      placeholder="10-digit Indian mobile (9876543210)"
                      className="rounded-xl"
                    />
                    <Form.Control.Feedback type="invalid">{fieldErrors.phone}</Form.Control.Feedback>
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group>
                    <Form.Label className="fw-medium text-sm">Date of Birth</Form.Label>
                    <Form.Control
                      type="date"
                      value={form.dateOfBirth}
                      onChange={handleChange('dateOfBirth')}
                      className="rounded-xl"
                    />
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group>
                    <Form.Label className="fw-medium text-sm">Address</Form.Label>
                    <Form.Control
                      value={form.address}
                      onChange={handleChange('address')}
                      placeholder="City, State"
                      className="rounded-xl"
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Button
                type="submit"
                disabled={submitting}
                className="w-100 mt-5 py-2.5 rounded-xl fw-semibold bg-indigo-600 border-indigo-600 flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <Spinner size="sm" animation="border" />
                    <span>Creating Account...</span>
                  </>
                ) : (
                  <span>Create Account</span>
                )}
              </Button>
            </Form>

            <div className="text-center mt-4 text-sm text-slate-600">
              Already registered?{' '}
              <Link to="/login" className="text-indigo-600 font-semibold no-underline hover:underline">
                Sign in
              </Link>
            </div>
          </Card.Body>
        </Card>
      </div>
    </Container>
  );
}
