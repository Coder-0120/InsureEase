import { Card, Badge, Button } from 'react-bootstrap';
import { Shield, Clock, IndianRupee, ArrowRight } from 'lucide-react';

const CATEGORY_COLORS = {
  LIFE: 'primary',
  HEALTH: 'success',
  VEHICLE: 'warning',
  HOME: 'info',
  TRAVEL: 'secondary',
  BUSINESS: 'dark'
};

export default function PlanCard({ plan, onSelect }) {
  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val || 0);

  return (
    <Card className="h-100 border-0 shadow-sm rounded-2xl card-hover overflow-hidden">
      <Card.Body className="flex flex-col p-5">
        <div className="flex items-center justify-between mb-3">
          <Badge bg={CATEGORY_COLORS[plan.category] || 'primary'} className="px-2.5 py-1 rounded-pill text-xs">
            {plan.category}
          </Badge>
          <span className="inline-flex items-center gap-1 text-xs text-slate-500 font-medium">
            <Clock className="w-3.5 h-3.5" />
            {plan.tenureMonths} months
          </span>
        </div>

        <h5 className="font-bold text-slate-900 mb-2">{plan.name}</h5>
        <p className="text-sm text-slate-600 flex-grow line-clamp-3 mb-4">
          {plan.description || 'Comprehensive protection tailored for peace of mind and financial security.'}
        </p>

        <div className="bg-slate-50 rounded-xl p-3 mb-4 border border-slate-100">
          <div className="flex items-center justify-between text-sm mb-1.5">
            <span className="text-slate-500 inline-flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-indigo-500" />
              Coverage
            </span>
            <span className="font-bold text-slate-900">{formatCurrency(plan.coverageAmount)}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500 inline-flex items-center gap-1">
              <IndianRupee className="w-3.5 h-3.5 text-emerald-500" />
              Base Premium
            </span>
            <span className="font-bold text-indigo-600">{formatCurrency(plan.basePremium)} / yr</span>
          </div>
        </div>

        <Button
          variant="outline-primary"
          className="w-100 rounded-xl fw-medium flex items-center justify-center gap-2 py-2"
          onClick={() => onSelect?.(plan)}
        >
          <span>View Details</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      </Card.Body>
    </Card>
  );
}
