import { useEffect, useState } from 'react';
import { Badge, Button, Card, Col, Container, Form, Row, Spinner, Table } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { corporateApi } from '../api/corporateApi';

const INITIAL_FORM = {
  firstName: '', lastName: '', email: '', username: '', password: '', phone: '', employeeNumber: ''
};

export default function CorporateEmployeesPage() {
  const [company, setCompany] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const response = await corporateApi.getMine();
      const currentCompany = response.data;
      setCompany(currentCompany);
      const staff = await corporateApi.getEmployees(currentCompany.id);
      setEmployees(staff.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not load company employees');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const createEmployee = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await corporateApi.createEmployee(company.id, form);
      toast.success('Employee account created');
      setForm(INITIAL_FORM);
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not create employee');
    } finally {
      setSaving(false);
    }
  };

  const toggleEmployee = async (employee) => {
    const status = employee.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await corporateApi.updateEmployeeStatus(company.id, employee.id, status);
      toast.success(`Employee marked ${status.toLowerCase()}`);
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update employee');
    }
  };

  if (loading) return <div className="text-center py-16"><Spinner animation="border" /></div>;

  return (
    <Container className="py-10">
      <h1 className="text-3xl font-bold text-slate-900">Company Employees</h1>
      <p className="text-slate-600 mb-5">{company?.companyName} · Add, view and deactivate employee accounts.</p>
      <Card className="border-0 shadow-sm rounded-2xl mb-5">
        <Card.Body>
          <h5 className="fw-bold mb-3">Add employee</h5>
          <Form onSubmit={createEmployee}>
            <Row className="g-3">
              {[
                ['firstName', 'First name', 'text'],
                ['lastName', 'Last name', 'text'],
                ['email', 'Email', 'email'],
                ['username', 'Username', 'text'],
                ['password', 'Temporary password', 'password'],
                ['phone', 'Phone', 'tel'],
                ['employeeNumber', 'Employee number', 'text']
              ].map(([name, label, type]) => (
                <Col md={4} key={name}>
                  <Form.Label>{label}</Form.Label>
                  <Form.Control required={['firstName', 'lastName', 'email', 'username', 'password'].includes(name)}
                    type={type} minLength={name === 'password' ? 8 : undefined} value={form[name]}
                    onChange={(event) => setForm({ ...form, [name]: event.target.value })} />
                </Col>
              ))}
            </Row>
            <Button className="mt-3 bg-indigo-600 border-indigo-600" type="submit" disabled={saving}>
              {saving ? 'Creating…' : 'Create employee'}
            </Button>
          </Form>
        </Card.Body>
      </Card>
      <Card className="border-0 shadow-sm rounded-2xl overflow-hidden">
        <Table responsive hover className="mb-0 align-middle">
          <thead className="bg-slate-50"><tr><th className="px-4">Employee</th><th>Employee no.</th><th>Email</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{employees.map((employee) => (
            <tr key={employee.id}>
              <td className="px-4">{employee.firstName} {employee.lastName}</td><td>{employee.employeeNumber || '—'}</td>
              <td>{employee.email}</td><td><Badge bg={employee.status === 'ACTIVE' ? 'success' : 'secondary'}>{employee.status}</Badge></td>
              <td><Button size="sm" variant={employee.status === 'ACTIVE' ? 'outline-danger' : 'outline-success'}
                onClick={() => toggleEmployee(employee)}>{employee.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}</Button></td>
            </tr>
          ))}</tbody>
        </Table>
      </Card>
    </Container>
  );
}
