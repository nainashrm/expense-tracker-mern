const express = require('express');
const c = require('../controllers/expenseController');

const router = express.Router();

router.get('/summary', c.getSummary); // must come before '/:id'
router.route('/').get(c.getExpenses).post(c.createExpense);
router.route('/:id').put(c.updateExpense).delete(c.deleteExpense);

module.exports = router;
