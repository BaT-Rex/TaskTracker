const mongoose = require('mongoose');

/**
 * Task Schema
 * Represents a recurring or persistent task in one of three time horizons.
 */
const taskSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Task name is required'],
    trim: true,
    maxlength: [200, 'Task name cannot exceed 200 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: {
      values: ['semester', 'weekly', 'daily'],
      message: 'Category must be semester, weekly, or daily'
    }
  },
  order: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Task', taskSchema);
