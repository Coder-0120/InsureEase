import { useEffect, useState } from 'react';
import { Card, Container, Row, Col, Spinner } from 'react-bootstrap';
import { Building2, Users, ClipboardCheck, RefreshCw, FileWarning, Receipt } from 'lucide-react';
import { toast } from 'react-toastify';
import { adminApi } from '../api/adminApi';

const METRICS = [
  ['corporateClients', 'Active corporate clients', Building2],
  ['employees', 'Employees', Users],
  ['pendingUnderwritingApplications', 'Pending underwriting', ClipboardCheck],
  ['pendingRenewals', 'Pending renewals', RefreshCw],
  ['openClaims', 'Open claims', FileWarning],
  ['outstandingInvoices', 'Outstanding invoices', Receipt]
];

export default function AdminReportsPage() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.getReports()
      .then((response) => setReport(response.data))
      .catch((error) => toast.error(error.response?.data?.message || 'Could not load operations report'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Container className="py-10">
      <h1 className="text-3xl font-bold text-slate-900">Operations Report</h1>
      <p className="text-slate-600 mb-5">Live operational counts and outstanding group invoice balance.</p>
      {loading ? <div className="text-center py-16"><Spinner animation="border" /></div> : report && (
        <>
          <Row className="g-4">
            {METRICS.map(([key, title, Icon]) => (
              <Col sm={6} lg={4} key={key}>
                <Card className="border-0 shadow-sm rounded-2xl h-100"><Card.Body>
                  <div className="flex items-center justify-between">
                    <div><p className="text-sm text-slate-500 mb-1">{title}</p><div className="text-3xl fw-bold">{report[key] ?? 0}</div></div>
                    <Icon className="text-indigo-600" size={26} />
                  </div>
                </Card.Body></Card>
              </Col>
            ))}
            <Col sm={6} lg={4}><Card className="border-0 shadow-sm rounded-2xl h-100"><Card.Body>
              <p className="text-sm text-slate-500 mb-1">Outstanding balance</p>
              <div className="text-3xl fw-bold">₹{Number(report.outstandingBalance || 0).toLocaleString('en-IN')}</div>
            </Card.Body></Card></Col>
          </Row>
        </>
      )}
    </Container>
  );
}
