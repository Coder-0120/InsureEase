import { useEffect, useState } from 'react';
import { Container, Card, Table, Button, Badge, Form, Row, Col, Spinner } from 'react-bootstrap';
import { Pencil, Plus, Building2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { corporateApi } from '../api/corporateApi';
import { userApi } from '../api/userApi';

const EMPTY_FORM = {
  companyName: '',
  registrationNumber: '',
  industry: '',
  contactEmail: '',
  contactPhone: '',
  address: '',
  contactUserId: ''
};

export default function AdminCorporateClientsPage() {
  const [clients, setClients] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [clientRes, userRes] = await Promise.all([corporateApi.getAll(), userApi.getAllUsers()]);
      setClients(clientRes.data || []);
      setUsers(userRes.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load corporate clients');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      contactUserId: form.contactUserId ? Number(form.contactUserId) : null
    };
    try {
      if (editingId) {
        await corporateApi.update(editingId, payload);
        toast.success('Corporate client updated');
      } else {
        await corporateApi.create(payload);
        toast.success('Corporate client created');
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not save corporate client');
    } finally {
      setSaving(false);
    }
  };

  const edit = (client) => {
    setEditingId(client.id);
    setForm({
      companyName: client.companyName || '',
      registrationNumber: client.registrationNumber || '',
      industry: client.industry || '',
      contactEmail: client.contactEmail || '',
      contactPhone: client.contactPhone || '',
      address: client.address || '',
      contactUserId: ''
    });
  };

  const toggleStatus = async (client) => {
    const status = client.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await corporateApi.updateStatus(client.id, status);
      toast.success(`Client marked ${status.toLowerCase()}`);
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update client status');
    }
  };

  return (
    <Container className="py-10">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900">Corporate Clients</h1>
        <p className="text-slate-600 mb-0">Manage company accounts and their designated client users.</p>
      </div>

      <Card className="border-0 shadow-sm rounded-2xl mb-5">
        <Card.Body className="p-4">
          <h5 className="font-bold mb-3">{editingId ? 'Edit corporate client' : 'Add corporate client'}</h5>
          <Form onSubmit={save}>
            <Row className="g-3">
              {[
                ['companyName', 'Company name', true],
                ['registrationNumber', 'Registration number', true],
                ['industry', 'Industry', false],
                ['contactEmail', 'Contact email', true],
                ['contactPhone', 'Contact phone', false],
                ['address', 'Address', false]
              ].map(([field, label, required]) => (
                <Col md={6} key={field}>
                  <Form.Label>{label}</Form.Label>
                  <Form.Control
                    required={required}
                    type={field === 'contactEmail' ? 'email' : 'text'}
                    value={form[field]}
                    onChange={(event) => setForm({ ...form, [field]: event.target.value })}
                  />
                </Col>
              ))}
              <Col md={6}>
                <Form.Label>Corporate account user (optional)</Form.Label>
                <Form.Select
                  value={form.contactUserId}
                  onChange={(event) => setForm({ ...form, contactUserId: event.target.value })}
                >
                  <option value="">Select a registered user</option>
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>{user.email} · {user.firstName} {user.lastName}</option>
                  ))}
                </Form.Select>
              </Col>
            </Row>
            <div className="flex gap-2 mt-4">
              <Button type="submit" disabled={saving} className="bg-indigo-600 border-indigo-600">
                <Plus size={16} className="me-1" />{saving ? 'Saving…' : editingId ? 'Save changes' : 'Create client'}
              </Button>
              {editingId && <Button variant="outline-secondary" onClick={() => { setEditingId(null); setForm(EMPTY_FORM); }}>Cancel</Button>}
            </div>
          </Form>
        </Card.Body>
      </Card>

      <Card className="border-0 shadow-sm rounded-2xl overflow-hidden">
        {loading ? <div className="text-center py-10"><Spinner animation="border" /></div> : (
          <Table responsive hover className="mb-0 align-middle">
            <thead className="bg-slate-50"><tr>
              <th className="px-4">Company</th><th>Registration</th><th>Contact</th><th>Employees</th><th>Policies</th><th>Status</th><th>Actions</th>
            </tr></thead>
            <tbody>{clients.map((client) => (
              <tr key={client.id}>
                <td className="px-4 fw-semibold"><Building2 size={15} className="me-2 text-indigo-600" />{client.companyName}</td>
                <td>{client.registrationNumber}</td><td>{client.contactEmail}</td>
                <td>{client.employeeCount}</td><td>{client.policyCount}</td>
                <td><Badge bg={client.status === 'ACTIVE' ? 'success' : 'secondary'}>{client.status}</Badge></td>
                <td className="text-nowrap">
                  <Button size="sm" variant="outline-primary" className="me-2" onClick={() => edit(client)}><Pencil size={14} /></Button>
                  <Button size="sm" variant={client.status === 'ACTIVE' ? 'outline-danger' : 'outline-success'}
                    onClick={() => toggleStatus(client)}>{client.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}</Button>
                </td>
              </tr>
            ))}</tbody>
          </Table>
        )}
      </Card>
    </Container>
  );
}
