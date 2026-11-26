import { useEffect, useState } from 'react';
import { Badge, Button, Card, Col, Container, Form, Row, Spinner, Table } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { claimApi } from '../api/claimApi';
import { corporateApi } from '../api/corporateApi';
import { policyApi } from '../api/policyApi';
import { useAuth } from '../context/AuthContext';

export default function ClaimsPage() {
  const { hasRole, isAdmin } = useAuth();
  const canReview = isAdmin || hasRole('ROLE_CLAIMS_OFFICER');
  const isEmployee = hasRole('ROLE_EMPLOYEE');
  const isCorporate = hasRole('ROLE_CORPORATE_CLIENT');
  const [claims, setClaims] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [documents, setDocuments] = useState({});
  const [form, setForm] = useState({ policyId: '', claimantEmployeeId: '', description: '', claimAmount: '', incidentDate: '' });
  const [documentFile, setDocumentFile] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [companyEnrollments, setCompanyEnrollments] = useState([]);
  const [remarks, setRemarks] = useState({});
  const [settlements, setSettlements] = useState({});
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const claimResult = canReview ? await claimApi.getAll() : isCorporate ? await claimApi.getCompany() : await claimApi.getMine();
      const claimRows = claimResult.data || [];
      setClaims(claimRows);
      const docs = {};
      await Promise.all(claimRows.map(async (claim) => {
        const result = await claimApi.getDocuments(claim.id);
        docs[claim.id] = result.data || [];
      }));
      setDocuments(docs);

      if (isCorporate) {
        const company = (await corporateApi.getMine()).data;
        const [policyResult, enrollmentResult, employeeResult] = await Promise.all([
          corporateApi.getPolicies(company.id),
          corporateApi.getEnrollments(company.id),
          corporateApi.getEmployees(company.id)
        ]);
        setPolicies((policyResult.data || []).filter((policy) => policy.status === 'ACTIVE'));
        setCompanyEnrollments((enrollmentResult.data || []).filter((entry) => entry.status === 'ACTIVE'));
        setEmployees((employeeResult.data || []).filter((employee) => employee.status === 'ACTIVE'));
      } else if (!canReview) {
        const individualResult = await policyApi.getMine();
        const individualPolicies = individualResult.data || [];
        let groupPolicies = [];
        if (isEmployee) {
          const coverage = await corporateApi.getMyEnrollments();
          groupPolicies = (coverage.data || [])
            .filter((enrollment) => enrollment.status === 'ACTIVE')
            .map((enrollment) => ({
              id: enrollment.policyId,
              policyNumber: enrollment.policyNumber,
              planName: 'Group coverage',
              status: 'ACTIVE'
            }));
        }
        setPolicies([...individualPolicies.filter((policy) => policy.status === 'ACTIVE'), ...groupPolicies]);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not load claims');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load();   }, [canReview, isEmployee, isCorporate]);

  const submit = async (event) => {
    event.preventDefault();
    try {
      const result = await claimApi.file({
        ...form,
        policyId: Number(form.policyId),
        claimantEmployeeId: isCorporate ? Number(form.claimantEmployeeId) : undefined,
        claimAmount: Number(form.claimAmount)
      });
      if (documentFile) await claimApi.uploadDocument(result.data.id, documentFile);
      toast.success('Claim submitted');
      setForm({ policyId: '', claimantEmployeeId: '', description: '', claimAmount: '', incidentDate: '' });
      setDocumentFile(null);
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Claim was not fully submitted. Check your claims list and try uploading documents.');
      await load();
    }
  };

  const uploadMore = async (claimId, file) => {
    if (!file) return;
    try {
      await claimApi.uploadDocument(claimId, file);
      toast.success('Document uploaded');
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not upload document');
    }
  };

  const verify = async (claimId, documentId, verified) => {
    try {
      await claimApi.verifyDocument(claimId, documentId, verified);
      toast.success('Document verification updated');
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update document');
    }
  };

  const review = async (claim, status) => {
    try {
      await claimApi.review(claim.id, status, remarks[claim.id] || '');
      toast.success(`Claim moved to ${status.toLowerCase().replace('_', ' ')}`);
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not review claim');
    }
  };

  const settle = async (claim) => {
    try {
      await claimApi.settle(claim.id, Number(settlements[claim.id]), remarks[claim.id] || '');
      toast.success('Claim settled');
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not settle claim');
    }
  };

  const download = async (claimId, documentId, fileName) => {
    try {
      const blob = await claimApi.downloadDocument(claimId, documentId);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not download document');
    }
  };

  if (loading) return <div className="text-center py-16"><Spinner animation="border" /></div>;

  return (
    <Container className="py-10">
      <h1 className="text-3xl font-bold text-slate-900">{canReview ? 'Claims Review' : 'My Claims'}</h1>
      <p className="text-slate-600 mb-5">{isCorporate
        ? 'Submit and track claims for employees enrolled in your company policies.'
        : 'File claims against active coverage, upload evidence and track decisions.'}</p>

      {!canReview && (
        <Card className="border-0 shadow-sm rounded-2xl mb-5">
          <Card.Body>
            <h5 className="fw-bold mb-3">Submit a claim</h5>
            {policies.length === 0 ? <p className="text-slate-500 mb-0">No active policies are available for claims.</p> : (
              <Form onSubmit={submit}>
                <Row className="g-3">
                  <Col md={5}><Form.Label>Policy</Form.Label><Form.Select required value={form.policyId}
                    onChange={(e) => setForm({ ...form, policyId: e.target.value })}>
                    <option value="">Select an active policy</option>
                    {policies.map((policy, index) => <option key={`${policy.id}-${index}`} value={policy.id}>
                      {policy.policyNumber} · {policy.planName}
                    </option>)}
                  </Form.Select></Col>
                  {isCorporate && <Col md={4}><Form.Label>Covered employee</Form.Label>
                    <Form.Select required value={form.claimantEmployeeId}
                      onChange={(e) => setForm({ ...form, claimantEmployeeId: e.target.value })}>
                      <option value="">Select an enrolled employee</option>
                      {employees.filter((employee) => companyEnrollments.some((entry) =>
                        entry.employeeId === employee.id && entry.policyId === Number(form.policyId)))
                        .map((employee) => <option key={employee.id} value={employee.id}>
                          {employee.firstName} {employee.lastName} · {employee.email}
                        </option>)}
                    </Form.Select></Col>}
                  <Col md={3}><Form.Label>Amount</Form.Label><Form.Control required type="number" min="1" step="0.01"
                    value={form.claimAmount} onChange={(e) => setForm({ ...form, claimAmount: e.target.value })} /></Col>
                  <Col md={4}><Form.Label>Incident date</Form.Label><Form.Control required type="date" max={new Date().toISOString().slice(0, 10)}
                    value={form.incidentDate} onChange={(e) => setForm({ ...form, incidentDate: e.target.value })} /></Col>
                  <Col md={8}><Form.Label>Description</Form.Label><Form.Control required as="textarea" rows={2}
                    value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Col>
                  <Col md={4}><Form.Label>Supporting document (PDF/JPEG/PNG, max 10 MB)</Form.Label>
                    <Form.Control required type="file" accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
                      onChange={(e) => setDocumentFile(e.target.files?.[0] || null)} /></Col>
                </Row>
                <Button className="mt-3 bg-indigo-600 border-indigo-600" type="submit">Submit claim</Button>
              </Form>
            )}
          </Card.Body>
        </Card>
      )}

      <Card className="border-0 shadow-sm rounded-2xl overflow-hidden">
        <Table responsive className="mb-0 align-middle">
          <thead className="bg-slate-50"><tr>
            <th className="px-4">Claim</th><th>Policy / Claimant</th><th>Amount</th><th>Incident</th><th>Status</th><th>Documents & actions</th>
          </tr></thead>
          <tbody>{claims.map((claim) => (
            <tr key={claim.id}>
              <td className="px-4"><div className="fw-semibold">{claim.claimNumber}</div><small>{claim.description}</small></td>
              <td>{claim.policyNumber}<br />{(canReview || isCorporate) && <small>{claim.claimantName}</small>}
                {isCorporate && claim.submittedByName && <small className="d-block">Submitted by {claim.submittedByName}</small>}</td>
              <td>{Number(claim.claimAmount).toLocaleString('en-IN')}</td><td>{claim.incidentDate}</td>
              <td><Badge bg={claim.status === 'APPROVED' || claim.status === 'SETTLED' ? 'success' : claim.status === 'REJECTED' ? 'danger' : 'warning'}>
                {claim.status}</Badge>{claim.settlementAmount && <div className="text-xs mt-1">Settled: {claim.settlementAmount}</div>}</td>
              <td className="min-w-[320px]">
                <div className="space-y-1 mb-2">
                  {(documents[claim.id] || []).map((document) => <div key={document.id} className="flex items-center gap-2 text-sm">
                    <button className="text-indigo-600 underline" type="button" onClick={() => download(claim.id, document.id, document.fileName)}>
                      {document.fileName}
                    </button>
                    <Badge bg={document.verified ? 'success' : 'secondary'}>{document.verified ? 'Verified' : 'Unverified'}</Badge>
                    {canReview && <Button size="sm" variant="outline-primary"
                      onClick={() => verify(claim.id, document.id, !document.verified)}>
                      {document.verified ? 'Undo' : 'Verify'}
                    </Button>}
                  </div>)}
                </div>
                {!canReview && !['SETTLED', 'REJECTED'].includes(claim.status) &&
                  <Form.Control size="sm" type="file" accept=".pdf,.png,.jpg,.jpeg"
                    onChange={(e) => uploadMore(claim.id, e.target.files?.[0])} />}
                {canReview && ['FILED', 'UNDER_REVIEW'].includes(claim.status) && (
                  <div className="space-y-2">
                    <Form.Control size="sm" placeholder="Review notes" value={remarks[claim.id] || ''}
                      onChange={(e) => setRemarks({ ...remarks, [claim.id]: e.target.value })} />
                    <div className="flex gap-1">
                      <Button size="sm" variant="outline-primary" onClick={() => review(claim, 'UNDER_REVIEW')}>Review</Button>
                      <Button size="sm" variant="success" onClick={() => review(claim, 'APPROVED')}>Approve</Button>
                      <Button size="sm" variant="danger" onClick={() => review(claim, 'REJECTED')}>Reject</Button>
                    </div>
                  </div>
                )}
                {canReview && claim.status === 'APPROVED' && <div className="space-y-2">
                  <Form.Control size="sm" type="number" min="0.01" max={claim.claimAmount} step="0.01" placeholder="Settlement amount"
                    value={settlements[claim.id] || ''} onChange={(e) => setSettlements({ ...settlements, [claim.id]: e.target.value })} />
                  <Button size="sm" variant="success" onClick={() => settle(claim)} disabled={!settlements[claim.id]}>Record settlement</Button>
                </div>}
              </td>
            </tr>
          ))}</tbody>
        </Table>
      </Card>
    </Container>
  );
}
