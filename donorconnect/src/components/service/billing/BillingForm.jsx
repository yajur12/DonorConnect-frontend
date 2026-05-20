import { useState } from 'react';

const CHARGE_TYPES = [
  { value: 'PROCESSING', label: 'Processing',  hint: 'Fee for preparing the blood component' },
  { value: 'SERVICE',    label: 'Service',     hint: 'Facility / service charges' },
  { value: 'CROSSMATCH', label: 'Crossmatch',  hint: 'Pre-issue compatibility testing' },
];

const INITIAL = {
  issueId: '',
  chargeAmount: '',
  chargeType: 'PROCESSING',
  billingDate: new Date().toISOString().slice(0, 10),
};

/**
 * Form for creating a billing record.
 * On submit, hands the typed payload back to the parent (which performs the API call).
 */
export default function BillingForm({ onSubmit, submitting }) {
  const [form, setForm] = useState(INITIAL);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      issueId: Number(form.issueId),
      chargeAmount: Number(form.chargeAmount),
      chargeType: form.chargeType,
      billingDate: form.billingDate,
    });
  };

  const selectedHint = CHARGE_TYPES.find((c) => c.value === form.chargeType)?.hint;
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div style={{ maxWidth: 620, margin: '0 auto' }}>
      <div className="glass-card p-4">
        <form onSubmit={handleSubmit}>

          {/* Issue ID */}
          <div style={{ marginBottom: 18 }}>
            <label className="form-label">Issue ID *</label>
            <input
              type="number"
              min={1}
              required
              className="form-control"
              placeholder="ID of the blood-issue record this charge belongs to"
              value={form.issueId}
              onChange={update('issueId')}
            />
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
              Each issue can have only one billing reference.
            </div>
          </div>

          {/* Charge type + amount */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 6 }}>
            <div>
              <label className="form-label">Charge Type *</label>
              <select
                required
                className="form-select"
                value={form.chargeType}
                onChange={update('chargeType')}
              >
                {CHARGE_TYPES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label">Charge Amount (₹) *</label>
              <input
                type="number"
                min={0.01}
                step="0.01"
                required
                className="form-control"
                placeholder="e.g. 1500.00"
                value={form.chargeAmount}
                onChange={update('chargeAmount')}
              />
            </div>
          </div>
          {selectedHint && (
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 18 }}>
              {selectedHint}
            </div>
          )}

          {/* Billing date */}
          <div style={{ marginBottom: 22 }}>
            <label className="form-label">Billing Date *</label>
            <input
              type="date"
              required
              max={today}
              className="form-control"
              value={form.billingDate}
              onChange={update('billingDate')}
            />
          </div>

          {/* Info banner */}
          <div style={{
            background: 'rgba(74,158,255,0.08)',
            border: '1px solid rgba(74,158,255,0.25)',
            borderRadius: 10, padding: '12px 14px',
            fontSize: '0.84rem', color: 'var(--text-primary)', marginBottom: 20,
          }}>
            ℹ️ The record is created with status <strong>PENDING</strong>.
            Use the export page to ship pending records to the hospital billing system.
          </div>

          <button
            type="submit"
            className="btn-crimson"
            style={{ width: '100%', justifyContent: 'center' }}
            disabled={submitting || !form.issueId || !form.chargeAmount}
          >
            {submitting ? 'Saving…' : '💾 Create Billing Record'}
          </button>
        </form>
      </div>
    </div>
  );
}
