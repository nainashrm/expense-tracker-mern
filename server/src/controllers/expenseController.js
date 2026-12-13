const mongoose = require('mongoose');
const Expense = require('../models/Expense');

// Small helper so every handler forwards errors to the error middleware
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

function assertValidId(id) {
  if (!mongoose.isValidObjectId(id)) {
    const err = new Error('Invalid expense id');
    err.status = 400;
    throw err;
  }
}

function notFound() {
  const err = new Error('Expense not found');
  err.status = 404;
  return err;
}

function parseDate(param, name) {
  if (!param) return null;
  const match = typeof param === 'string' && param.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    const err = new Error(`Invalid ${name} date format. Use YYYY-MM-DD`);
    err.status = 400;
    throw err;
  }
  const [, year, month, day] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (date.getUTCFullYear() !== Number(year) || date.getUTCMonth() !== Number(month) - 1 || date.getUTCDate() !== Number(day)) {
    const err = new Error(`Invalid ${name} date`);
    err.status = 400;
    throw err;
  }
  return date;
}

// GET /api/expenses?category=Food&from=YYYY-MM-DD&to=YYYY-MM-DD
exports.getExpenses = wrap(async (req, res) => {
  const filter = {};
  if (req.query.category) filter.category = req.query.category;

  const from = parseDate(req.query.from, 'from');
  const to = parseDate(req.query.to, 'to');

  if (from && to && from > to) {
    const err = new Error('from date cannot be after to date');
    err.status = 400;
    throw err;
  }

  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = from;
    if (to) {
      const toEnd = new Date(to);
      toEnd.setUTCHours(23, 59, 59, 999);
      filter.date.$lte = toEnd;
    }
  }

  const expenses = await Expense.find(filter).sort({ date: -1, createdAt: -1 });
  res.json(expenses);
});

// POST /api/expenses
exports.createExpense = wrap(async (req, res) => {
  const { title, amount, category, date, note } = req.body;
  const expense = await Expense.create({ title, amount, category, date, note });
  res.status(201).json(expense);
});

// PUT /api/expenses/:id
exports.updateExpense = wrap(async (req, res) => {
  assertValidId(req.params.id);
  const { title, amount, category, date, note } = req.body;
  const expense = await Expense.findByIdAndUpdate(
    req.params.id,
    { title, amount, category, date, note },
    { new: true, runValidators: true, omitUndefined: true }
  );
  if (!expense) throw notFound();
  res.json(expense);
});

// DELETE /api/expenses/:id
exports.deleteExpense = wrap(async (req, res) => {
  assertValidId(req.params.id);
  const expense = await Expense.findByIdAndDelete(req.params.id);
  if (!expense) throw notFound();
  res.json({ message: 'Expense deleted' });
});

// GET /api/expenses/summary  -> total + per-category totals
exports.getSummary = wrap(async (req, res) => {
  const byCategory = await Expense.aggregate([
    { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $sort: { total: -1 } },
  ]);
  const total = byCategory.reduce((sum, c) => sum + c.total, 0);
  res.json({
    total,
    byCategory: byCategory.map((c) => ({ category: c._id, total: c.total, count: c.count })),
  });
});
