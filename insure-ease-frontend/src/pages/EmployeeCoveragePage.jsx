import { useEffect, useState } from 'react';
import { Badge, Card, Container, Spinner, Table } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { corporateApi } from '../api/corporateApi';

export default function EmployeeCoveragePage() {
  const [coverage, setCoverage] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    corporateApi.getMyEnrollments()
      .then((response) => setCoverage(response.data || []))
      .catch((error) => toast.error(error.response?.data?.message || 'Could not load your coverage'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Container className="py-10">
      <h1 className="text-3xl font-bold text-slate-900">My Insurance Coverage</h1>
      <p className="text-slate-600 mb-5">Group policies and employee enrollment details linked to your account.</p>
      <Card className="border-0 shadow-sm rounded-2xl overflow-hidden">
        {loading ? <div className="text-center py-12"><Spinner animation="border" /></div> : (
          <Table responsive hover className="mb-0 align-middle">
            <thead className="bg-slate-50"><tr><th className="px-4">Policy</th><th>Coverage</th><th>Premium</th><th>Effective</th><th>Policy term</th><th>Status</th></tr></thead>
            <tbody>{coverage.map((item) => <tr key={item.id}>
              <td className="px-4"><div>{item.policyNumber}</div><small>{item.planName}</small></td>
              <td>{Number(item.coverageAmount).toLocaleString('en-IN')}</td>
              <td>{Number(item.premiumAmount).toLocaleString('en-IN')}</td>
              <td>{item.effectiveDate}</td><td>{item.policyStartDate} – {item.policyEndDate}</td>
              <td><Badge bg={item.status === 'ACTIVE' ? 'success' : 'secondary'}>{item.status}</Badge></td>
            </tr>)}</tbody>
          </Table>
        )}
      </Card>
    </Container>
  );
}
