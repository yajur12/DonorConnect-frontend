import { Row, Col } from 'react-bootstrap';
import StatCard from '../../shared/ui/StatCard';

/**
 * Renders the four-stat bar at the top of the billing page.
 * `stats` is the raw object from GET /api/billing/stats:
 *   { PENDING: n, EXPORTED: n, CANCELLED: n, TOTAL: n }
 */
export default function BillingStatsBar({ stats }) {
  const pick = (key) => stats?.[key] ?? 0;

  return (
    <Row className="g-3 mb-4">
      <Col xs={6} md={3}>
        <StatCard title="Total Records" value={pick('TOTAL')}     color="primary" />
      </Col>
      <Col xs={6} md={3}>
        <StatCard title="Pending"       value={pick('PENDING')}   color="warning" />
      </Col>
      <Col xs={6} md={3}>
        <StatCard title="Exported"      value={pick('EXPORTED')}  color="info" />
      </Col>
      <Col xs={6} md={3}>
        <StatCard title="Cancelled"     value={pick('CANCELLED')} color="danger" />
      </Col>
    </Row>
  );
}
