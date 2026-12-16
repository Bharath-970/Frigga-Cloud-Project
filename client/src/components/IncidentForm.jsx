import { useState } from 'react';

const emptyForm = { title: '', description: '', priority: 'medium', status: 'open' };

export default function IncidentForm({ initial, onSave, onCancel, busy }) {
  const [form, setForm] = useState(initial || emptyForm);

  function change(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    await onSave(form);
  }

  return (
    <form className="panel form-panel" onSubmit={submit}>
      <h2>{initial ? 'Edit incident' : 'New incident'}</h2>
      <label>Title
        <input name="title" value={form.title} onChange={change} maxLength={120} required />
      </label>
      <label>Description
        <textarea name="description" value={form.description} onChange={change} maxLength={2000} rows={3} />
      </label>
      <div className="form-row">
        <label>Priority
          <select name="priority" value={form.priority} onChange={change}>
            {['low', 'medium', 'high', 'critical'].map((value) => <option key={value}>{value}</option>)}
          </select>
        </label>
        <label>Status
          <select name="status" value={form.status} onChange={change}>
            {['open', 'investigating', 'resolved'].map((value) => <option key={value}>{value}</option>)}
          </select>
        </label>
      </div>
      <div className="actions">
        <button disabled={busy}>{busy ? 'Saving…' : 'Save incident'}</button>
        <button type="button" className="secondary" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
