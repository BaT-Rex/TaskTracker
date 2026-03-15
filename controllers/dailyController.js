const Task = require('../models/Task');
const Completion = require('../models/Completion');
const {
  getDayStart, formatDate, parseDate,
  dayLabel, todayProgress, offsetDay
} = require('../utils/dateHelpers');

/**
 * GET /daily
 * GET /daily?date=YYYY-MM-DD
 *
 * Renders the daily page for the given date (defaults to today).
 */
exports.getDaily = async (req, res) => {
  try {
    const now = new Date();
    const baseDate = req.query.date ? parseDate(req.query.date) : now;
    const dayStart = getDayStart(baseDate);

    const todayStart = getDayStart(now);
    const isPastDay = dayStart < todayStart;
    const isFutureDay = dayStart > todayStart;
    const isToday = !isPastDay && !isFutureDay;

    const dayProgressPercent = isToday ? todayProgress(now) : (isPastDay ? 100 : 0);

    const prevDayDate = offsetDay(dayStart, -1);
    const nextDayDate = offsetDay(dayStart, 1);
    const todayDate = formatDate(now);
    const canGoForward = dayStart < todayStart; // can go forward only if viewing past

    // Fetch all daily tasks
    const tasks = await Task.find({ category: 'daily' }).sort({ order: 1, createdAt: 1 });

    // Fetch completions for this specific day
    const taskIds = tasks.map(t => t._id);
    const completions = await Completion.find({
      task: { $in: taskIds },
      date: dayStart
    });

    const completedSet = new Set(completions.map(c => c.task.toString()));

    const dailyTasks = tasks.map(t => ({
      ...t.toObject(),
      completed: completedSet.has(t._id.toString())
    }));

    const completedCount = dailyTasks.filter(t => t.completed).length;
    const totalCount = dailyTasks.length;
    const taskProgressPercent = totalCount > 0
      ? Math.round((completedCount / totalCount) * 100)
      : 0;

    res.render('daily', {
      page: 'daily',
      dayStart,
      dayStartStr: formatDate(dayStart),
      dayLabel: dayLabel(dayStart),
      dayProgressPercent,
      dailyTasks,
      completedCount,
      totalCount,
      taskProgressPercent,
      isPastDay,
      isFutureDay,
      isToday,
      prevDayDate,
      nextDayDate,
      todayDate,
      canGoForward
    });
  } catch (err) {
    console.error('Daily controller error:', err);
    res.status(500).render('error', { message: 'Failed to load daily page.' });
  }
};

/**
 * POST /tasks/daily
 * Creates a new daily task.
 */
exports.addDailyTask = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.redirect('/daily?error=Task+name+is+required');
    }
    await Task.create({ name: name.trim(), category: 'daily' });
    res.redirect('/daily');
  } catch (err) {
    console.error('Add daily task error:', err);
    res.redirect('/daily?error=Failed+to+add+task');
  }
};
