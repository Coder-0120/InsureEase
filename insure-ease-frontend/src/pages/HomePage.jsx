import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Button, Spinner } from 'react-bootstrap';
import {
  ShieldCheck,
  Zap,
  Lock,
  HeartHandshake,
  ArrowRight,
  Check,
  Building2,
  UserRound,
  Landmark,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { planApi } from '../api/planApi';
import PlanCard from '../components/PlanCard';

export default function HomePage() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    planApi
      .getAllPlans()
      .then((res) => setPlans((res?.data || []).slice(0, 3)))
      .catch(() => setPlans([]))
      .finally(() => setLoading(false));
  }, []);

  const features = [
    {
      icon: ShieldCheck,
      title: 'Comprehensive Coverage',
      desc: 'Life, Health, Vehicle, Home, Travel, and Business plans built for every stage of life.'
    },
    {
      icon: Zap,
      title: 'Fast Digital Claims',
      desc: 'Streamlined claim filing and transparent review status right from your dashboard.'
    },
    {
      icon: Lock,
      title: 'Bank-Grade Security',
      desc: 'Stateless JWT authentication, BCrypt password hashing, and role-based access control.'
    },
    {
      icon: HeartHandshake,
      title: 'Dedicated Support',
      desc: 'Assisted by verified insurance agents and responsive admin review teams.'
    }
  ];

  return (
    <div className="landing-page">
      {/* Hero Section */}
      <section className="landing-hero text-white">
        <div className="landing-hero-glow landing-hero-glow-one" />
        <div className="landing-hero-glow landing-hero-glow-two" />
        <Container className="position-relative">
          <Row className="align-items-center g-5">
            <Col lg={7}>
              <span className="landing-kicker">
                <Sparkles className="w-3.5 h-3.5" />
                SIMPLE. SECURE. INSURED.
              </span>
              <h1 className="landing-title mb-4">
                Protection for every
                <span className="landing-title-accent"> chapter of life.</span>
              </h1>
              <p className="landing-lead mb-5">
                Discover the right insurance, manage coverage, submit claims, and stay protected—all from one secure platform.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <Button
                  as={Link}
                  to="/plans"
                  size="lg"
                  className="landing-primary-btn"
                >
                  <span>Explore Plans</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
                <Button
                  as={Link}
                  to={isAuthenticated ? '/dashboard' : '/register'}
                  variant="outline-light"
                  size="lg"
                  className="landing-secondary-btn"
                >
                  {isAuthenticated ? 'Open Dashboard' : 'Create Free Account'}
                </Button>
              </div>
              <div className="landing-trust-row">
                <span><Check className="w-4 h-4" /> Transparent plans</span>
                <span><Check className="w-4 h-4" /> Secure account</span>
                <span><Check className="w-4 h-4" /> Easy claims</span>
              </div>
            </Col>
            <Col lg={5}>
              <div className="hero-insurance-card">
                <div className="hero-card-header">
                  <div>
                    <span className="hero-card-label">Your protection</span>
                    <h3>Insurance made personal</h3>
                  </div>
                  <div className="hero-shield"><ShieldCheck /></div>
                </div>
                <div className="hero-plan-options">
                  <div className="hero-plan-option"><HeartHandshake /><span><b>Health</b><small>Family coverage</small></span></div>
                  <div className="hero-plan-option"><Landmark /><span><b>Life</b><small>Secure your future</small></span></div>
                  <div className="hero-plan-option"><UserRound /><span><b>Personal</b><small>Built around you</small></span></div>
                  <div className="hero-plan-option"><Building2 /><span><b>Business</b><small>Protect operations</small></span></div>
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Features */}
      <section className="landing-feature-section">
        <Container>
          <div className="text-center landing-section-heading">
            <span className="landing-section-kicker">WHY INSUREEASE</span>
            <h2>Insurance without the complications</h2>
            <p>Everything you need to protect what matters, in one beautifully simple place.</p>
          </div>
          <Row className="g-4 justify-content-center">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <Col md={6} lg={3} key={f.title}>
                  <div className="landing-feature-card h-100">
                    <div className="landing-feature-icon"><Icon /></div>
                    <h6>{f.title}</h6>
                    <p>{f.desc}</p>
                  </div>
                </Col>
              );
            })}
          </Row>
        </Container>
      </section>

      {/* Featured Plans */}
      <section className="py-14">
        <Container>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-1">Featured Policy Plans</h2>
              <p className="text-slate-600 mb-0">Live insurance plans loaded directly from the backend</p>
            </div>
            <Button as={Link} to="/plans" variant="outline-primary" className="rounded-xl fw-medium">
              View All Plans
            </Button>
          </div>

          {loading ? (
            <div className="text-center py-10">
              <Spinner animation="border" variant="primary" />
            </div>
          ) : plans.length === 0 ? (
            <div className="text-center py-10 bg-white rounded-2xl border border-slate-200 p-6">
              <p className="text-slate-600 mb-3">
                No active policy plans found yet. Log in as an Admin to create your first plan.
              </p>
              <Button as={Link} to="/plans" variant="primary" className="rounded-xl">
                Go to Plans Catalog
              </Button>
            </div>
          ) : (
            <Row className="g-4">
              {plans.map((plan) => (
                <Col md={6} lg={4} key={plan.id}>
                  <PlanCard plan={plan} onSelect={() => navigate('/plans')} />
                </Col>
              ))}
            </Row>
          )}
        </Container>
      </section>
    </div>
  );
}
