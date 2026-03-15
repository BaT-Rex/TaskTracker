const Task = require('../models/Task');
const Completion = require('../models/Completion');
const {
  getWeekStart, getWeekEnd, formatDate, parseDate,
  weekLabel, weekDayProgress, offsetWeek
} = require('../utils/dateHelpers');

/**
 * GET /weekly
 * GET /weekly?date=YYYY-MM-DD  (for past/future week navigation)
 *
 * Renders the weekly page for the week containing `date` (defaults to today).
 */
exports.getWeekly = async (req, res) => {
  try {
    const now = new Date();
    const baseDate = req.query.date ? parseDate(req.query.date) : now;

    const weekStart = getWeekStart(baseDate);
    const weekEnd = getWeekEnd(baseDate);

    // Is this the current week or a past/future one?
    const currentWeekStart = getWeekStart(now);
    const isPastWeek = weekStart < currentWeekStart;
    const isFutureWeek = weekStart > currentWeekStart;
    const isCurrentWeek = !isPastWeek && !isFutureWeek;

    // Week progress (only meaningful for current week)
    const dayProgressPercent = isCurrentWeek ? weekDayProgress(now) : (isPastWeek ? 100 : 0);

    // Navigation dates
    const prevWeekDate = offsetWeek(weekStart, -1);
    const nextWeekDate = offsetWeek(weekStart, 1);
    const todayDate = formatDate(now);

    // Determine if next-week nav should be disabled (don't show future weeks beyond current)
    const nextWeekStart = getWeekStart(parseDate(nextWeekDate));
    const canGoForward = nextWeekStart <= currentWeekStart;

    // Fetch all weekly tasks
    const tasks = await Task.find({ category: 'weekly' }).sort({ order: 1, createdAt: 1 });

    // Fetch completions for this specific week (date = weekStart)
    const taskIds = tasks.map(t => t._id);
    const completions = await Completion.find({
      task: { $in: taskIds },
      date: weekStart
    });

    const completedSet = new Set(completions.map(c => c.task.toString()));

    const weeklyTasks = tasks.map(t => ({
      ...t.toObject(),
      completed: completedSet.has(t._id.toString())
    }));

    const completedCount = weeklyTasks.filter(t => t.completed).length;
    const totalCount = weeklyTasks.length;
    const taskProgressPercent = totalCount > 0
      ? Math.round((completedCount / totalCount) * 100)
      : 0;

    res.render('weekly', {
      page: 'weekly',
      weekStart,
      weekEnd,
      weekStartStr: formatDate(weekStart),
      weekLabel: weekLabel(weekStart),
      dayProgressPercent,
      weeklyTasks,
      completedCount,
      totalCount,
      taskProgressPercent,
      isPastWeek,
      isFutureWeek,
      isCurrentWeek,
      prevWeekDate,
      nextWeekDate,
      todayDate,
      canGoForward
    });
  } catch (err) {
    console.error('Weekly controller error:', err);
    res.status(500).render('error', { message: 'Failed to load weekly page.' });
  }
};

/**
 * POST /tasks/weekly
 * Creates a new weekly task.
 */
exports.addWeeklyTask = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.redirect('/weekly?error=Task+name+is+required');
    }
    await Task.create({ name: name.trim(), category: 'weekly' });
    res.redirect('/weekly');
  } catch (err) {
    console.error('Add weekly task error:', err);
    res.redirect('/weekly?error=Failed+to+add+task');
  }
};
