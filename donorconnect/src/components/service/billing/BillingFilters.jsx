// Status filter for the billing list page.
// Kept as its own component so the page stays focused on data + layout.

const ALL_STATUSES = ['PENDING', 'EXPORTED', 'CANCELLED'];

export default function BillingFilters({ status, onStatusChange, totalShown }) {
  return (
    <div className="filter-row mb-3 d-flex flex-wrap align-items-center gap-3">
      <div>
        <label className="form-label mb-1" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          Status
        </label>
        <select
          className="form-select form-select-sm"
          style={{ width: 200 }}
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
        >
          <option value="">All Statuses</option>
          {ALL_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {status && (
        <button
          type="button"
          className="btn-glass btn-sm"
          style={{ alignSelf: 'flex-end' }}
          onClick={() => onStatusChange('')}
        >
          Clear filter
        </button>
      )}

      {totalShown !== undefined && (
        <div style={{ marginLeft: 'auto', alignSelf: 'flex-end', fontSize: 13, color: 'var(--text-muted)' }}>
          Showing <strong style={{ color: 'var(--text-primary)' }}>{totalShown}</strong> record{totalShown === 1 ? '' : 's'} on this page
        </div>
      )}
    </div>
  );
}
