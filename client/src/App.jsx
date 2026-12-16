import { useEffect, useState } from 'react';
import { incidentApi } from './api';
import IncidentForm from './components/IncidentForm';
import IncidentList from './components/IncidentList';

export default function App() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState(null);
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');

  useEffect(() => {
    let active = true;
    incidentApi.list()
      .then((data) => { if (active) setIncidents(data); })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function save(data) {
    setBusy(true);
    setError('');
    try {
      if (form === 'new') {
        const created = await incidentApi.create(data);
        setIncidents((previous) => [created, ...previous]);
      } else {
        const updated = await incidentApi.update(form._id, data);
        setIncidents((previous) => previous.map((item) => item._id === updated._id ? updated : item));
      }
      setForm(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(id) {
    if (!window.confirm('Delete this incident?')) return;
    setError('');
    try {
      await incidentApi.remove(id);
      setIncidents((previous) => previous.filter((item) => item._id !== id));
      if (form?._id === id) setForm(null);
    } catch (err) {
      setError(err.message);
    }
  }

  const visible = incidents.filter((item) =>
    (status === 'all' || item.status === status) &&
    (priority === 'all' || item.priority === priority)
  );

  return (
    <main className="shell">
      <header className="hero">
        <div>
          <span className="eyebrow">CLOUD OPERATIONS</span>
          <h1>CloudOps Desk</h1>
          <p>Track and resolve service incidents.</p>
        </div>
        <button onClick={() => { setError(''); setForm('new'); }}>+ Report incident</button>
      </header>
      <section className="metrics" aria-label="Incident overview">
        {['all', 'open', 'investigating', 'resolved'].map((value) => (
          <div className="panel metric" key={value}>
            <span>{value === 'all' ? 'Total' : value}</span>
            <strong>{value === 'all' ? incidents.length : incidents.filter((item) => item.status === value).length}</strong>
          </div>
        ))}
      </section>
      {error && <p className="error" role="alert">{error}</p>}
      {form && <IncidentForm key={form === 'new' ? 'new' : form._id}
        initial={form === 'new' ? undefined : form} onSave={save}
        onCancel={() => setForm(null)} busy={busy} />}
      <section>
        <div className="section-heading">
          <h2>Incidents</h2>
          <div className="filters">
            <label>Status
              <select value={status} onChange={(event) => setStatus(event.target.value)}>
                {['all', 'open', 'investigating', 'resolved'].map((value) => <option key={value}>{value}</option>)}
              </select>
            </label>
            <label>Priority
              <select value={priority} onChange={(event) => setPriority(event.target.value)}>
                {['all', 'low', 'medium', 'high', 'critical'].map((value) => <option key={value}>{value}</option>)}
              </select>
            </label>
          </div>
        </div>
        {loading ? <p>Loading incidents…</p> : <IncidentList incidents={visible} onEdit={setForm} onDelete={remove} />}
      </section>
    </main>
  );
}
