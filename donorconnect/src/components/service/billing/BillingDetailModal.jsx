import { Modal } from 'react-bootstrap';
import BillingStatusBadge from './BillingStatusBadge';

// Allowed transitions per the backend service rules.
const NEXT = {
  PENDING:   ['EXPORTED', 'CANCELLED'],
  EXPORTED:  [],
  CANCELLED: [],
};

const formatTs = (s) => s ? new Date(s).toLocaleString() : '—';
const formatDate = (s) => s ? new Date(s).toLocaleDateString() : '—';
const formatMoney = (v) => v == null ? '—' : `₹${Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function Row({ label, children }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border-light)' }}>
      <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 500, minWidth: 130 }}>{label}</span>
      <span style={{ fontSize: 14, color: 'var(--text-primary)', textAlign: 'right' }}>{children}</span>
    </div>
  );
}

export default function BillingDetailModal({ show, onHide, record, onStatusChange, busy }) {
  if (!record) return null;

  const transitions = NEXT[record.status] ?? [];

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title style={{ fontSize: '1.1rem' }}>
          Billing #{record.billingId}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <Row label="Billing ID"><strong>#{record.billingId}</strong></Row>
        <Row label="Issue ID">#{record.issueId}</Row>
        <Row label="Charge Type"><span className="status-badge primary">{record.chargeType}</span></Row>
        <Row label="Amount"><strong>{formatMoney(record.chargeAmount)}</strong></Row>
        <Row label="Billing Date">{formatDate(record.billingDate)}</Row>
        <Row label="Status"><BillingStatusBadge status={record.status} /></Row>
        <Row label="Created">{formatTs(record.createdAt)}</Row>
        <Row label="Last Updated">{formatTs(record.updatedAt)}</Row>

        {transitions.length === 0 && (
          <div style={{
            marginTop: 16,
            padding: '10px 12px',
            borderRadius: 8,
            background: 'rgba(149,165,166,0.1)',
            fontSize: 13,
            color: 'var(--text-muted)',
          }}>
            This record is in a terminal state and cannot be modified.
          </div>
        )}
      </Modal.Body>

      <Modal.Footer>
        <button type="button" className="btn-glass btn-sm" onClick={onHide} disabled={busy}>
          Close
        </button>

        {transitions.includes('EXPORTED') && (
          <button
            type="button"
            className="btn-glass btn-sm"
            disabled={busy}
            onClick={() => onStatusChange(record.billingId, 'EXPORTED')}
          >
            ✓ Mark Exported
          </button>
        )}

        {transitions.includes('CANCELLED') && (
          <button
            type="button"
            className="btn-crimson btn-sm"
            disabled={busy}
            onClick={() => {
              if (window.confirm(`Cancel billing #${record.billingId}? This cannot be undone.`)) {
                onStatusChange(record.billingId, 'CANCELLED');
              }
            }}
          >
            ✕ Cancel Record
          </button>
        )}
      </Modal.Footer>
    </Modal>
  );
}
