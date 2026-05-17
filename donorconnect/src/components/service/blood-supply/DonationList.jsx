import { useState, useEffect } from "react";
import { Modal } from "react-bootstrap";
import DataTable from "../../shared/ui/DataTable";
import StatusBadge from "../../shared/ui/StatusBadge";
import Pagination from "../../shared/ui/Pagination";

export default function DonationList({
  donations,
  loading,
  statusFilter,
  onStatusFilterChange,
  onViewComponents,
  onStatusUpdate,
  collectionStatuses,
}) {
  const filtered = statusFilter
    ? donations.filter((d) => d.collectionStatus === statusFilter)
    : donations;

  // ── Pagination (client-side, 10 per page) ──
  const PAGE_SIZE = 10;
  const [pageIdx, setPageIdx] = useState(0);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  useEffect(() => { setPageIdx(0); }, [statusFilter, donations.length]);
  const paged = filtered.slice(pageIdx * PAGE_SIZE, (pageIdx + 1) * PAGE_SIZE);

  const columns = [
    { key: "donationId", label: "ID" },
    { key: "donorId", label: "Donor ID" },
    { key: "bagId", label: "Bag ID" },
    { key: "volumeMl", label: "Volume (ml)", render: (v) => v ?? "—" },
    { key: "collectedBy", label: "Collected By", render: (v) => v || "—" },
    {
      key: "collectionStatus",
      label: "Status",
      render: (v) => <StatusBadge status={v} />,
    },
    {
      key: "collectionDate",
      label: "Collection Date",
      render: (v) => v || "—",
    },
  ];

  return (
    <div className="table-wrapper">
      <div className="d-flex gap-2 mb-3">
        <select
          className="form-select"
          style={{ width: 220 }}
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value)}
        >
          <option value="">All Statuses</option>
          {collectionStatuses.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>

      <DataTable
        columns={columns}
        data={paged}
        loading={loading}
        actions={(row) => (
          <div className="d-flex gap-2 align-items-center">
            <button
              className="btn-glass"
              onClick={() => onViewComponents(row.donationId)}
            >
              Components
            </button>
            <select
              className="form-select form-select-sm"
              style={{ width: 145 }}
              value={row.collectionStatus}
              onChange={(e) => onStatusUpdate(row.donationId, e.target.value)}
            >
              {collectionStatuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        )}
      />

      <Pagination
        page={pageIdx}
        totalPages={totalPages}
        totalElements={filtered.length}
        pageSize={PAGE_SIZE}
        onPageChange={setPageIdx}
      />
    </div>
  );
}
