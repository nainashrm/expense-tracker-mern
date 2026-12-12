import { useState } from 'react';
import { CATEGORIES } from '../App.jsx';

const today = () => new Date().toISOString().slice(0, 10);

export default function ExpenseForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState({
    title: initial?.title || '',
    amount: initial?.amount ?? '',
    category: initial?.category || 'Food',
    date: initial?.date ? initial.date.slice(0, 10) : today(),
    note: initial?.note || '',
  });
  const [formError, setFormError] = useState('');

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    // Client-side validation (server validates again)
    if (form.title.trim().length < 2) return setFormError('Title must be at least 2 characters');
    if (!(Number(form.amount) > 0)) return setFormError('Amount must be greater than 0');
    setFormError('');
    const ok = await onSave({ ...form, title: form.title.trim(), amount: Number(form.amount) });
    if (ok && !initial) setForm({ ...form, title: '', amount: '', note: '' });
  }

  return (
    <form className="card form" onSubmit={submit}>
      <h2>{initial ? 'Edit expense' : 'Add expense'}</h2>
      {formError && <p className="error">{formError}</p>}
      <input name="title" placeholder="Title" value={form.title} onChange={change} />
      <input name="amount" type="number" step="0.01" placeholder="Amount" value={form.amount} onChange={change} />
      <select name="category" value={form.category} onChange={change}>
        {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
      </select>
      <input name="date" type="date" value={form.date} onChange={change} />
      <input name="note" placeholder="Note (optional)" value={form.note} onChange={change} />
      <div className="row">
        <button type="submit">{initial ? 'Update' : 'Add'}</button>
        {initial && <button type="button" className="secondary" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
