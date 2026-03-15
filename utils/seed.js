const Task = require('../models/Task');
const Settings = require('../models/Settings');

/**
 * Seeds the database with default tasks and settings if none exist.
 * Called once after the DB connection is established.
 */
async function seedDatabase() {
  try {
    // Seed Settings
    const settingsCount = await Settings.countDocuments();
    if (settingsCount === 0) {
      const now = new Date();
      const year = now.getUTCFullYear();
      await Settings.create({
        semesterStart: new Date(Date.UTC(year, 0, 13)),  // Jan 13
        semesterEnd: new Date(Date.UTC(year, 4, 15)),    // May 15
        weekStartsOn: 'Monday'
      });
      console.log('✅ Default settings seeded');
    }

    // Seed Tasks
    const taskCount = await Task.countDocuments();
    if (taskCount === 0) {
      await Task.insertMany([
        // Semester tasks
        { name: 'Complete final project', category: 'semester', order: 1 },
        { name: 'Read all course materials', category: 'semester', order: 2 },
        { name: 'Review lecture notes', category: 'semester', order: 3 },

        // Weekly tasks
        { name: 'Attend all classes', category: 'weekly', order: 1 },
        { name: 'Complete assignments', category: 'weekly', order: 2 },
        { name: 'Exercise 3 times', category: 'weekly', order: 3 },
        { name: 'Grocery shopping', category: 'weekly', order: 4 },

        // Daily tasks
        { name: 'Read 30 minutes', category: 'daily', order: 1 },
        { name: 'Morning workout', category: 'daily', order: 2 },
        { name: 'Review today\'s notes', category: 'daily', order: 3 },
        { name: 'Plan tomorrow', category: 'daily', order: 4 }
      ]);
      console.log('✅ Default tasks seeded');
    }
  } catch (err) {
    console.error('❌ Seeding error:', err);
  }
}

module.exports = seedDatabase;
