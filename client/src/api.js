const endpoint = '/api/incidents';

async function request(path = '', options = {}) {
  let response;
  try {
    response = await fetch(endpoint + path, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options.headers }
    });
  } catch {
    throw new Error('Cannot reach the API. Check that the server is running.');
  }

  if (response.status === 204) return null;
  const body = await response.text();
  let data;
  try {
    data = JSON.parse(body);
  } catch {
    throw new Error(response.ok ? 'Invalid API response' : `Request failed (HTTP ${response.status})`);
  }
  if (!response.ok) {
    const fields = data?.fields;
    const detail = fields && typeof fields === 'object'
      ? Object.values(fields).join('. ')
      : data?.error;
    throw new Error(detail || `Request failed (HTTP ${response.status})`);
  }
  return data;
}

export const incidentApi = {
  list: () => request(),
  create: (incident) => request('', { method: 'POST', body: JSON.stringify(incident) }),
  update: (id, incident) => request('/' + id, { method: 'PATCH', body: JSON.stringify(incident) }),
  remove: (id) => request('/' + id, { method: 'DELETE' })
};
