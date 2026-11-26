import { useEffect, useState } from 'react';
import { Badge, Button, Card, Container, Form, Spinner, Table } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { corporateApi } from '../api/corporateApi';

export default function CorporatePoliciesPage() {
  const [company, setCompany] = useState(null);
  const [policies, setPolicies] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [selected, setSelected] = useState({});
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const current = (await corporateApi.getMine()).data;
      setCompany(current);
      const [policyResult, employeeResult, enrollmentResult] = await Promise.all([
        corporateApi.getPolicies(current.id),
        corporateApi.getEmployees(current.id),
        corporateApi.getEnrollments(current.id)
      ]);
      setPolicies(policyResult.data || []);
      setEmployees((employeeResult.data || []).filter((employee) => employee.status === 'ACTIVE'));
      setEnrollments(enrollmentResult.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not load group policies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const submitEnrollment = async (policyId) => {
    const employeeIds = selected[policyId] || [];
    if (!employeeIds.length) {
      toast.error('Select at least one employee');
      return;
    }
    try {
      await corporateApi.enrollEmployees(company.id, policyId, employeeIds.map(Number));
      toast.success('Employees enrolled in group coverage');
      setSelected({ ...selected, [policyId]: [] });
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not enroll employees');
    }
  };

  if (loading) return <div className="text-center py-16"><Spinner animation="border" /></div>;

  return (
    <Container className="py-10">
      <h1 className="text-3xl font-bold text-slate-900">Group Policies</h1>
      <p className="text-slate-600 mb-5">{company?.companyName} · Enroll active employees in approved coverage.</p>
      <div className="space-y-4">
        {policies.length === 0 && <Card className="border-0 shadow-sm rounded-2xl"><Card.Body className="text-slate-500">
          No approved group policies yet. Submit an application for underwriting to get started.
        </Card.Body></Card>}
        {policies.map((policy) => {
          const enrolled = enrollments.filter((entry) => entry.policyId === policy.id && entry.status === 'ACTIVE');
          const enrolledIds = new Set(enrolled.map((entry) => entry.employeeId));
          const eligible = employees.filter((employee) => !enrolledIds.has(employee.id));
          return (
            <Card key={policy.id} className="border-0 shadow-sm rounded-2xl">
              <Card.Body>
                <div className="flex flex-col md:flex-row justify-between gap-3 mb-3">
                  <div><h5 className="fw-bold mb-1">{policy.planName}</h5>
                    <span className="text-sm text-slate-500">{policy.policyNumber} · {policy.planCategory}</span></div>
                  <Badge bg="success" className="self-start">{policy.status}</Badge>
                </div>
                <div className="text-sm mb-3">
                  Coverage: {Number(policy.coverageAmount).toLocaleString('en-IN')} · Members: {enrolled.length} ·
                  Term: {policy.startDate} – {policy.endDate}
                </div>
                <Form.Group className="mb-3">
                  <Form.Label>Choose eligible employees</Form.Label>
                  <Form.Select multiple value={selected[policy.id] || []}
                    onChange={(event) => setSelected({ ...selected, [policy.id]:
                      Array.from(event.target.selectedOptions, (option) => option.value) })}>
                    {eligible.map((employee) => <option key={employee.id} value={employee.id}>
                      {employee.firstName} {employee.lastName} · {employee.email}
                    </option>)}
                  </Form.Select>
                </Form.Group>
                <Button disabled={policy.status !== 'ACTIVE'} onClick={() => submitEnrollment(policy.id)}
                  className="bg-indigo-600 border-indigo-600">Enroll selected employees</Button>
              </Card.Body>
            </Card>
          );
        })}
      </div>
      <Card className="border-0 shadow-sm rounded-2xl overflow-hidden mt-5">
        <Card.Header className="bg-white fw-bold">Enrolled employees</Card.Header>
        <Table responsive hover className="mb-0 align-middle"><thead className="bg-slate-50">
          <tr><th className="px-4">Policy</th><th>Employee</th><th>Coverage</th><th>Premium</th><th>Status</th></tr>
        </thead><tbody>{enrollments.map((entry) => <tr key={entry.id}>
          <td className="px-4">{entry.policyNumber}</td><td>{entry.employeeName} · {entry.employeeEmail}</td>
          <td>{Number(entry.coverageAmount).toLocaleString('en-IN')}</td><td>{Number(entry.premiumAmount).toLocaleString('en-IN')}</td>
          <td>{entry.status}</td>
        </tr>)}</tbody></Table>
      </Card>
    </Container>
  );
}
