const express = require('express');
const router = express.Router();
const Completion = require('../models/Completion');
const Task = require('../models/Task');
const { getDayStart, getWeekStart, parseDate } = require('../utils/dateHelpers');

/**
 * POST /api/completions/toggle
 * Body: { taskId, category, date }  (date = YYYY-MM-DD string)
 *
 * For semester tasks: date is ignored; we use a fixed epoch date as the key.
 * For weekly tasks: date must be the Monday of the relevant week.
 * For daily tasks: date must be the specific day.
 *
 * If a completion record exists → delete it (uncheck).
 * If no record exists → create one (check).
 *
 * Returns JSON: { completed: boolean }
 */
router.post('/toggle', async (req, res) => {
  try {
    const { taskId, category, date } = req.body;

    if (!taskId || !category) {
      return res.status(400).json({ error: 'taskId and category are required' });
    }

    // Verify task exists
    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Compute the canonical date for this completion record
    let completionDate;
    if (category === 'semester') {
      // Use a fixed epoch; there's only ever one completion record per semester task
      completionDate = new Date(Date.UTC(2000, 0, 1)); // arbitrary sentinel date
    } else if (category === 'weekly') {
      if (!date) return res.status(400).json({ error: 'date is required for weekly tasks' });
      completionDate = getWeekStart(parseDate(date));
    } else if (category === 'daily') {
      if (!date) return res.status(400).json({ error: 'date is required for daily tasks' });
      completionDate = getDayStart(parseDate(date));
    } else {
      return res.status(400).json({ error: 'Invalid category' });
    }

    // Check for existing completion
    const existing = await Completion.findOne({ task: taskId, date: completionDate });

    if (existing) {
      // Remove completion (uncheck)
      await Completion.deleteOne({ _id: existing._id });
      return res.json({ completed: false });
    } else {
      // Create completion (check)
      await Completion.create({ task: taskId, date: completionDate });
      return res.json({ completed: true });
    }
  } catch (err) {
    console.error('Completion toggle error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
