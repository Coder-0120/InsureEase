import { useEffect, useState } from 'react';
import { Badge, Button, Card, Col, Container, Form, Row, Spinner, Table } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { billingApi } from '../api/billingApi';
import { corporateApi } from '../api/corporateApi';
import { useAuth } from '../context/AuthContext';

const EMPTY_FORM = { policyId: '', amount: '', dueDate: '', periodStart: '', periodEnd: '' };

export default function FinancePage() {
  const { hasRole, isAdmin } = useAuth();
  const isFinance = isAdmin || hasRole('ROLE_FINANCE_OFFICER');
  const [company, setCompany] = useState(null);
  const [policies, setPolicies] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [payments, setPayments] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [paymentForms, setPaymentForms] = useState({});
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      if (isFinance) {
        const [invoiceResult, paymentResult] = await Promise.all([
          billingApi.getAllInvoices(), billingApi.getPayments()
        ]);
        setInvoices(invoiceResult.data || []);
        setPayments(paymentResult.data || []);
        const policyResult = await billingApi.getGroupPolicies();
        setPolicies(policyResult.data || []);
      } else {
        const [invoiceResult, paymentResult] = await Promise.all([
          billingApi.getMyInvoices(), billingApi.getMyPayments()
        ]);
        setInvoices(invoiceResult.data || []);
        setPayments(paymentResult.data || []);
        setCompany((await corporateApi.getMine()).data);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not load billing data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [isFinance]);

  const createInvoice = async (event) => {
    event.preventDefault();
    try {
      await billingApi.createInvoice({
        ...form,
        policyId: Number(form.policyId),
        amount: Number(form.amount)
      });
      toast.success('Invoice generated');
      setForm(EMPTY_FORM);
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not generate invoice');
    }
  };

  const recordPayment = async (invoice) => {
    const payment = paymentForms[invoice.id] || {};
    if (!payment.amount || !payment.paymentMode) {
      toast.error('Enter the received amount and payment mode');
      return;
    }
    try {
      await billingApi.recordPayment({
        invoiceId: invoice.id,
        amount: Number(payment.amount),
        paymentMode: payment.paymentMode,
        transactionRef: payment.transactionRef || undefined
      });
      toast.success('Payment recorded');
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not record payment');
    }
  };

  if (loading) return <div className="text-center py-16"><Spinner animation="border" /></div>;

  return (
    <Container className="py-10">
      <h1 className="text-3xl font-bold text-slate-900">{isFinance ? 'Billing & Payments' : 'Company Billing'}</h1>
      <p className="text-slate-600 mb-5">{company?.companyName || 'Generate invoices, record receipts and track outstanding balances.'}</p>

      {isFinance && (
        <Card className="border-0 shadow-sm rounded-2xl mb-5">
          <Card.Body>
            <h5 className="fw-bold mb-3">Generate group invoice</h5>
            <Form onSubmit={createInvoice}>
              <Row className="g-3">
                <Col md={4}><Form.Label>Group policy</Form.Label><Form.Select required value={form.policyId}
                  onChange={(e) => {
                    const policy = policies.find((item) => item.id === Number(e.target.value));
                    setForm({ ...form, policyId: e.target.value, amount: policy?.premiumAmount || '' });
                  }}>
                  <option value="">Select an active group policy</option>
                  {policies.filter((policy) => policy.status === 'ACTIVE').map((policy) => <option key={policy.id} value={policy.id}>
                    {policy.policyNumber} · {policy.corporateClientName || policy.planName}
                  </option>)}
                </Form.Select></Col>
                <Col md={2}><Form.Label>Amount</Form.Label><Form.Control required type="number" min="0.01" step="0.01"
                  value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></Col>
                <Col md={2}><Form.Label>Due date</Form.Label><Form.Control required type="date" min={new Date().toISOString().slice(0, 10)}
                  value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} /></Col>
                <Col md={2}><Form.Label>Period start</Form.Label><Form.Control required type="date" value={form.periodStart}
                  onChange={(e) => setForm({ ...form, periodStart: e.target.value })} /></Col>
                <Col md={2}><Form.Label>Period end</Form.Label><Form.Control required type="date" value={form.periodEnd}
                  onChange={(e) => setForm({ ...form, periodEnd: e.target.value })} /></Col>
              </Row>
              <Button type="submit" className="mt-3 bg-indigo-600 border-indigo-600">Generate invoice</Button>
            </Form>
          </Card.Body>
        </Card>
      )}

      <Card className="border-0 shadow-sm rounded-2xl overflow-hidden mb-5">
        <Card.Header className="bg-white fw-bold">Invoices</Card.Header>
        <Table responsive className="mb-0 align-middle">
          <thead className="bg-slate-50"><tr><th className="px-4">Invoice</th><th>Policy</th><th>Amount</th><th>Paid</th><th>Balance</th><th>Due</th><th>Status</th>{isFinance && <th>Record payment</th>}</tr></thead>
          <tbody>{invoices.map((invoice) => <tr key={invoice.id}>
            <td className="px-4">{invoice.invoiceNumber}</td><td>{invoice.policyNumber}</td>
            <td>{Number(invoice.amount).toLocaleString('en-IN')}</td><td>{Number(invoice.amountPaid).toLocaleString('en-IN')}</td>
            <td>{Number(invoice.balanceDue).toLocaleString('en-IN')}</td><td>{invoice.dueDate}</td>
            <td><Badge bg={invoice.status === 'PAID' ? 'success' : invoice.status === 'VOID' ? 'secondary' : 'warning'}>{invoice.status}</Badge></td>
            {isFinance && <td className="min-w-[320px]">
              {invoice.balanceDue > 0 && <div className="flex flex-wrap gap-1">
                <Form.Control size="sm" type="number" min="0.01" max={invoice.balanceDue} step="0.01" placeholder="Amount"
                  value={paymentForms[invoice.id]?.amount || ''}
                  onChange={(e) => setPaymentForms({ ...paymentForms, [invoice.id]: { ...paymentForms[invoice.id], amount: e.target.value } })} />
                <Form.Select size="sm" value={paymentForms[invoice.id]?.paymentMode || ''}
                  onChange={(e) => setPaymentForms({ ...paymentForms, [invoice.id]: { ...paymentForms[invoice.id], paymentMode: e.target.value } })}>
                  <option value="">Payment mode</option><option>Bank transfer</option><option>Cheque</option><option>UPI</option><option>Card</option><option>Other</option>
                </Form.Select>
                <Form.Control size="sm" placeholder="Transaction reference (optional)"
                  value={paymentForms[invoice.id]?.transactionRef || ''}
                  onChange={(e) => setPaymentForms({ ...paymentForms, [invoice.id]: { ...paymentForms[invoice.id], transactionRef: e.target.value } })} />
                <Button size="sm" onClick={() => recordPayment(invoice)}>Record received payment</Button>
              </div>}
            </td>}
          </tr>)}</tbody>
        </Table>
      </Card>

      <Card className="border-0 shadow-sm rounded-2xl overflow-hidden">
        <Card.Header className="bg-white fw-bold">Payment ledger</Card.Header>
        <Table responsive className="mb-0 align-middle">
          <thead className="bg-slate-50"><tr><th className="px-4">Receipt / Transaction</th><th>Invoice</th><th>Policy</th><th>Amount</th><th>Mode</th><th>Date</th></tr></thead>
          <tbody>{payments.map((payment) => <tr key={payment.id}>
            <td className="px-4">{payment.transactionRef}</td><td>{payment.invoiceId ? `#${payment.invoiceId}` : '—'}</td>
            <td>{payment.policyNumber}</td><td>{Number(payment.amount).toLocaleString('en-IN')}</td>
            <td>{payment.paymentMode}</td><td>{payment.createdAt ? new Date(payment.createdAt).toLocaleDateString() : '—'}</td>
          </tr>)}</tbody>
        </Table>
      </Card>
    </Container>
  );
}
