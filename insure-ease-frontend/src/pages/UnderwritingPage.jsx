import { useEffect, useState } from 'react';
import { Badge, Button, Card, Col, Container, Form, Row, Spinner, Table } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { corporateApi } from '../api/corporateApi';
import { underwritingApi } from '../api/underwritingApi';
import { planApi } from '../api/planApi';
import { useAuth } from '../context/AuthContext';

const INITIAL_FORM = { planId: '', employeeCount: 1, requestedStartDate: '', requestedCoverage: '' };

export default function UnderwritingPage() {
  const { hasRole, isAdmin } = useAuth();
  const canReview = isAdmin || hasRole('ROLE_INSURANCE_MANAGER');
  const [company, setCompany] = useState(null);
  const [plans, setPlans] = useState([]);
  const [applications, setApplications] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [remarks, setRemarks] = useState({});
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      if (canReview) {
        const [applicationsResult, plansResult] = await Promise.all([
          underwritingApi.getAll(), planApi.getAllPlans()
        ]);
        setApplications(applicationsResult.data || []);
        setPlans(plansResult.data || []);
      } else {
        const [companyResult, plansResult] = await Promise.all([
          corporateApi.getMine(), planApi.getAllPlans()
        ]);
        setCompany(companyResult.data);
        const apps = await corporateApi.getCompanyApplications(companyResult.data.id);
        setApplications(apps.data || []);
        setPlans(plansResult.data || []);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not load underwriting data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [canReview]);

  const submit = async (event) => {
    event.preventDefault();
    try {
      await corporateApi.submitUnderwriting(company.id, {
        ...form,
        planId: Number(form.planId),
        employeeCount: Number(form.employeeCount),
        requestedCoverage: Number(form.requestedCoverage)
      });
      toast.success('Application submitted for underwriting');
      setForm(INITIAL_FORM);
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not submit application');
    }
  };

  const review = async (application, status) => {
    try {
      await underwritingApi.review(application.id, status, remarks[application.id] || '');
      toast.success(`Application ${status.toLowerCase().replace('_', ' ')}`);
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not review application');
    }
  };

  if (loading) return <div className="text-center py-16"><Spinner animation="border" /></div>;

  return (
    <Container className="py-10">
      <h1 className="text-3xl font-bold text-slate-900">Group Policy Underwriting</h1>
      <p className="text-slate-600 mb-5">Submit group applications and review underwriting decisions.</p>

      {!canReview && (
        <Card className="border-0 shadow-sm rounded-2xl mb-5">
          <Card.Body>
            <h5 className="fw-bold mb-3">New group coverage application</h5>
            <Form onSubmit={submit}>
              <Row className="g-3">
                <Col md={5}><Form.Label>Insurance product</Form.Label>
                  <Form.Select required value={form.planId} onChange={(e) => {
                    const plan = plans.find((item) => item.id === Number(e.target.value));
                    setForm({ ...form, planId: e.target.value, requestedCoverage: plan?.coverageAmount || '' });
                  }}>
                    <option value="">Select a product</option>
                    {plans.map((plan) => <option key={plan.id} value={plan.id}>{plan.name} · {plan.category}</option>)}
                  </Form.Select>
                </Col>
                <Col md={2}><Form.Label>Employees</Form.Label><Form.Control required type="number" min="1"
                  value={form.employeeCount} onChange={(e) => setForm({ ...form, employeeCount: e.target.value })} /></Col>
                <Col md={3}><Form.Label>Per-employee coverage</Form.Label><Form.Control required type="number" min="1" step="0.01"
                  value={form.requestedCoverage} onChange={(e) => setForm({ ...form, requestedCoverage: e.target.value })} /></Col>
                <Col md={2}><Form.Label>Start date</Form.Label><Form.Control required type="date"
                  min={new Date().toISOString().slice(0, 10)} value={form.requestedStartDate}
                  onChange={(e) => setForm({ ...form, requestedStartDate: e.target.value })} /></Col>
              </Row>
              <Button type="submit" className="mt-3 bg-indigo-600 border-indigo-600">Submit application</Button>
            </Form>
          </Card.Body>
        </Card>
      )}

      <Card className="border-0 shadow-sm rounded-2xl overflow-hidden">
        <Table responsive hover className="mb-0 align-middle">
          <thead className="bg-slate-50"><tr>
            <th className="px-4">Application</th><th>Company</th><th>Product</th><th>Employees</th><th>Coverage</th><th>Start</th><th>Status</th><th>Decision</th>
          </tr></thead>
          <tbody>{applications.map((application) => (
            <tr key={application.id}>
              <td className="px-4">{application.applicationNumber}</td><td>{application.companyName}</td>
              <td>{application.planName}</td><td>{application.employeeCount}</td>
              <td>{Number(application.requestedCoverage).toLocaleString('en-IN')}</td>
              <td>{application.requestedStartDate}</td>
              <td><Badge bg={application.status === 'APPROVED' ? 'success' : application.status === 'REJECTED' ? 'danger' : 'warning'}>
                {application.status}</Badge></td>
              <td>{canReview && ['SUBMITTED', 'UNDER_REVIEW'].includes(application.status) ? (
                <div className="min-w-[220px]">
                  <Form.Control size="sm" className="mb-2" placeholder="Decision notes"
                    value={remarks[application.id] || ''} onChange={(e) => setRemarks({ ...remarks, [application.id]: e.target.value })} />
                  <div className="flex gap-1">
                    <Button size="sm" variant="outline-primary" onClick={() => review(application, 'UNDER_REVIEW')}>Review</Button>
                    <Button size="sm" variant="success" onClick={() => review(application, 'APPROVED')}>Approve</Button>
                    <Button size="sm" variant="danger" onClick={() => review(application, 'REJECTED')}>Reject</Button>
                  </div>
                </div>
              ) : application.remarks || (application.policyId ? `Policy #${application.policyId}` : '—')}</td>
            </tr>
          ))}</tbody>
        </Table>
      </Card>
    </Container>
  );
}
