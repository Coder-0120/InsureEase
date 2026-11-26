import { Link } from 'react-router-dom';
import { Container, Row, Col, Card, Badge, Button } from 'react-bootstrap';
import { UserCheck, Mail, Phone, MapPin, Calendar, Shield, FileSpreadsheet, Users, Building2, ClipboardList, CreditCard, RefreshCw, FileWarning } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user, isAdmin, hasRole } = useAuth();

  return (
    <Container className="py-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Welcome, {user?.firstName || user?.username}
          </h1>
          <p className="text-slate-600 mt-1 mb-0">
            Manage your InsureEase account, explore plans, and review your profile details.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button as={Link} to="/plans" variant="primary" className="rounded-xl bg-indigo-600 border-indigo-600">
            Browse Policy Plans
          </Button>
          {isAdmin && (
            <Button as={Link} to="/admin/plans" variant="outline-primary" className="rounded-xl">
              Admin Console
            </Button>
          )}
        </div>
      </div>

      <Row className="g-4">
        <Col lg={5}>
          <Card className="border-0 shadow-sm rounded-2xl h-100">
            <Card.Body className="p-6">
              <div className="flex items-center gap-4 mb-5">
                <div className="w-14 h-14 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center text-xl font-bold">
                  {(user?.firstName?.[0] || user?.username?.[0] || 'U').toUpperCase()}
                </div>
                <div>
                  <h5 className="font-bold text-slate-900 mb-0.5">
                    {user?.firstName} {user?.lastName}
                  </h5>
                  <span className="text-sm text-slate-500">@{user?.username}</span>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-3 text-slate-700">
                  <Mail className="w-4 h-4 text-indigo-500 shrink-0" />
                  <span>{user?.email}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-700">
                  <Phone className="w-4 h-4 text-indigo-500 shrink-0" />
                  <span>{user?.phone || 'Not provided'}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-700">
                  <MapPin className="w-4 h-4 text-indigo-500 shrink-0" />
                  <span>{user?.address || 'Not provided'}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-700">
                  <Calendar className="w-4 h-4 text-indigo-500 shrink-0" />
                  <span>DOB: {user?.dateOfBirth || 'Not provided'}</span>
                </div>
                {user?.corporateClientName && <div className="flex items-center gap-3 text-slate-700">
                  <Building2 className="w-4 h-4 text-indigo-500 shrink-0" />
                  <span>{user.corporateClientName}{user.employeeNumber ? ` · ${user.employeeNumber}` : ''}</span>
                </div>}
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {(user?.roles || []).map((role) => (
                    <Badge key={role} bg="primary" className="rounded-pill px-2.5 py-1 text-xs">
                      {role.replace('ROLE_', '')}
                    </Badge>
                  ))}
                </div>
                <Badge bg={user?.status === 'ACTIVE' ? 'success' : 'secondary'} className="rounded-pill px-2.5 py-1">
                  {user?.status || 'ACTIVE'}
                </Badge>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={7}>
          <Row className="g-4">
            <Col sm={6}>
              <Card className="border-0 shadow-sm rounded-2xl card-hover h-100">
                <Card.Body className="p-5 flex flex-col justify-between">
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3">
                      <Shield className="w-5 h-5" />
                    </div>
                    <h6 className="font-bold text-slate-900">Policy Plans Catalog</h6>
                    <p className="text-sm text-slate-600">
                      Compare Life, Health, Vehicle, Home, Travel, and Business plans.
                    </p>
                  </div>
                  <Link to="/plans" className="text-indigo-600 font-semibold text-sm no-underline hover:underline">
                    Explore Plans &rarr;
                  </Link>
                </Card.Body>
              </Card>
            </Col>
            {hasRole('ROLE_CUSTOMER') && (
              <Col sm={6}>
                <Card className="border-0 shadow-sm rounded-2xl card-hover h-100">
                  <Card.Body className="p-5 flex flex-col justify-between">
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-3">
                        <Shield className="w-5 h-5" />
                      </div>
                      <h6 className="font-bold text-slate-900">My Policies</h6>
                      <p className="text-sm text-slate-600">Track pending enrollment reviews and active policies.</p>
                    </div>
                    <Link to="/my/policies" className="text-indigo-600 font-semibold text-sm no-underline hover:underline">
                      View My Policies &rarr;
                    </Link>
                  </Card.Body>
                </Card>
              </Col>
            )}
            <Col sm={6}>
              <Card className="border-0 shadow-sm rounded-2xl card-hover h-100">
                <Card.Body className="p-5 flex flex-col justify-between">
                  <div><div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3">
                    <Shield className="w-5 h-5" /></div>
                    <h6 className="font-bold text-slate-900">Group Policies</h6>
                    <p className="text-sm text-slate-600">Review active corporate policy contracts and enrollment totals.</p>
                  </div>
                  <Link to="/admin/group-policies" className="text-indigo-600 font-semibold text-sm no-underline hover:underline">
                    View Group Policies &rarr;
                  </Link>
                </Card.Body>
              </Card>
            </Col>

            <Col sm={6}>
              <Card className="border-0 shadow-sm rounded-2xl card-hover h-100">
                <Card.Body className="p-5 flex flex-col justify-between">
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-3">
                      <UserCheck className="w-5 h-5" />
                    </div>
                    <h6 className="font-bold text-slate-900">JWT Session Active</h6>
                    <p className="text-sm text-slate-600">
                      Your session is secured with automatic refresh-token rotation.
                    </p>
                  </div>
                  <span className="text-xs text-emerald-600 font-semibold">Authenticated</span>
                </Card.Body>
              </Card>
            </Col>

            {isAdmin && (
              <>
                <Col sm={6}>
                  <Card className="border-0 shadow-sm rounded-2xl card-hover h-100">
                    <Card.Body className="p-5 flex flex-col justify-between">
                      <div>
                        <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center mb-3">
                          <FileSpreadsheet className="w-5 h-5" />
                        </div>
                        <h6 className="font-bold text-slate-900">Manage Policy Plans</h6>
                        <p className="text-sm text-slate-600">
                          Create, update, or deactivate insurance plans for customers.
                        </p>
                      </div>
                      <Link to="/admin/plans" className="text-indigo-600 font-semibold text-sm no-underline hover:underline">
                        Open Plan Manager &rarr;
                      </Link>
                    </Card.Body>
                  </Card>
                </Col>

                <Col sm={6}>
                  <Card className="border-0 shadow-sm rounded-2xl card-hover h-100">
                    <Card.Body className="p-5 flex flex-col justify-between">
                      <div>
                        <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center mb-3">
                          <Users className="w-5 h-5" />
                        </div>
                        <h6 className="font-bold text-slate-900">Users Directory</h6>
                        <p className="text-sm text-slate-600">
                          Inspect registered customers, agents, and role assignments.
                        </p>
                      </div>
                      <Link to="/admin/users" className="text-indigo-600 font-semibold text-sm no-underline hover:underline">
                        View All Users &rarr;
                      </Link>
                    </Card.Body>
                  </Card>
                </Col>
                <Col sm={6}>
                  <Card className="border-0 shadow-sm rounded-2xl card-hover h-100">
                    <Card.Body className="p-5 flex flex-col justify-between">
                      <div><div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center mb-3">
                        <Building2 className="w-5 h-5" /></div>
                        <h6 className="font-bold text-slate-900">Corporate Clients</h6>
                        <p className="text-sm text-slate-600">Manage company accounts and assigned corporate users.</p>
                      </div>
                      <Link to="/admin/corporate-clients" className="text-indigo-600 font-semibold text-sm no-underline hover:underline">
                        Manage Companies &rarr;
                      </Link>
                    </Card.Body>
                  </Card>
                </Col>
                <Col sm={6}>
                  <Card className="border-0 shadow-sm rounded-2xl card-hover h-100">
                    <Card.Body className="p-5 flex flex-col justify-between">
                      <div><div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center mb-3">
                        <FileSpreadsheet className="w-5 h-5" /></div>
                        <h6 className="font-bold text-slate-900">Operations Reports</h6>
                        <p className="text-sm text-slate-600">Review live corporate activity and balances.</p>
                      </div>
                      <Link to="/admin/reports" className="text-indigo-600 font-semibold text-sm no-underline hover:underline">
                        Open Reports &rarr;
                      </Link>
                    </Card.Body>
                  </Card>
                </Col>
              </>
            )}
            {hasRole('ROLE_CORPORATE_CLIENT') && (
              <>
                <Col sm={6}><Card className="border-0 shadow-sm rounded-2xl card-hover h-100"><Card.Body className="p-5">
                  <Building2 className="w-6 h-6 text-indigo-600 mb-2" /><h6 className="font-bold">Company Employees</h6>
                  <Link to="/corporate/employees">Manage employee accounts &rarr;</Link>
                </Card.Body></Card></Col>
                <Col sm={6}><Card className="border-0 shadow-sm rounded-2xl card-hover h-100"><Card.Body className="p-5">
                  <ClipboardList className="w-6 h-6 text-indigo-600 mb-2" /><h6 className="font-bold">Group Coverage</h6>
                  <Link to="/corporate/underwriting">Apply or review policies &rarr;</Link>
                </Card.Body></Card></Col>
                <Col sm={6}><Card className="border-0 shadow-sm rounded-2xl card-hover h-100"><Card.Body className="p-5">
                  <Shield className="w-6 h-6 text-indigo-600 mb-2" /><h6 className="font-bold">Group Policies</h6>
                  <Link to="/corporate/policies">Enroll eligible employees &rarr;</Link>
                </Card.Body></Card></Col>
                <Col sm={6}><Card className="border-0 shadow-sm rounded-2xl card-hover h-100"><Card.Body className="p-5">
                  <CreditCard className="w-6 h-6 text-indigo-600 mb-2" /><h6 className="font-bold">Invoices & Payments</h6>
                  <Link to="/corporate/billing">View company billing &rarr;</Link>
                </Card.Body></Card></Col>
              </>
            )}
            {hasRole('ROLE_EMPLOYEE') && (
              <>
                <Col sm={6}><Card className="border-0 shadow-sm rounded-2xl card-hover h-100"><Card.Body className="p-5">
                  <Shield className="w-6 h-6 text-indigo-600 mb-2" /><h6 className="font-bold">My Coverage</h6>
                  <Link to="/my/coverage">View policy details &rarr;</Link>
                </Card.Body></Card></Col>
                <Col sm={6}><Card className="border-0 shadow-sm rounded-2xl card-hover h-100"><Card.Body className="p-5">
                  <FileWarning className="w-6 h-6 text-indigo-600 mb-2" /><h6 className="font-bold">My Claims</h6>
                  <Link to="/my/claims">Submit or track a claim &rarr;</Link>
                </Card.Body></Card></Col>
              </>
            )}
            {hasRole('ROLE_INSURANCE_MANAGER') && (
              <>
                <Col sm={6}><Card className="border-0 shadow-sm rounded-2xl card-hover h-100"><Card.Body className="p-5">
                  <Shield className="w-6 h-6 text-indigo-600 mb-2" /><h6 className="font-bold">Policy Enrollments</h6>
                  <Link to="/workflows/policies">Review customer enrollments &rarr;</Link>
                </Card.Body></Card></Col>
                <Col sm={6}><Card className="border-0 shadow-sm rounded-2xl card-hover h-100"><Card.Body className="p-5">
                  <ClipboardList className="w-6 h-6 text-indigo-600 mb-2" /><h6 className="font-bold">Underwriting Queue</h6>
                  <Link to="/workflows/underwriting">Review applications &rarr;</Link>
                </Card.Body></Card></Col>
                <Col sm={6}><Card className="border-0 shadow-sm rounded-2xl card-hover h-100"><Card.Body className="p-5">
                  <RefreshCw className="w-6 h-6 text-indigo-600 mb-2" /><h6 className="font-bold">Renewals</h6>
                  <Link to="/workflows/renewals">Review renewals &rarr;</Link>
                </Card.Body></Card></Col>
              </>
            )}
            {hasRole('ROLE_CLAIMS_OFFICER') && <Col sm={6}><Card className="border-0 shadow-sm rounded-2xl card-hover h-100"><Card.Body className="p-5">
              <FileWarning className="w-6 h-6 text-indigo-600 mb-2" /><h6 className="font-bold">Claims Queue</h6>
              <Link to="/workflows/claims">Review documents and claims &rarr;</Link>
            </Card.Body></Card></Col>}
            {hasRole('ROLE_FINANCE_OFFICER') && <Col sm={6}><Card className="border-0 shadow-sm rounded-2xl card-hover h-100"><Card.Body className="p-5">
              <CreditCard className="w-6 h-6 text-indigo-600 mb-2" /><h6 className="font-bold">Finance Operations</h6>
              <Link to="/finance">Generate invoices and record payments &rarr;</Link>
            </Card.Body></Card></Col>}
          </Row>
        </Col>
      </Row>
    </Container>
  );
}
