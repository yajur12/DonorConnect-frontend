// Minimal pagination control matched to Spring Page response shape.
// Receives the raw page object (number, totalPages, first, last).

export default function BillingPagination({ page, onChange }) {
  if (!page || page.totalPages <= 1) return null;

  const current = page.number; // zero-based
  const total   = page.totalPages;

  const jump = (target) => {
    if (target < 0 || target >= total) return;
    onChange(target);
  };

  // Build a compact range: first, current ± 2, last
  const pages = new Set();
  pages.add(0);
  pages.add(total - 1);
  for (let i = current - 2; i <= current + 2; i++) {
    if (i >= 0 && i < total) pages.add(i);
  }
  const ordered = [...pages].sort((a, b) => a - b);

  // Insert ellipsis markers
  const items = [];
  for (let i = 0; i < ordered.length; i++) {
    items.push(ordered[i]);
    if (i < ordered.length - 1 && ordered[i + 1] - ordered[i] > 1) {
      items.push('…');
    }
  }

  return (
    <div className="d-flex justify-content-end align-items-center gap-2 mt-3">
      <button
        type="button"
        className="btn-glass btn-sm"
        disabled={page.first}
        onClick={() => jump(current - 1)}
      >
        ← Prev
      </button>

      <div className="d-flex gap-1">
        {items.map((it, idx) =>
          it === '…' ? (
            <span key={`ell-${idx}`} style={{ alignSelf: 'center', color: 'var(--text-muted)' }}>…</span>
          ) : (
            <button
              key={it}
              type="button"
              className={it === current ? 'btn-crimson btn-sm' : 'btn-glass btn-sm'}
              style={{ minWidth: 36 }}
              onClick={() => jump(it)}
            >
              {it + 1}
            </button>
          )
        )}
      </div>

      <button
        type="button"
        className="btn-glass btn-sm"
        disabled={page.last}
        onClick={() => jump(current + 1)}
      >
        Next →
      </button>
    </div>
  );
}
