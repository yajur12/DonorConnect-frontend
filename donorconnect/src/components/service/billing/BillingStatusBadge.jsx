// Status badge specific to billing — knows the EXPORTED status which the
// shared StatusBadge map doesn't cover. Keeps the rest of the colour scheme
// consistent with the global STATUS_MAP.

const VARIANTS = {
  PENDING:   'warning',
  EXPORTED:  'primary',
  CANCELLED: 'secondary',
};

export default function BillingStatusBadge({ status }) {
  if (!status) return <span style={{ color: 'var(--text-muted)' }}>—</span>;
  const variant = VARIANTS[status] || 'secondary';
  return <span className={`status-badge ${variant}`}>{status}</span>;
}
