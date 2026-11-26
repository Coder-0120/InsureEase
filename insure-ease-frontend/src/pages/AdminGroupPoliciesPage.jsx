import { useEffect, useState } from 'react';
import { Badge, Card, Container, Spinner, Table } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { corporateApi } from '../api/corporateApi';
import { policyApi } from '../api/policyApi';

export default function AdminGroupPoliciesPage() {
  const [policies, setPolicies] = useState([]);
  const [memberCounts, setMemberCounts] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const response = await policyApi.getAll();
        const groupPolicies = (response.data || []).filter((policy) => policy.corporateClientId);
        setPolicies(groupPolicies);
        const companyIds = [...new Set(groupPolicies.map((policy) => policy.corporateClientId))];
        const enrollments = await Promise.all(companyIds.map((id) => corporateApi.getEnrollments(id)));
        const counts = {};
        enrollments.forEach((result) => (result.data || []).forEach((entry) => {
          if (entry.status === 'ACTIVE') counts[entry.policyId] = (counts[entry.policyId] || 0) + 1;
        }));
        setMemberCounts(counts);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Could not load group policies');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <Container className="py-10">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900">Group Policies</h1>
        <p className="text-slate-600 mb-0">Approved corporate contracts and employee enrollment counts.</p>
      </div>
      <Card className="border-0 shadow-sm rounded-2xl overflow-hidden">
        {loading ? <div className="text-center py-12"><Spinner animation="border" /></div> : (
          <Table responsive hover className="mb-0 align-middle">
            <thead className="bg-slate-50"><tr>
              <th className="px-4">Policy</th><th>Company</th><th>Product</th><th>Members</th><th>Per-employee coverage</th><th>Premium</th><th>Term</th><th>Status</th>
            </tr></thead>
            <tbody>{policies.map((policy) => (
              <tr key={policy.id}>
                <td className="px-4 fw-semibold">{policy.policyNumber}</td><td>{policy.corporateClientName}</td>
                <td>{policy.planName}</td><td>{memberCounts[policy.id] || 0} / {policy.employeeCapacity || '—'}</td>
                <td>{Number(policy.coverageAmount).toLocaleString('en-IN')}</td>
                <td>{Number(policy.premiumAmount).toLocaleString('en-IN')}</td>
                <td>{policy.startDate} – {policy.endDate}</td>
                <td><Badge bg={policy.status === 'ACTIVE' ? 'success' : 'secondary'}>{policy.status}</Badge></td>
              </tr>
            ))}</tbody>
          </Table>
        )}
      </Card>
      <div className="flex flex-wrap gap-3 mt-4">
        <Link to="/workflows/underwriting" className="text-indigo-600">Manage underwriting applications</Link>
        <Link to="/workflows/renewals" className="text-indigo-600">Manage policy renewals</Link>
        <Link to="/admin/corporate-clients" className="text-indigo-600">Manage corporate clients</Link>
      </div>
    </Container>
  );
}
