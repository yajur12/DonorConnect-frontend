import { useState } from 'react';
import billingApi from './billingApi';
import { showSuccess, showError } from '../../shared/ui/AlertBanner';

const STATUSES = ['PENDING', 'EXPORTED', 'CANCELLED'];

/**
 * Date-range based export panel.
 * - Download CSV / JSON: read-only, doesn't change records.
 * - Mark Exported: flips all PENDING records in range to EXPORTED
 *   and triggers `onChange` so the parent can refresh.
 */
export default function ExportControls({ onChange }) {
  const today = new Date().toISOString().slice(0, 10);
  const monthAgo = (() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().slice(0, 10);
  })();

  const [from, setFrom] = useState(monthAgo);
  const [to, setTo] = useState(today);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  const validate = () => {
    if (!from || !to) {
      showError('Both From and To dates are required');
      return false;
    }
    if (from > to) {
      showError('From date cannot be after To date');
      return false;
    }
    return true;
  };

  const downloadBlob = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleCsv = async () => {
    if (!validate()) return;
    setBusy(true);
    try {
      const res = await billingApi.exportCsv({ from, to, status: status || undefined });
      downloadBlob(res.data, `billing-export-${from}-to-${to}.csv`);
      showSuccess('CSV downloaded');
    } catch (err) {
      showError(err.response?.data?.message || 'CSV export failed');
    } finally {
      setBusy(false);
    }
  };

  const handleJson = async () => {
    if (!validate()) return;
    setBusy(true);
    try {
      const res = await billingApi.exportJson({ from, to, status: status || undefined });
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
      downloadBlob(blob, `billing-export-${from}-to-${to}.json`);
      showSuccess(`JSON downloaded (${res.data.length} record${res.data.length === 1 ? '' : 's'})`);
    } catch (err) {
      showError(err.response?.data?.message || 'JSON export failed');
    } finally {
      setBusy(false);
    }
  };

  const handleMarkExported = async () => {
    if (!validate()) return;
    if (!window.confirm(
      `Mark all PENDING records between ${from} and ${to} as EXPORTED?\n\nThis cannot be undone.`
    )) return;

    setBusy(true);
    try {
      const res = await billingApi.markExported({ from, to });
      showSuccess(`${res.data.length} record${res.data.length === 1 ? '' : 's'} marked as EXPORTED`);
      onChange?.();
    } catch (err) {
      showError(err.response?.data?.message || 'Mark exported failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="glass-card p-3 mb-4" style={{ borderRadius: 12 }}>
      <div className="d-flex align-items-center gap-2 mb-3" style={{ color: 'var(--text-primary)' }}>
        <span style={{ fontSize: 18 }}>📤</span>
        <strong>Export Billing Data</strong>
      </div>

      <div className="row g-2 align-items-end">
        <div className="col-12 col-md-3">
          <label className="form-label mb-1" style={{ fontSize: 12, color: 'var(--text-muted)' }}>From</label>
          <input
            type="date"
            className="form-control form-control-sm"
            value={from}
            max={to}
            onChange={(e) => setFrom(e.target.value)}
          />
        </div>
        <div className="col-12 col-md-3">
          <label className="form-label mb-1" style={{ fontSize: 12, color: 'var(--text-muted)' }}>To</label>
          <input
            type="date"
            className="form-control form-control-sm"
            value={to}
            min={from}
            max={today}
            onChange={(e) => setTo(e.target.value)}
          />
        </div>
        <div className="col-12 col-md-3">
          <label className="form-label mb-1" style={{ fontSize: 12, color: 'var(--text-muted)' }}>Status (optional)</label>
          <select
            className="form-select form-select-sm"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">Any</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div className="col-12 col-md-3 d-flex gap-2">
          <button type="button" className="btn-glass btn-sm flex-fill" disabled={busy} onClick={handleCsv}>
            ⬇ CSV
          </button>
          <button type="button" className="btn-glass btn-sm flex-fill" disabled={busy} onClick={handleJson}>
            ⬇ JSON
          </button>
        </div>
      </div>

      <div className="mt-3 pt-3" style={{ borderTop: '1px solid var(--border-light)' }}>
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            Ready to hand off the batch to the hospital billing system?
          </div>
          <button
            type="button"
            className="btn-crimson btn-sm"
            disabled={busy}
            onClick={handleMarkExported}
          >
            ✓ Mark Pending as Exported
          </button>
        </div>
      </div>
    </div>
  );
}
