import { useEffect, useState, useCallback } from 'react';
import * as api from './api';
import ExpenseForm from './components/ExpenseForm.jsx';
import ExpenseList from './components/ExpenseList.jsx';
import Summary from './components/Summary.jsx';

export const CATEGORIES = ['Food', 'Travel', 'Bills', 'Shopping', 'Health', 'Other'];

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState({ total: 0, byCategory: [] });
  const [filter, setFilter] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const [list, sum] = await Promise.all([api.getExpenses(filter, from, to), api.getSummary()]);
      setExpenses(list);
      setSummary(sum);
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [filter, from, to]);

  useEffect(() => {
    load();
  }, [load]);

  // Returns true on success so the form knows whether to reset itself
  async function handleSave(values) {
    try {
      if (editing) await api.updateExpense(editing._id, values);
      else await api.createExpense(values);
      setEditing(null);
      await load();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await api.deleteExpense(id);
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <main className="container">
      <h1>Expense Tracker</h1>
      {error && <p className="error" role="alert">{error}</p>}

      <Summary summary={summary} />

      <ExpenseForm
        key={editing ? editing._id : 'new'}
        initial={editing}
        onSave={handleSave}
        onCancel={() => setEditing(null)}
      />

      <div className="toolbar">
        <label>
          Filter:{' '}
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          From:{' '}
          <input value={from} onChange={(e) => setFrom(e.target.value)} type="date" />
        </label>
        <label>
          To:{' '}
          <input value={to} onChange={(e) => setTo(e.target.value)} type="date" />
        </label>
        <button type="button" onClick={() => { setFilter(''); setFrom(''); setTo(''); }}>Clear</button>
      </div>

      {loading ? <p>Loading...</p> : (
        <ExpenseList expenses={expenses} onEdit={setEditing} onDelete={handleDelete} />
      )}
    </main>
  );
}
