export default function IncidentList({ incidents, onEdit, onDelete }) {
  if (!incidents.length) return <p className="empty">No incidents to show.</p>;

  return (
    <div className="incident-list">
      {incidents.map((incident) => (
        <article className="panel incident" key={incident._id}>
          <div>
            <div className="badges">
              <span className={'badge ' + incident.priority}>{incident.priority}</span>
              <span className="badge status">{incident.status}</span>
            </div>
            <h3>{incident.title}</h3>
            {incident.description && <p>{incident.description}</p>}
            <small>Created {new Date(incident.createdAt).toLocaleDateString()}</small>
          </div>
          <div className="actions">
            <button className="secondary" onClick={() => onEdit(incident)}>Edit</button>
            <button className="danger" onClick={() => onDelete(incident._id)}>Delete</button>
          </div>
        </article>
      ))}
    </div>
  );
}
