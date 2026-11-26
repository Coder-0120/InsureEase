import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Navbar as BsNavbar, Nav, Container, NavDropdown, Button } from 'react-bootstrap';
import { ShieldCheck, User, LogOut, LayoutDashboard, Users, FileSpreadsheet, Building2, ClipboardList, CreditCard, RefreshCw, FileWarning, BriefcaseBusiness } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, hasRole, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <BsNavbar expand="lg" bg="white" className="border-b border-slate-200 shadow-sm sticky-top py-2.5">
      <Container>
        <BsNavbar.Brand as={Link} to="/" className="flex items-center gap-2 font-bold text-xl text-indigo-700">
          <ShieldCheck className="w-7 h-7 text-indigo-600" />
          <span>InsureEase</span>
        </BsNavbar.Brand>

        <BsNavbar.Toggle aria-controls="main-navbar" />

        <BsNavbar.Collapse id="main-navbar">
          <Nav className="me-auto gap-1 ms-lg-4">
            <Nav.Link as={NavLink} to="/" end className="fw-medium px-3 rounded-lg">
              Home
            </Nav.Link>
            <Nav.Link as={NavLink} to="/plans" className="fw-medium px-3 rounded-lg">
              Policy Plans
            </Nav.Link>
            {isAuthenticated && (
              <Nav.Link as={NavLink} to="/dashboard" className="fw-medium px-3 rounded-lg">
                Dashboard
              </Nav.Link>
            )}
            {isAdmin && (
              <NavDropdown title="Admin" id="admin-nav-dropdown" className="fw-medium">
                <NavDropdown.Item as={Link} to="/workflows/policies" className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-indigo-600" />Review Policy Enrollments
                </NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/workflows/renewals" className="flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 text-indigo-600" />Review Renewal Requests
                </NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/admin/plans" className="flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-indigo-600" />
                  Manage Plans
                </NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/admin/users" className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-indigo-600" />
                  Manage Users
                </NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/admin/corporate-clients" className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-indigo-600" />Manage Corporate Clients
                </NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/admin/group-policies" className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-indigo-600" />Manage Group Policies
                </NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/admin/reports" className="flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-indigo-600" />Operations Reports
                </NavDropdown.Item>
              </NavDropdown>
            )}
            {hasRole('ROLE_CORPORATE_CLIENT') && (
              <NavDropdown title="Company" id="company-nav-dropdown" className="fw-medium">
                <NavDropdown.Item as={Link} to="/corporate/employees"><Users className="w-4 h-4 me-2" />Employees</NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/corporate/policies"><ShieldCheck className="w-4 h-4 me-2" />Group Policies</NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/corporate/underwriting"><ClipboardList className="w-4 h-4 me-2" />Underwriting</NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/corporate/renewals"><RefreshCw className="w-4 h-4 me-2" />Renewals</NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/corporate/billing"><CreditCard className="w-4 h-4 me-2" />Invoices & Payments</NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/corporate/claims"><FileWarning className="w-4 h-4 me-2" />Employee Claims</NavDropdown.Item>
              </NavDropdown>
            )}
            {hasRole('ROLE_EMPLOYEE') && (
              <NavDropdown title="Employee" id="employee-nav-dropdown" className="fw-medium">
                <NavDropdown.Item as={Link} to="/my/coverage"><ShieldCheck className="w-4 h-4 me-2" />My Coverage</NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/my/claims"><FileWarning className="w-4 h-4 me-2" />My Claims</NavDropdown.Item>
              </NavDropdown>
            )}
            {hasRole('ROLE_CUSTOMER') && (
              <>
                <Nav.Link as={NavLink} to="/my/policies" className="fw-medium px-3 rounded-lg">My Policies</Nav.Link>
                <Nav.Link as={NavLink} to="/my/claims" className="fw-medium px-3 rounded-lg">My Claims</Nav.Link>
                <Nav.Link as={NavLink} to="/workflows/renewals" className="fw-medium px-3 rounded-lg">Renewals</Nav.Link>
              </>
            )}
            {hasRole('ROLE_INSURANCE_MANAGER') && (
              <NavDropdown title="Policy Operations" id="manager-nav-dropdown" className="fw-medium">
                <NavDropdown.Item as={Link} to="/workflows/policies"><ShieldCheck className="w-4 h-4 me-2" />Policy Enrollments</NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/workflows/underwriting"><ClipboardList className="w-4 h-4 me-2" />Underwriting Queue</NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/workflows/renewals"><RefreshCw className="w-4 h-4 me-2" />Renewal Queue</NavDropdown.Item>
              </NavDropdown>
            )}
            {hasRole('ROLE_CLAIMS_OFFICER') && (
              <Nav.Link as={NavLink} to="/workflows/claims" className="fw-medium px-3 rounded-lg">
                <FileWarning className="w-4 h-4 inline me-1" />Claims
              </Nav.Link>
            )}
            {hasRole('ROLE_FINANCE_OFFICER') && (
              <Nav.Link as={NavLink} to="/finance" className="fw-medium px-3 rounded-lg">
                <CreditCard className="w-4 h-4 inline me-1" />Finance
              </Nav.Link>
            )}
          </Nav>

          <Nav className="items-lg-center gap-2 mt-3 mt-lg-0">
            {!isAuthenticated ? (
              <>
                <Button
                  as={Link}
                  to="/login"
                  variant="outline-primary"
                  size="sm"
                  className="px-3 py-1.5 rounded-lg fw-medium"
                >
                  Sign In
                </Button>
                <Button
                  as={Link}
                  to="/register"
                  variant="primary"
                  size="sm"
                  className="px-3 py-1.5 rounded-lg fw-medium bg-indigo-600 border-indigo-600"
                >
                  Get Started
                </Button>
              </>
            ) : (
              <NavDropdown
                align="end"
                title={
                  <span className="inline-flex items-center gap-2 text-slate-700 fw-medium">
                    <span className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 inline-flex items-center justify-center text-xs font-bold">
                      {(user?.firstName?.[0] || user?.username?.[0] || 'U').toUpperCase()}
                    </span>
                    <span>{user?.firstName || user?.username}</span>
                  </span>
                }
                id="user-menu"
              >
                <NavDropdown.Header className="text-xs text-slate-500">
                  {user?.email}
                </NavDropdown.Header>
                <NavDropdown.Item as={Link} to="/dashboard" className="flex items-center gap-2">
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/dashboard" className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  My Profile
                </NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item onClick={handleLogout} className="text-danger flex items-center gap-2">
                  <LogOut className="w-4 h-4" />
                  Logout
                </NavDropdown.Item>
              </NavDropdown>
            )}
          </Nav>
        </BsNavbar.Collapse>
      </Container>
    </BsNavbar>
  );
}
