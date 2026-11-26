import { useEffect, useState } from 'react';
import { Badge, Button, Card, Container, Form, Spinner, Table } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { corporateApi } from '../api/corporateApi';
import { policyApi } from '../api/policyApi';
import { renewalApi } from '../api/renewalApi';
import { useAuth } from '../context/AuthContext';

export default function RenewalsPage() {
  const { hasRole, isAdmin } = useAuth();
  const canReview = isAdmin || hasRole('ROLE_INSURANCE_MANAGER');
  const isCorporate = hasRole('ROLE_CORPORATE_CLIENT');
  const [company, setCompany] = useState(null);
  const [policies, setPolicies] = useState([]);
  const [renewals, setRenewals] = useState([]);
  const [formData, setFormData] = useState({});
  const [remarks, setRemarks] = useState({});
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      if (canReview) {
        const [renewalResult, policyResult] = await Promise.all([renewalApi.getAll(), policyApi.getAll()]);
        setRenewals(renewalResult.data || []);
        setPolicies(policyResult.data || []);
      } else if (isCorporate) {
        const companyResult = await corporateApi.getMine();
        const currentCompany = companyResult.data;
        setCompany(currentCompany);
        const [renewalResult, policyResult] = await Promise.all([
          renewalApi.getAll(currentCompany.id), corporateApi.getPolicies(currentCompany.id)
        ]);
        setRenewals(renewalResult.data || []);
        setPolicies(policyResult.data || []);
      } else {
        const [renewalResult, policyResult] = await Promise.all([renewalApi.getAll(), policyApi.getMine()]);
        setRenewals(renewalResult.data || []);
        setPolicies(policyResult.data || []);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not load policy renewals');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [canReview, isCorporate]);

  const request = async (policy) => {
    const form = formData[policy.id] || {};
    try {
      await renewalApi.request(policy.id, {
        proposedPremium: Number(form.premium || policy.premiumAmount),
        proposedStartDate: form.startDate || policy.endDate
      });
      toast.success('Renewal requested');
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not request renewal');
    }
  };

  const review = async (renewal, status) => {
    try {
      await renewalApi.review(renewal.id, status, remarks[renewal.id] || '');
      toast.success(`Renewal ${status.toLowerCase()}`);
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not review renewal');
    }
  };

  if (loading) return <div className="text-center py-16"><Spinner animation="border" /></div>;

  const pendingPolicyIds = new Set(renewals.filter((r) => r.status === 'REQUESTED').map((r) => r.policyId));
  const eligiblePolicies = policies.filter(
    (p) => ['ACTIVE', 'EXPIRED'].includes(p.status) && p.endDate && !pendingPolicyIds.has(p.id)
  );
  const getDefaultRenewalStartDate = (policy) => {
    const today = new Date().toISOString().slice(0, 10);
    return policy.endDate > today ? policy.endDate : today;
  };

  return (
    <Container className="py-10">
      <h1 className="text-3xl font-bold text-slate-900">Policy Renewals</h1>
      <p className="text-slate-600 mb-5">Request policy renewal and track manager decisions.</p>

      {!canReview && (
        <Card className="border-0 shadow-sm rounded-2xl overflow-hidden mb-5">
          <Card.Header className="bg-white fw-bold">Eligible policies</Card.Header>
          <Table responsive className="mb-0 align-middle">
            <thead className="bg-slate-50"><tr><th className="px-4">Policy</th><th>Current end</th><th>Renewal premium</th><th>Start date</th><th></th></tr></thead>
            <tbody>{eligiblePolicies.map((policy) => <tr key={policy.id}>
              <td className="px-4">{policy.policyNumber} · {policy.planName}</td><td>{policy.endDate}</td>
              <td><Form.Control type="number" min="0.01" step="0.01" value={formData[policy.id]?.premium ?? policy.premiumAmount}
                onChange={(e) => setFormData({ ...formData, [policy.id]: { ...formData[policy.id], premium: e.target.value } })} /></td>
              <td><Form.Control type="date" min={getDefaultRenewalStartDate(policy)}
                value={formData[policy.id]?.startDate || getDefaultRenewalStartDate(policy)}
                onChange={(e) => setFormData({ ...formData, [policy.id]: { ...formData[policy.id], startDate: e.target.value } })} /></td>
              <td><Button size="sm" onClick={() => request(policy)}>Request</Button></td>
            </tr>)}</tbody>
          </Table>
        </Card>
      )}

      <Card className="border-0 shadow-sm rounded-2xl overflow-hidden">
        <Table responsive hover className="mb-0 align-middle">
          <thead className="bg-slate-50"><tr><th className="px-4">Policy</th><th>Proposed start</th><th>Premium</th><th>Status</th><th>Review</th></tr></thead>
          <tbody>{renewals.map((renewal) => <tr key={renewal.id}>
            <td className="px-4">{renewal.policyNumber}</td><td>{renewal.proposedStartDate}</td>
            <td>{Number(renewal.proposedPremium).toLocaleString('en-IN')}</td>
            <td><Badge bg={renewal.status === 'APPROVED' ? 'success' : renewal.status === 'REJECTED' ? 'danger' : 'warning'}>{renewal.status}</Badge></td>
            <td>{canReview && renewal.status === 'REQUESTED' ? (
              <div className="min-w-[220px]">
                <Form.Control size="sm" className="mb-2" placeholder="Decision notes" value={remarks[renewal.id] || ''}
                  onChange={(e) => setRemarks({ ...remarks, [renewal.id]: e.target.value })} />
                <div className="flex gap-2"><Button size="sm" variant="success" onClick={() => review(renewal, 'APPROVED')}>Approve</Button>
                  <Button size="sm" variant="danger" onClick={() => review(renewal, 'REJECTED')}>Reject</Button></div>
              </div>
            ) : renewal.remarks || '—'}</td>
          </tr>)}</tbody>
        </Table>
      </Card>
    </Container>
  );
}
