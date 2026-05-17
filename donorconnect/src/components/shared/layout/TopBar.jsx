import { useLocation } from 'react-router-dom';

const ROUTE_TITLES = {
  '/dashboard/admin': 'Admin Overview', '/dashboard/users': 'User Management',
  '/dashboard/audit-logs': 'Audit Logs',
  '/dashboard/donors/register': 'Register Donor',
  '/dashboard/appointments': 'Appointments', '/dashboard/drives': 'Blood Drives',
  '/dashboard/deferrals': 'Deferral Management', '/dashboard/screenings': 'Screening',
  '/dashboard/donations': 'Donations', '/dashboard/components': 'Blood Components',
  '/dashboard/test-results': 'Test Results', '/dashboard/quarantine': 'Quarantine & Disposal',
  '/dashboard/inventory': 'Blood Stock', '/dashboard/stock-transactions': 'Stock Transactions',
  '/dashboard/expiry-watch': 'Expiry Watch', '/dashboard/crossmatch': 'Crossmatch',
  '/dashboard/issue': 'Issue Blood', '/dashboard/issue-records': 'Issued Records',
  '/dashboard/reactions': 'Adverse Reactions', '/dashboard/lookback': 'Lookback',
  '/dashboard/billing': 'Billing', '/dashboard/billing/new': 'New Billing Record',
  '/dashboard/my': 'My Dashboard', '/dashboard/my/profile': 'My Profile',
  '/dashboard/my/history': 'Donation History',
};

export default function TopBar() {
  const location = useLocation();
  const title = ROUTE_TITLES[location.pathname] || 'Dashboard';

  return (
    <header className="topbar">
      <div className="topbar-title">{title}</div>
    </header>
  );
}
