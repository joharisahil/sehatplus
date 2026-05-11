import { useState } from 'react';

import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import EmptyState from '../components/feedback/EmptyState';
import Input from '../components/ui/Input';
import Loader from '../components/feedback/Loader';
import Table from '../components/ui/Table';
import { dashboardService } from '../services/dashboardService';

function PatientsPage() {
  const [query, setQuery] = useState('');
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);

  const search = async () => {
    if (!query.trim()) {
      setPatients([]);
      return;
    }

    setLoading(true);
    try {
      const data = await dashboardService.searchPatients({ q: query, limit: 25 });
      setPatients(data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Patients</h1>
        <p className="mt-1 text-sm text-slate-500">Quick patient lookup for reception and appointment support.</p>
      </div>

      <Card>
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="md:w-96">
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by patient name, phone, or email" />
          </div>
          <Button onClick={search}>Search</Button>
        </div>
      </Card>

      <Card>
        {loading ? (
          <Loader label="Searching patients..." />
        ) : (
          <Table
            columns={[
              { key: 'fullName', title: 'Patient' },
              { key: 'phone', title: 'Phone' },
              { key: 'email', title: 'Email' }
            ]}
            rows={patients}
            emptyState={<EmptyState title="Search for patients" description="Use name, phone, or email to find patient records." />}
          />
        )}
      </Card>
    </div>
  );
}

export default PatientsPage;
