import { useState, useEffect } from 'react'
import { Row, Col } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import PageHeader from '../../shared/ui/PageHeader'
import StatCard from '../../shared/ui/StatCard'
import LoadingSpinner from '../../shared/ui/LoadingSpinner'
import Pagination from '../../shared/ui/Pagination'

// 5 per page keeps the dashboard a glance rather than a scrollable wall.
// Anything past a handful of alerts is better viewed on Expiry Watch or
// Stock Overview where the full lists live.
const TRIAGE_PAGE_SIZE = 5

const rhSign = (rh) => (rh === 'POSITIVE' ? '+' : rh === 'NEGATIVE' ? '−' : '')

const formatTime = (date) => {
  if (!date) return '—'
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

export default function InventoryDashboard({
  loading,
  totalUnits,
  bloodGroupsInStock,
  totalBloodGroups,
  lowStockCount,
  expiryAlertCount,
  todaysTxnCount,
  attentionItems,
  lastRefreshed,
  onRefresh,
  onViewItem,
}) {
  // Current page in the triage feed. 0-indexed to match Pagination.
  const [triagePage, setTriagePage] = useState(0)

  const triageTotal      = attentionItems?.length || 0
  const triageTotalPages = Math.max(1, Math.ceil(triageTotal / TRIAGE_PAGE_SIZE))
  const pagedItems       = (attentionItems || []).slice(
    triagePage * TRIAGE_PAGE_SIZE,
    (triagePage + 1) * TRIAGE_PAGE_SIZE,
  )

  // If alerts get resolved between refreshes the feed can shrink. Clamp
  // the page index so we don't end up on a page that no longer exists.
  useEffect(() => {
    if (triagePage > 0 && triagePage >= triageTotalPages) {
      setTriagePage(triageTotalPages - 1)
    }
  }, [triagePage, triageTotalPages])

  return (
    <div className="animate-fadein">
      <PageHeader
        title="Inventory Dashboard"
        subtitle={
          lastRefreshed
            ? `Last refreshed ${formatTime(lastRefreshed)}`
            : 'Live snapshot of blood inventory health'
        }
      >
        <button
          className="btn-glass"
          onClick={onRefresh}
          disabled={loading}
          style={{ fontSize: '0.85rem' }}
        >
          {loading ? 'Refreshing…' : 'Refresh'}
        </button>
      </PageHeader>

      {/* Top-row KPIs. Values come from /dashboard/summary; don't compute here. */}
      <Row className="g-3 mb-4">
        <Col xs={6} md={3}>
          <StatCard title="Total Available Units" value={totalUnits} color="primary" />
        </Col>
        <Col xs={6} md={3}>
          <StatCard
            title="Blood Groups in Stock"
            value={`${bloodGroupsInStock} / ${totalBloodGroups}`}
            color="success"
          />
        </Col>
        <Col xs={6} md={3}>
          <StatCard title="Low Stock Alerts" value={lowStockCount} color="danger" />
        </Col>
        <Col xs={6} md={3}>
          <StatCard title="Expiry Alerts" value={expiryAlertCount} color="warning" />
        </Col>
      </Row>

      {/*
        Triage feed. /dashboard/attention returns items already sorted by
        severity, so we just slice the current page off the top. Rows with
        a componentId open the detail drawer; rows without (e.g. low-stock
        roll-ups) are non-clickable.
      */}
      <section className="mb-4">
        <div className="d-flex justify-content-between align-items-baseline mb-3">
          <h5 className="mb-0" style={{ fontSize: '1.05rem' }}>Needs attention now</h5>
          {triageTotal > 0 && (
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {triageTotal} alert{triageTotal === 1 ? '' : 's'} total
            </span>
          )}
        </div>

        {loading && triageTotal === 0 ? (
          <LoadingSpinner />
        ) : triageTotal === 0 ? (
          <div className="alert-glass success">
            ✓ All clear. No critical alerts at this time.
          </div>
        ) : (
          <>
            <div className="d-flex flex-column gap-2">
              {pagedItems.map((item, idx) => (
                <button
                  key={`${item.kind}-${item.id}-${idx}`}
                  onClick={() => item.componentId && onViewItem(item.componentId)}
                  className={`alert-glass ${item.severity} text-start w-100`}
                  style={{
                    cursor: item.componentId ? 'pointer' : 'default',
                    border: 'none',
                    // alert-glass handles the rest; we just tint the fill.
                    background: item.severity === 'error'
                      ? 'rgba(231,76,60,0.08)'
                      : item.severity === 'warning'
                      ? 'rgba(243,156,18,0.08)'
                      : 'rgba(46,204,113,0.08)',
                    padding: '0.75rem 1rem',
                  }}
                >
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <div style={{ fontSize: '0.9rem' }}>
                      <span style={{ marginRight: 6 }}>
                        {/* Fall back to a kind-based icon if the backend didn't send one */}
                        {item.icon ?? (item.kind === 'integrity' ? '⚠️'
                                     : item.kind === 'expiry'    ? '⏰'
                                     : item.kind === 'lowstock'  ? '📉' : '•')}
                      </span>
                      <strong>{item.title}</strong>
                      {item.detail && (
                        <span style={{ color: 'var(--text-muted)', marginLeft: 6 }}>
                          · {item.detail}
                        </span>
                      )}
                    </div>
                    {item.componentId && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                        View →
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>

            {/* Compact pagination so it doesn't dominate the dashboard. */}
            <Pagination
              page={triagePage}
              totalPages={triageTotalPages}
              totalElements={triageTotal}
              pageSize={TRIAGE_PAGE_SIZE}
              onPageChange={setTriagePage}
              compact
            />
          </>
        )}
      </section>

      {/* Shortcuts to the full lists. Highlight expiry when it's non-zero. */}
      <section>
        <h5 className="mb-3" style={{ fontSize: '1.05rem' }}>Explore</h5>
        <Row className="g-3">
          <Col xs={12} md={4}>
            <QuickLinkCard
              to="/dashboard/stock-overview"
              icon="📦"
              title="Stock Overview"
              detail={`${totalUnits} unit(s) across ${bloodGroupsInStock} group(s)`}
            />
          </Col>
          <Col xs={12} md={4}>
            <QuickLinkCard
              to="/dashboard/stock-transactions"
              icon="🔄"
              title="Transactions"
              detail={`${todaysTxnCount} recorded today`}
            />
          </Col>
          <Col xs={12} md={4}>
            <QuickLinkCard
              to="/dashboard/expiry-watch"
              icon="⏰"
              title="Expiry Watch"
              detail={`${expiryAlertCount} open alert(s)`}
              highlight={expiryAlertCount > 0}
            />
          </Col>
        </Row>
      </section>
    </div>
  )
}

function QuickLinkCard({ to, icon, title, detail, highlight }) {
  return (
    <Link
      to={to}
      className="alert-glass d-block text-decoration-none"
      style={{
        padding: '1rem 1.25rem',
        color: 'inherit',
        borderColor: highlight ? 'var(--warning)' : undefined,
      }}
    >
      <div style={{ fontSize: '1.5rem', marginBottom: 4 }}>{icon}</div>
      <div style={{ fontWeight: 600, marginBottom: 2 }}>{title}</div>
      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{detail}</div>
    </Link>
  )
}
