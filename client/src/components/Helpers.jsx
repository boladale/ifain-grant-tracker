export const STATUS_OPTIONS = [
  'Identified', 'In Development', 'Submitted',
  'Under Review', 'Awarded', 'Rejected', 'Withdrawn'
];

export const CURRENCY_OPTIONS = ['USD', 'GBP', 'EUR', 'NGN'];

export function StatusBadge({ status }) {
  const cls = status?.toLowerCase().replace(/\s+/g, '-') || 'identified';
  return <span className={`badge badge-${cls}`}>{status || 'Identified'}</span>;
}

export function RoleBadge({ role }) {
  return <span className={`badge badge-${role}`}>{role?.replace('_', ' ')}</span>;
}

export function daysUntil(dateStr) {
  if (!dateStr) return null;
  const diff = Math.ceil((new Date(dateStr) - new Date()) / 86400000);
  return diff;
}

export function DaysLeft({ deadline }) {
  const d = daysUntil(deadline);
  if (d === null) return null;
  if (d < 0) return <span className="days-left urgent">Overdue</span>;
  if (d === 0) return <span className="days-left urgent">Due today</span>;
  if (d <= 7) return <span className="days-left urgent">{d}d left</span>;
  if (d <= 21) return <span className="days-left soon">{d}d left</span>;
  return <span className="days-left ok">{d}d left</span>;
}

export function fmtDate(str) {
  if (!str) return '—';
  const d = new Date(str);
  return isNaN(d) ? str : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function fmtAmount(amount, currency) {
  if (!amount) return '—';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency || 'USD', maximumFractionDigits: 0 }).format(amount);
}
