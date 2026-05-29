/**
 * Pagination — used across the dashboard for list views.
 *
 * Required props: page, totalPages, totalElements, pageSize, onPageChange.
 * Optional:
 *   onPageSizeChange  — pass to enable the "rows per page" dropdown
 *   pageSizeOptions   — sizes for that dropdown (default [10, 25, 50, 100])
 *   compact           — tighter padding, for use inside modals / sidebars
 *
 * Existing callers from before the redesign still work without changes.
 */
import { useMemo } from 'react'

const DOTS = '…'

// Builds the list of page numbers to render. For small page counts we just
// list them all. For larger ones we collapse the middle with '…' so the bar
// stays a fixed width: 1 … 5 6 7 … 42 instead of 42 buttons in a row.
function buildPageList(current, total) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }
  const left = Math.max(2, current - 1)
  const right = Math.min(total - 1, current + 1)
  const list = [1]
  if (left > 2) list.push(DOTS)
  for (let p = left; p <= right; p++) list.push(p)
  if (right < total - 1) list.push(DOTS)
  list.push(total)
  return list
}

export default function Pagination({
  page,
  totalPages,
  totalElements,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50, 100],
  compact = false,
}) {
  // With a single page of results there's nothing to navigate, so hide
  // the whole bar — unless the caller wants a page-size dropdown, in which
  // case keep showing it so they can switch sizes.
  const hideAll = (!totalPages || totalPages <= 1) && !onPageSizeChange
  const safeTotalElements = totalElements ?? 0
  const safePageSize = pageSize || 10

  const from = safeTotalElements === 0 ? 0 : page * safePageSize + 1
  const to = Math.min((page + 1) * safePageSize, safeTotalElements)

  const pages = useMemo(
    () => buildPageList(page + 1, Math.max(1, totalPages || 1)),
    [page, totalPages],
  )

  if (hideAll) return null

  const go = (p) => {
    if (p < 0 || p > totalPages - 1 || p === page) return
    onPageChange(p)
  }

  const atFirst = page <= 0
  const atLast = page >= (totalPages || 1) - 1

  return (
    <>
      <style>{`
        .dc-pg {
          display: flex; align-items: center; justify-content: space-between;
          flex-wrap: wrap; gap: 12px;
          margin-top: 16px;
          padding: ${compact ? '8px 4px' : '12px 14px'};
          background: var(--glass-bg, rgba(255,255,255,0.72));
          border: 1px solid var(--glass-border, rgba(255,255,255,0.6));
          border-radius: var(--radius-sm, 10px);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          box-shadow: 0 2px 10px rgba(139, 0, 0, 0.04);
        }
        .dc-pg-info {
          font-size: 0.8rem;
          color: var(--text-muted, #9999AA);
          display: flex; align-items: center; gap: 10px;
          flex-wrap: wrap;
        }
        .dc-pg-info strong {
          color: var(--text-primary, #1A1A2E);
          font-weight: 700;
        }
        .dc-pg-right {
          display: flex; align-items: center; gap: 10px;
          flex-wrap: wrap;
        }
        .dc-pg-size {
          display: inline-flex; align-items: center; gap: 6px;
          font-size: 0.78rem; color: var(--text-muted, #9999AA);
        }
        .dc-pg-size select {
          padding: 5px 26px 5px 10px;
          border: 1px solid var(--border-light, rgba(193,18,31,0.1));
          border-radius: 8px;
          background: var(--white, #fff);
          color: var(--text-primary, #1A1A2E);
          font-size: 0.78rem;
          font-weight: 600;
          cursor: pointer;
          outline: none;
          transition: all 0.15s;
          appearance: none;
          background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3e%3cpath fill='%239999AA' d='M5 6 0 0h10z'/%3e%3c/svg%3e");
          background-repeat: no-repeat;
          background-position: right 8px center;
        }
        .dc-pg-size select:hover { border-color: var(--crimson, #C1121F); }
        .dc-pg-size select:focus {
          border-color: var(--crimson, #C1121F);
          box-shadow: 0 0 0 3px var(--crimson-glow, rgba(193,18,31,0.15));
        }
        .dc-pg-list {
          display: inline-flex; gap: 4px; align-items: center;
        }
        .dc-pg-btn {
          min-width: 34px; height: 34px;
          display: inline-flex; align-items: center; justify-content: center;
          padding: 0 8px;
          border-radius: 8px;
          border: 1px solid var(--border-light, rgba(193,18,31,0.1));
          background: transparent;
          color: var(--text-secondary, #5C5C7B);
          font-family: inherit;
          font-size: 0.82rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.15s ease;
          user-select: none;
        }
        .dc-pg-btn:hover:not(:disabled):not(.active) {
          background: var(--crimson-pale, #FFE8EA);
          color: var(--crimson, #C1121F);
          border-color: var(--crimson, #C1121F);
        }
        .dc-pg-btn:focus-visible {
          outline: none;
          box-shadow: 0 0 0 3px var(--crimson-glow, rgba(193,18,31,0.15));
        }
        .dc-pg-btn.active {
          background: var(--crimson, #C1121F);
          border-color: var(--crimson, #C1121F);
          color: #fff;
          font-weight: 700;
          cursor: default;
          box-shadow: 0 2px 8px rgba(193, 18, 31, 0.25);
        }
        .dc-pg-btn:disabled {
          opacity: 0.35;
          cursor: not-allowed;
        }
        .dc-pg-dots {
          min-width: 24px;
          color: var(--text-muted, #9999AA);
          text-align: center;
          font-weight: 600;
          user-select: none;
        }
        @media (max-width: 540px) {
          .dc-pg { flex-direction: column; align-items: stretch; }
          .dc-pg-info, .dc-pg-right { justify-content: center; }
        }
      `}</style>

      <div className="dc-pg" role="navigation" aria-label="Pagination">
        {/* Record count */}
        <span className="dc-pg-info">
          {safeTotalElements === 0 ? (
            <>No records</>
          ) : (
            <>
              Showing <strong>{from}–{to}</strong> of <strong>{safeTotalElements}</strong>
              {safeTotalElements === 1 ? ' record' : ' records'}
            </>
          )}
        </span>

        <div className="dc-pg-right">
          {/* Optional page-size selector */}
          {onPageSizeChange && (
            <label className="dc-pg-size">
              <span>Rows per page</span>
              <select
                value={safePageSize}
                onChange={(e) => onPageSizeChange(Number(e.target.value))}
                aria-label="Rows per page"
              >
                {pageSizeOptions.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </label>
          )}

          {/* Page navigation buttons */}
          {totalPages > 1 && (
            <div className="dc-pg-list">
              <button
                type="button"
                className="dc-pg-btn"
                disabled={atFirst}
                onClick={() => go(0)}
                aria-label="First page"
                title="First page"
              >«</button>
              <button
                type="button"
                className="dc-pg-btn"
                disabled={atFirst}
                onClick={() => go(page - 1)}
                aria-label="Previous page"
                title="Previous page"
              >‹</button>

              {pages.map((p, idx) =>
                p === DOTS ? (
                  <span key={`dots-${idx}`} className="dc-pg-dots">{DOTS}</span>
                ) : (
                  <button
                    key={p}
                    type="button"
                    className={'dc-pg-btn' + (p - 1 === page ? ' active' : '')}
                    onClick={() => go(p - 1)}
                    aria-label={`Page ${p}`}
                    aria-current={p - 1 === page ? 'page' : undefined}
                  >
                    {p}
                  </button>
                ),
              )}

              <button
                type="button"
                className="dc-pg-btn"
                disabled={atLast}
                onClick={() => go(page + 1)}
                aria-label="Next page"
                title="Next page"
              >›</button>
              <button
                type="button"
                className="dc-pg-btn"
                disabled={atLast}
                onClick={() => go(totalPages - 1)}
                aria-label="Last page"
                title="Last page"
              >»</button>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
