import { useEffect, useState } from 'react';
import { Container, Card, Table, Badge, Form, InputGroup, Spinner, Button } from 'react-bootstrap';
import { Search, Save } from 'lucide-react';
import { toast } from 'react-toastify';
import { userApi } from '../api/userApi';
import { adminApi } from '../api/adminApi';
import { corporateApi } from '../api/corporateApi';
import { useAuth } from '../context/AuthContext';

const ROLES = [
  'ROLE_CUSTOMER', 'ROLE_CORPORATE_CLIENT', 'ROLE_EMPLOYEE', 'ROLE_ADMIN',
  'ROLE_SUPER_ADMIN', 'ROLE_INSURANCE_MANAGER', 'ROLE_CLAIMS_OFFICER',
  'ROLE_FINANCE_OFFICER', 'ROLE_AGENT'
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [savingId, setSavingId] = useState(null);
  const { user: currentUser } = useAuth();

  const load = async () => {
    setLoading(true);
    try {
      const [userResult, clientResult] = await Promise.all([
        userApi.getAllUsers(), corporateApi.getAll()
      ]);
      const records = userResult?.data || [];
      setUsers(records);
      setCompanies(clientResult?.data || []);
      setDrafts(Object.fromEntries(records.map((record) => [record.id, {
        roles: Array.from(record.roles || []),
        status: record.status || 'ACTIVE',
        corporateClientId: record.corporateClientId ? String(record.corporateClientId) : ''
      }])));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const updateDraft = (id, value) => setDrafts((existing) => ({
    ...existing, [id]: { ...existing[id], ...value }
  }));

  const saveUser = async (id) => {
    const draft = drafts[id];
    if (draft.roles.some((role) => ['ROLE_CORPORATE_CLIENT', 'ROLE_EMPLOYEE'].includes(role)) && !draft.corporateClientId) {
      toast.error('Choose a corporate client for corporate users and employees');
      return;
    }
    setSavingId(id);
    try {
      await adminApi.updateUser(id, {
        roles: draft.roles,
        status: draft.status,
        corporateClientId: draft.corporateClientId ? Number(draft.corporateClientId) : null
      });
      toast.success('User permissions updated');
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update user');
    } finally {
      setSavingId(null);
    }
  };

  const filtered = users.filter((u) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      u.email?.toLowerCase().includes(q) ||
      u.username?.toLowerCase().includes(q) ||
      `${u.firstName} ${u.lastName}`.toLowerCase().includes(q)
    );
  });

  return (
    <Container className="py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Users Directory</h1>
          <p className="text-slate-600 mt-1 mb-0">All registered users and their assigned roles</p>
        </div>

        <InputGroup className="sm:max-w-xs">
          <InputGroup.Text className="bg-white">
            <Search className="w-4 h-4 text-slate-400" />
          </InputGroup.Text>
          <Form.Control
            placeholder="Search by name, email..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </InputGroup>
      </div>

      <Card className="border-0 shadow-sm rounded-2xl overflow-hidden">
        {loading ? (
          <div className="text-center py-12">
            <Spinner animation="border" variant="primary" />
          </div>
        ) : (
          <Table responsive hover className="mb-0 align-middle">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
              <tr>
                <th className="py-3 px-4">ID</th>
                <th className="py-3">Name</th>
                <th className="py-3">Username</th>
                <th className="py-3">Email</th>
                <th className="py-3">Roles</th>
                <th className="py-3">Company</th>
                <th className="py-3">Status</th>
                <th className="py-3">Manage access</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 text-slate-500">#{u.id}</td>
                  <td className="fw-semibold text-slate-900">
                    {u.firstName} {u.lastName}
                  </td>
                  <td className="text-slate-600">@{u.username}</td>
                  <td>{u.email}</td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      {Array.from(u.roles || []).map((r) => (
                        <Badge key={r} bg="primary" className="rounded-pill text-xs">
                          {r.replace('ROLE_', '')}
                        </Badge>
                      ))}
                    </div>
                  </td>
                  <td>{u.corporateClientName || '—'}</td>
                  <td>
                    <Form.Select size="sm" value={drafts[u.id]?.status || u.status}
                      disabled={u.id === currentUser?.userId}
                      onChange={(e) => updateDraft(u.id, { status: e.target.value })}>
                      {['ACTIVE', 'INACTIVE', 'SUSPENDED', 'PENDING_VERIFICATION'].map((status) =>
                        <option key={status} value={status}>{status}</option>)}
                    </Form.Select>
                  </td>
                  <td className="min-w-[270px]">
                    <Form.Select size="sm" multiple value={drafts[u.id]?.roles || []}
                      disabled={u.id === currentUser?.userId}
                      onChange={(e) => updateDraft(u.id, {
                        roles: Array.from(e.target.selectedOptions, (option) => option.value)
                      })}>
                      {ROLES.map((role) => <option key={role} value={role}>{role.replace('ROLE_', '')}</option>)}
                    </Form.Select>
                    {(drafts[u.id]?.roles || []).some((role) => ['ROLE_CORPORATE_CLIENT', 'ROLE_EMPLOYEE'].includes(role)) && (
                      <Form.Select size="sm" className="mt-1" value={drafts[u.id]?.corporateClientId || ''}
                        onChange={(e) => updateDraft(u.id, { corporateClientId: e.target.value })}>
                        <option value="">Select company</option>
                        {companies.map((company) => <option key={company.id} value={company.id}>{company.companyName}</option>)}
                      </Form.Select>
                    )}
                    <Button size="sm" variant="outline-primary" className="mt-1"
                      disabled={savingId === u.id || u.id === currentUser?.userId}
                      onClick={() => saveUser(u.id)}>
                      <Save size={13} className="me-1" />{savingId === u.id ? 'Saving…' : 'Save'}
                    </Button>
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
