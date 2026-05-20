import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

import PageHeader      from '../../components/shared/ui/PageHeader';
import DataTable       from '../../components/shared/ui/DataTable';
import { showSuccess, showError } from '../../components/shared/ui/AlertBanner';

import billingApi          from '../../components/service/billing/billingApi';
import BillingStatusBadge  from '../../components/service/billing/BillingStatusBadge';
import BillingStatsBar     from '../../components/service/billing/BillingStatsBar';
import BillingFilters      from '../../components/service/billing/BillingFilters';
import BillingPagination   from '../../components/service/billing/BillingPagination';
import ExportControls      from '../../components/service/billing/ExportControls';
import BillingDetailModal  from '../../components/service/billing/BillingDetailModal';

const PAGE_SIZE = 10;

const formatMoney = (v) =>
  v == null ? '—' : `₹${Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function BillingPage() {
  const navigate = useNavigate();

  const [page, setPage]           = useState(null);   // raw Spring Page object
  const [stats, setStats]         = useState(null);
  const [status, setStatus]       = useState('');
  const [pageIndex, setPageIndex] = useState(0);

  const [loading, setLoading]   = useState(true);
  const [selected, setSelected] = useState(null);
  const [modalBusy, setModalBusy] = useState(false);

  // ── Data fetching ─────────────────────────────────────────────────────────

  const loadList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await billingApi.list({
        page: pageIndex,
        size: PAGE_SIZE,
        status: status || undefined,
      });
      setPage(res.data);
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to load billing records');
      setPage(null);
    } finally {
      setLoading(false);
    }
  }, [pageIndex, status]);

  const loadStats = useCallback(async () => {
    try {
      const res = await billingApi.stats();
      setStats(res.data);
    } catch {
      // Stats failure shouldn't block the page — leave as null and the bar shows zeros.
      setStats(null);
    }
  }, []);

  useEffect(() => { loadList(); }, [loadList]);
  useEffect(() => { loadStats(); }, [loadStats]);

  // Reset to first page when filter changes
  useEffect(() => { setPageIndex(0); }, [status]);

  const refreshAll = () => {
    loadList();
    loadStats();
  };

  // ── Status update from detail modal ───────────────────────────────────────

  const handleStatusChange = async (billingId, newStatus) => {
    setModalBusy(true);
    try {
      const res = await billingApi.updateStatus(billingId, newStatus);
      showSuccess(`Status updated to ${newStatus}`);
      setSelected(res.data);   // refresh modal contents
      refreshAll();
    } catch (err) {
      showError(err.response?.data?.message || 'Status update failed');
    } finally {
      setModalBusy(false);
    }
  };

  // ── Table columns ─────────────────────────────────────────────────────────

  const rows = (page?.content || []).map((r) => ({ ...r, id: r.billingId }));

  const columns = [
    { key: 'billingId',    label: 'Billing ID', render: (v) => <strong>#{v}</strong> },
    { key: 'issueId',      label: 'Issue ID',   render: (v) => `#${v}` },
    { key: 'chargeType',   label: 'Charge Type', render: (v) => <span className="status-badge primary">{v}</span> },
    { key: 'chargeAmount', label: 'Amount',     render: (v) => formatMoney(v) },
    { key: 'billingDate',  label: 'Date',       render: (v) => v ? new Date(v).toLocaleDateString() : '—' },
    { key: 'status',       label: 'Status',     render: (v) => <BillingStatusBadge status={v} /> },
    { key: 'createdAt',    label: 'Created',    render: (v) => v ? new Date(v).toLocaleString() : '—' },
  ];

  const actions = (row) => (
    <button
      type="button"
      className="btn-glass btn-sm"
      onClick={() => setSelected(row)}
    >
      View
    </button>
  );

  return (
    <div className="animate-fadein">
      <PageHeader title="Billing Records" subtitle="Reference billing entries for issued blood components">
        <button
          type="button"
          className="btn-crimson btn-sm"
          onClick={() => navigate('/dashboard/billing/new')}
        >
          + New Billing Record
        </button>
      </PageHeader>

      <BillingStatsBar stats={stats} />

      <ExportControls onChange={refreshAll} />

      <BillingFilters
        status={status}
        onStatusChange={setStatus}
        totalShown={rows.length}
      />

      <DataTable
        columns={columns}
        data={rows}
        loading={loading}
        actions={actions}
      />

      <BillingPagination page={page} onChange={setPageIndex} />

      <BillingDetailModal
        show={!!selected}
        onHide={() => setSelected(null)}
        record={selected}
        onStatusChange={handleStatusChange}
        busy={modalBusy}
      />
    </div>
  );
}
