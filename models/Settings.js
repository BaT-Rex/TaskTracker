const mongoose = require('mongoose');

/**
 * Settings Schema (Singleton)
 * Stores global app configuration – only one document should exist.
 */
const settingsSchema = new mongoose.Schema({
  semesterStart: {
    type: Date,
    required: true
  },
  semesterEnd: {
    type: Date,
    required: true
  },
  weekStartsOn: {
    type: String,
    default: 'Monday'
  }
});

module.exports = mongoose.model('Settings', settingsSchema);
