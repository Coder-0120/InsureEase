import { useEffect, useState } from 'react';
import { Container, Card, Table, Button, Badge, Modal, Form, Row, Col, Spinner } from 'react-bootstrap';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { planApi } from '../api/planApi';

const CATEGORIES = ['LIFE', 'HEALTH', 'VEHICLE', 'HOME', 'TRAVEL', 'BUSINESS'];

const EMPTY_PLAN = {
  name: '',
  category: 'HEALTH',
  description: '',
  basePremium: '',
  coverageAmount: '',
  tenureMonths: 12,
  active: true,
  groupEligible: true
};

export default function AdminPlansPage() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PLAN);
  const [saving, setSaving] = useState(false);

  const loadPlans = async () => {
    setLoading(true);
    try {
      const res = await planApi.getAllPlansForAdmin();
      setPlans(res?.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load plans');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlans();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_PLAN);
    setShowModal(true);
  };

  const openEdit = (plan) => {
    setEditingId(plan.id);
    setForm({
      name: plan.name,
      category: plan.category,
      description: plan.description || '',
      basePremium: plan.basePremium,
      coverageAmount: plan.coverageAmount,
      tenureMonths: plan.tenureMonths,
      active: plan.active ?? true,
      groupEligible: plan.groupEligible ?? true
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      basePremium: Number(form.basePremium),
      coverageAmount: Number(form.coverageAmount),
      tenureMonths: Number(form.tenureMonths)
    };
    try {
      if (editingId) {
        await planApi.updatePlan(editingId, payload);
        toast.success('Policy plan updated');
      } else {
        await planApi.createPlan(payload);
        toast.success('Policy plan created');
      }
      setShowModal(false);
      loadPlans();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleStatus = async (plan) => {
    const action = plan.active ? 'deactivate' : 'activate';
    if (!window.confirm(`${action[0].toUpperCase()}${action.slice(1)} this policy plan?`)) return;
    try {
      if (plan.active) await planApi.deactivatePlan(plan.id);
      else await planApi.activatePlan(plan.id);
      toast.success(`Policy plan ${action}d`);
      loadPlans();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not deactivate plan');
    }
  };

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val || 0);

  return (
    <Container className="py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Manage Policy Plans</h1>
          <p className="text-slate-600 mt-1 mb-0">Create, edit, or deactivate insurance plans</p>
        </div>
        <Button onClick={openCreate} className="rounded-xl bg-indigo-600 border-indigo-600 flex items-center gap-2">
          <Plus className="w-4 h-4" />
          <span>New Policy Plan</span>
        </Button>
      </div>

      <Card className="border-0 shadow-sm rounded-2xl overflow-hidden">
        {loading ? (
          <div className="text-center py-12">
            <Spinner animation="border" variant="primary" />
          </div>
        ) : plans.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            No active plans found. Click &quot;New Policy Plan&quot; to add one.
          </div>
        ) : (
          <Table responsive hover className="mb-0 align-middle">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
              <tr>
                <th className="py-3 px-4">ID</th>
                <th className="py-3">Name</th>
                <th className="py-3">Category</th>
                <th className="py-3">Base Premium</th>
                <th className="py-3">Coverage</th>
                <th className="py-3">Tenure</th>
                <th className="py-3">Group eligible</th>
                <th className="py-3 text-end px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {plans.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 text-slate-500">#{p.id}</td>
                  <td className="fw-semibold text-slate-900">{p.name}</td>
                  <td>
                    <Badge bg="primary" className="rounded-pill">{p.category}</Badge>
                  </td>
                  <td>{formatCurrency(p.basePremium)}</td>
                  <td>{formatCurrency(p.coverageAmount)}</td>
                  <td>{p.tenureMonths} mo</td>
                  <td>{p.groupEligible ? 'Yes' : 'No'}</td>
                  <td className="text-end px-4">
                    <div className="inline-flex gap-2">
                      <Button size="sm" variant="outline-primary" onClick={() => openEdit(p)} className="rounded-lg">
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button size="sm" variant={p.active ? 'outline-danger' : 'outline-success'}
                        onClick={() => handleStatus(p)} className="rounded-lg">
                        {p.active ? <Trash2 className="w-3.5 h-3.5" /> : 'Activate'}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>

      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Form onSubmit={handleSave}>
          <Modal.Header closeButton>
            <Modal.Title className="font-bold">
              {editingId ? 'Edit Policy Plan' : 'Create Policy Plan'}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body className="space-y-3">
            <Form.Group>
              <Form.Label className="text-sm fw-medium">Plan Name *</Form.Label>
              <Form.Control
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. ShieldCare Family Health"
              />
            </Form.Group>

            <Form.Check
              type="switch"
              id="groupEligible"
              label="Available for group policies"
              checked={form.groupEligible}
              onChange={(e) => setForm({ ...form, groupEligible: e.target.checked })}
            />

            <Row className="g-3">
              <Col sm={6}>
                <Form.Group>
                  <Form.Label className="text-sm fw-medium">Category *</Form.Label>
                  <Form.Select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col sm={6}>
                <Form.Group>
                  <Form.Label className="text-sm fw-medium">Tenure (months) *</Form.Label>
                  <Form.Control
                    type="number"
                    min={1}
                    required
                    value={form.tenureMonths}
                    onChange={(e) => setForm({ ...form, tenureMonths: e.target.value })}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row className="g-3">
              <Col sm={6}>
                <Form.Group>
                  <Form.Label className="text-sm fw-medium">Base Premium (INR) *</Form.Label>
                  <Form.Control
                    type="number"
                    min={1}
                    step="0.01"
                    required
                    value={form.basePremium}
                    onChange={(e) => setForm({ ...form, basePremium: e.target.value })}
                  />
                </Form.Group>
              </Col>
              <Col sm={6}>
                <Form.Group>
                  <Form.Label className="text-sm fw-medium">Coverage Amount (INR) *</Form.Label>
                  <Form.Control
                    type="number"
                    min={1}
                    step="0.01"
                    required
                    value={form.coverageAmount}
                    onChange={(e) => setForm({ ...form, coverageAmount: e.target.value })}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group>
              <Form.Label className="text-sm fw-medium">Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Key benefits and coverage details..."
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" disabled={saving} className="bg-indigo-600 border-indigo-600">
              {saving ? 'Saving...' : editingId ? 'Update Plan' : 'Create Plan'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
}
