import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, Container, Spinner, Table } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { policyApi } from '../api/policyApi';

const STATUS_COLORS = {
  ACTIVE: 'success',
  PENDING: 'warning',
  REJECTED: 'danger',
  CANCELLED: 'secondary',
  EXPIRED: 'secondary'
};

export default function MyPoliciesPage() {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  const loadPolicies = useCallback(async () => {
    setLoading(true);
    try {
      const response = await policyApi.getMine();
      setPolicies(response.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not load your policies');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPolicies();
  }, [loadPolicies]);

  const cancelPolicy = async (policy) => {
    if (!window.confirm(`Cancel enrollment ${policy.policyNumber}?`)) return;
    setCancellingId(policy.id);
    try {
      await policyApi.cancel(policy.id);
      toast.success('Enrollment cancelled');
      await loadPolicies();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not cancel this enrollment');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <Container className="py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My Policies</h1>
          <p className="text-slate-600 mb-0">Track enrollment decisions and active coverage.</p>
        </div>
        <Button as={Link} to="/plans" className="bg-indigo-600 border-indigo-600 rounded-xl">
          Browse Plans
        </Button>
      </div>

      <Card className="border-0 shadow-sm rounded-2xl overflow-hidden">
        {loading ? (
          <div className="text-center py-12"><Spinner animation="border" /></div>
        ) : policies.length === 0 ? (
          <div className="text-center py-12 px-4">
            <h5 className="font-bold text-slate-800">No policy enrollments yet</h5>
            <p className="text-slate-600">Choose a plan to start your enrollment.</p>
            <Button as={Link} to="/plans" variant="outline-primary" className="rounded-xl">Explore plans</Button>
          </div>
        ) : (
          <Table responsive hover className="mb-0 align-middle">
            <thead className="bg-slate-50">
              <tr><th className="px-4">Plan</th><th>Policy number</th><th>Coverage</th><th>Premium</th><th>Term</th><th>Status</th><th>Decision / action</th></tr>
            </thead>
            <tbody>
              {policies.map((policy) => (
                <tr key={policy.id}>
                  <td className="px-4"><div className="font-semibold">{policy.planName}</div><small className="text-slate-500">{policy.planCategory}</small></td>
                  <td>{policy.policyNumber}</td>
                  <td>{Number(policy.coverageAmount || 0).toLocaleString('en-IN')}</td>
                  <td>{Number(policy.premiumAmount || 0).toLocaleString('en-IN')}</td>
                  <td>{policy.tenureMonths} months</td>
                  <td><Badge bg={STATUS_COLORS[policy.status] || 'secondary'}>{policy.status}</Badge></td>
                  <td>
                    {policy.status === 'PENDING' ? (
                      <div>
                        <div className="text-sm text-slate-600 mb-1">Awaiting policy review</div>
                        <Button size="sm" variant="outline-danger" disabled={cancellingId === policy.id}
                          onClick={() => cancelPolicy(policy)}>
                          {cancellingId === policy.id ? 'Cancelling...' : 'Cancel'}
                        </Button>
                      </div>
                    ) : policy.adminRemarks || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </Container>
  );
}
