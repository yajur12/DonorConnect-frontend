import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import PageHeader   from '../../components/shared/ui/PageHeader';
import BillingForm  from '../../components/service/billing/BillingForm';
import billingApi   from '../../components/service/billing/billingApi';
import { showSuccess, showError } from '../../components/shared/ui/AlertBanner';

export default function BillingCreatePage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      const res = await billingApi.create(payload);
      showSuccess(`Billing record #${res.data.billingId} created`);
      navigate('/dashboard/billing');
    } catch (err) {
      const data = err.response?.data;
      // Surface validation errors clearly when present
      if (data?.fieldErrors) {
        const first = Object.entries(data.fieldErrors)[0];
        showError(`${first[0]}: ${first[1]}`);
      } else {
        showError(data?.message || 'Failed to create billing record');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="animate-fadein">
      <PageHeader title="New Billing Record" subtitle="Create a reference charge linked to an issued component">
        <button
          type="button"
          className="btn-glass btn-sm"
          onClick={() => navigate('/dashboard/billing')}
        >
          ← Back to list
        </button>
      </PageHeader>

      <BillingForm onSubmit={handleSubmit} submitting={submitting} />
    </div>
  );
}
