const Task = require('../models/Task');
const Completion = require('../models/Completion');
const Settings = require('../models/Settings');
const { rangeProgress, formatDate } = require('../utils/dateHelpers');

/**
 * GET /
 * Renders the home (semester) page.
 */
exports.getHome = async (req, res) => {
  try {
    const settings = await Settings.findOne();
    const semesterStart = settings ? settings.semesterStart : new Date();
    const semesterEnd = settings ? settings.semesterEnd : new Date();

    const now = new Date();
    const dayProgressPercent = rangeProgress(semesterStart, semesterEnd, now);

    // Fetch all semester tasks
    const tasks = await Task.find({ category: 'semester' }).sort({ order: 1, createdAt: 1 });

    // Fetch all completions for semester tasks (we don't filter by date for semester)
    const taskIds = tasks.map(t => t._id);
    const completions = await Completion.find({ task: { $in: taskIds } });

    // Build a Set of completed task IDs
    const completedSet = new Set(completions.map(c => c.task.toString()));

    // Attach completed flag to each task
    const semesterTasks = tasks.map(t => ({
      ...t.toObject(),
      completed: completedSet.has(t._id.toString())
    }));

    const completedTasksCount = semesterTasks.filter(t => t.completed).length;
    const totalTasksCount = semesterTasks.length;
    const taskProgressPercent = totalTasksCount > 0
      ? Math.round((completedTasksCount / totalTasksCount) * 100)
      : 0;

    // Format dates for display
    const semesterStartFormatted = semesterStart.toLocaleDateString('en-US', {
      month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC'
    });
    const semesterEndFormatted = semesterEnd.toLocaleDateString('en-US', {
      month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC'
    });

    res.render('index', {
      page: 'semester',
      semesterStart,
      semesterEnd,
      semesterStartFormatted,
      semesterEndFormatted,
      dayProgressPercent,
      semesterTasks,
      completedTasksCount,
      totalTasksCount,
      taskProgressPercent
    });
  } catch (err) {
    console.error('Home controller error:', err);
    res.status(500).render('error', { message: 'Failed to load semester page.' });
  }
};

/**
 * POST /tasks/semester
 * Creates a new semester task.
 */
exports.addSemesterTask = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.redirect('/?error=Task+name+is+required');
    }
    await Task.create({ name: name.trim(), category: 'semester' });
    res.redirect('/');
  } catch (err) {
    console.error('Add semester task error:', err);
    res.redirect('/?error=Failed+to+add+task');
  }
};

/**
 * POST /tasks/delete/:id
 * Deletes a task and all its completions.
 */
exports.deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { redirect } = req.body;
    await Task.findByIdAndDelete(id);
    await Completion.deleteMany({ task: id });
    res.redirect(redirect || '/');
  } catch (err) {
    console.error('Delete task error:', err);
    res.redirect('/');
  }
};
