// Thin wrapper around fetch so components never deal with raw responses
async function request(path, options = {}) {
  const res = await fetch(`/api/expenses${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data.details ? data.details.join(', ') : data.error || 'Something went wrong';
    throw new Error(msg);
  }
  return data;
}

export const getExpenses = (category) =>
  request(category ? `?category=${encodeURIComponent(category)}` : '');
export const getSummary = () => request('/summary');
export const createExpense = (body) => request('', { method: 'POST', body: JSON.stringify(body) });
export const updateExpense = (id, body) =>
  request(`/${id}`, { method: 'PUT', body: JSON.stringify(body) });
export const deleteExpense = (id) => request(`/${id}`, { method: 'DELETE' });
