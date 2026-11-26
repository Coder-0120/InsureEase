import { useEffect, useState } from 'react';
import { Container, Row, Col, Form, InputGroup, Button, Modal, Badge, Spinner } from 'react-bootstrap';
import { Search, Shield, Clock, IndianRupee, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { planApi } from '../api/planApi';
import { policyApi } from '../api/policyApi';
import PlanCard from '../components/PlanCard';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['ALL', 'LIFE', 'HEALTH', 'VEHICLE', 'HOME', 'TRAVEL', 'BUSINESS'];

export default function PlansPage() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [activePlan, setActivePlan] = useState(null);
  const [enrolling, setEnrolling] = useState(false);
  const { isAuthenticated, hasRole, isAdmin } = useAuth();
  const canEnroll = !isAuthenticated || (!isAdmin && hasRole('ROLE_CUSTOMER'));
  const navigate = useNavigate();

  const loadPlans = async (category) => {
    setLoading(true);
    try {
      const res = await planApi.getAllPlans(category);
      setPlans(res?.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load policy plans');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlans(selectedCategory);
  }, [selectedCategory]);

  const filteredPlans = plans.filter((p) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name?.toLowerCase().includes(q) ||
      p.description?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q)
    );
  });

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val || 0);

  const enrollInPlan = async () => {
    if (!activePlan) return;
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/plans' } } });
      return;
    }
    if (!hasRole('ROLE_CUSTOMER') || isAdmin) {
      toast.error('Only customer accounts can enroll in an individual policy plan');
      return;
    }

    setEnrolling(true);
    try {
      await policyApi.enroll(activePlan.id);
      toast.success('Enrollment submitted. You can track its approval in My Policies.');
      setActivePlan(null);
      navigate('/my/policies');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not enroll in this plan');
    } finally {
      setEnrolling(false);
    }
  };

  return (
    <Container className="py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Insurance Policy Plans</h1>
        <p className="text-slate-600 mt-1">Browse active plans by category and compare coverage &amp; premiums.</p>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <Button
              key={cat}
              size="sm"
              variant={selectedCategory === cat ? 'primary' : 'outline-secondary'}
              className="rounded-pill px-3 py-1.5 fw-medium"
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </Button>
          ))}
        </div>

        <InputGroup className="lg:max-w-xs">
          <InputGroup.Text className="bg-slate-50 border-end-0">
            <Search className="w-4 h-4 text-slate-400" />
          </InputGroup.Text>
          <Form.Control
            placeholder="Search plans..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="border-start-0"
          />
        </InputGroup>
      </div>

      {/* Plans Grid */}
      {loading ? (
        <div className="text-center py-16">
          <Spinner animation="border" variant="primary" />
          <p className="text-slate-500 mt-3">Loading policy plans...</p>
        </div>
      ) : filteredPlans.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
          <p className="text-lg font-semibold text-slate-700">No matching plans found</p>
          <p className="text-sm text-slate-500">Try selecting a different category or clearing your search.</p>
        </div>
      ) : (
        <Row className="g-4">
          {filteredPlans.map((plan) => (
            <Col md={6} lg={4} key={plan.id}>
              <PlanCard plan={plan} onSelect={(p) => setActivePlan(p)} />
            </Col>
          ))}
        </Row>
      )}

      {/* Plan Detail Modal */}
      <Modal show={!!activePlan} onHide={() => setActivePlan(null)} centered>
        {activePlan && (
          <>
            <Modal.Header closeButton className="border-0 pb-0">
              <Modal.Title className="font-bold text-slate-900">{activePlan.name}</Modal.Title>
            </Modal.Header>
            <Modal.Body className="pt-2">
              <Badge bg="primary" className="mb-3 rounded-pill px-3 py-1">
                {activePlan.category}
              </Badge>
              <p className="text-slate-600 text-sm mb-4">
                {activePlan.description || 'Comprehensive protection designed for your needs.'}
              </p>

              <div className="bg-slate-50 rounded-xl p-4 space-y-3 border border-slate-200">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-indigo-600" />
                    Coverage Amount
                  </span>
                  <span className="font-bold text-slate-900">{formatCurrency(activePlan.coverageAmount)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600 flex items-center gap-2">
                    <IndianRupee className="w-4 h-4 text-emerald-600" />
                    Annual Base Premium
                  </span>
                  <span className="font-bold text-indigo-600">{formatCurrency(activePlan.basePremium)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-600" />
                    Policy Tenure
                  </span>
                  <span className="font-semibold text-slate-900">{activePlan.tenureMonths} months</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Status
                  </span>
                  <Badge bg={activePlan.active ? 'success' : 'secondary'}>
                    {activePlan.active ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </div>
            </Modal.Body>
            <Modal.Footer className="border-0">
              <Button variant="secondary" onClick={() => setActivePlan(null)} className="rounded-xl">
                Close
              </Button>
              {canEnroll && (
                <Button
                  variant="primary"
                  onClick={enrollInPlan}
                  disabled={enrolling || !activePlan.active}
                  className="rounded-xl"
                >
                  {enrolling ? <Spinner size="sm" animation="border" /> : isAuthenticated ? 'Enroll Now' : 'Sign in to Enroll'}
                </Button>
              )}
            </Modal.Footer>
          </>
        )}
      </Modal>
    </Container>
  );
}
