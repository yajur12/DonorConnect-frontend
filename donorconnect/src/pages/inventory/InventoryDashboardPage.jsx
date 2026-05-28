import { useState, useEffect, useCallback } from 'react'
import api from '../../api/axiosInstance'
import InventoryDashboard from '../../components/service/inventory/InventoryDashboard'
import ComponentDetailDrawer from '../../components/service/inventory/ComponentDetailDrawer'

/**
 * Inventory dashboard page.
 *
 * Filtering, counting and sorting are done by the backend. This page
 * fetches two purpose-built endpoints and renders the result verbatim:
 *
 *   GET /api/inventory/dashboard/summary    → KPI tile numbers
 *   GET /api/inventory/dashboard/attention  → pre-sorted attention feed
 *
 * No .filter(), .reduce(), or .forEach() over raw inventory data lives
 * on the client — the database does what the database is built for.
 */
export default function InventoryDashboardPage() {
  const [summary, setSummary]                   = useState(null)
  const [attentionItems, setAttentionItems]     = useState([])
  const [loading, setLoading]                   = useState(true)
  const [lastRefreshed, setLastRefreshed]       = useState(null)
  const [drawerComponentId, setDrawerComponentId] = useState(null)

  const load = useCallback(() => {
    setLoading(true)
    Promise.allSettled([
      api.get('/api/inventory/dashboard/summary'),
      api.get('/api/inventory/dashboard/attention'),
    ])
      .then(([sumRes, attRes]) => {
        const unwrap = (res, fallback) => {
          if (res.status !== 'fulfilled') return fallback
          return res.value?.data?.data ?? res.value?.data ?? fallback
        }
        setSummary(unwrap(sumRes, null))
        setAttentionItems(unwrap(attRes, []))
        setLastRefreshed(new Date())
      })
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  return (
    <>
      <InventoryDashboard
        loading={loading}
        totalUnits={summary?.totalAvailableUnits ?? 0}
        bloodGroupsInStock={summary?.bloodGroupsInStock ?? 0}
        totalBloodGroups={summary?.totalBloodGroups ?? 8}
        lowStockCount={summary?.lowStockCount ?? 0}
        expiryAlertCount={summary?.expiryAlertCount ?? 0}
        todaysTxnCount={summary?.todaysTransactionCount ?? 0}
        attentionItems={attentionItems}
        lastRefreshed={lastRefreshed}
        onRefresh={load}
        onViewItem={(componentId) => setDrawerComponentId(componentId)}
      />
      <ComponentDetailDrawer
        componentId={drawerComponentId}
        show={drawerComponentId !== null}
        onClose={() => setDrawerComponentId(null)}
      />
    </>
  )
}
