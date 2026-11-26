import { useCallback, useEffect, useState } from 'react';
import { Badge, Button, Card, Container, Form, Spinner, Table } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { policyApi } from '../api/policyApi';

export default function PolicyReviewPage() {
  const [policies, setPolicies] = useState([]);
  const [remarks, setRemarks] = useState({});
  const [loading, setLoading] = useState(true);
  const [reviewingId, setReviewingId] = useState(null);

  const loadPolicies = useCallback(async () => {
    setLoading(true);
    try {
      const response = await policyApi.getAll('PENDING');
      setPolicies(response.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not load pending policy enrollments');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPolicies();
  }, [loadPolicies]);

  const review = async (policy, status) => {
    setReviewingId(policy.id);
    try {
      await policyApi.review(policy.id, status, remarks[policy.id] || '');
      toast.success(`Enrollment ${status === 'ACTIVE' ? 'approved' : 'rejected'}`);
      await loadPolicies();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not review this enrollment');
    } finally {
      setReviewingId(null);
    }
  };

  return (
    <Container className="py-10">
      <h1 className="text-3xl font-bold text-slate-900">Policy Enrollment Review</h1>
      <p className="text-slate-600 mb-5">Approve or reject customer enrollments. Approved policies become active immediately.</p>
      <Card className="border-0 shadow-sm rounded-2xl overflow-hidden">
        {loading ? (
          <div className="text-center py-12"><Spinner animation="border" /></div>
        ) : policies.length === 0 ? (
          <div className="text-center py-12 text-slate-600">There are no pending policy enrollments.</div>
        ) : (
          <Table responsive hover className="mb-0 align-middle">
            <thead className="bg-slate-50">
              <tr><th className="px-4">Customer</th><th>Plan</th><th>Coverage</th><th>Premium</th><th>Submitted</th><th>Decision</th></tr>
            </thead>
            <tbody>
              {policies.map((policy) => (
                <tr key={policy.id}>
                  <td className="px-4"><div className="font-semibold">{policy.customerName}</div><small className="text-slate-500">{policy.customerEmail}</small></td>
                  <td><div>{policy.planName}</div><small className="text-slate-500">{policy.policyNumber}</small></td>
                  <td>{Number(policy.coverageAmount || 0).toLocaleString('en-IN')}</td>
                  <td>{Number(policy.premiumAmount || 0).toLocaleString('en-IN')}</td>
                  <td>{policy.createdAt ? new Date(policy.createdAt).toLocaleDateString() : '—'}</td>
                  <td>
                    <div className="min-w-[220px]">
                      <Badge bg="warning" className="mb-2">{policy.status}</Badge>
                      <Form.Control size="sm" className="mb-2" placeholder="Decision notes (optional)"
                        value={remarks[policy.id] || ''}
                        onChange={(event) => setRemarks({ ...remarks, [policy.id]: event.target.value })} />
                      <div className="flex gap-2">
                        <Button size="sm" variant="success" disabled={reviewingId === policy.id}
                          onClick={() => review(policy, 'ACTIVE')}>Approve</Button>
                        <Button size="sm" variant="outline-danger" disabled={reviewingId === policy.id}
                          onClick={() => review(policy, 'REJECTED')}>Reject</Button>
                      </div>
                    </div>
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
