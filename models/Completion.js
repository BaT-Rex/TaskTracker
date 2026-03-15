const mongoose = require('mongoose');

/**
 * Completion Schema
 * Records that a task was completed on (or for) a specific date.
 * - For daily tasks: date = midnight of that day (YYYY-MM-DD 00:00:00 UTC)
 * - For weekly tasks: date = midnight of Monday of that week
 * - For semester tasks: date = date of completion (no date-range logic needed)
 */
const completionSchema = new mongoose.Schema({
  task: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  completedAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index ensures one completion per task per date period
completionSchema.index({ task: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Completion', completionSchema);
