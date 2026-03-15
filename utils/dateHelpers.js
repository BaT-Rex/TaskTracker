/**
 * dateHelpers.js
 * Utility functions for computing date boundaries used throughout the app.
 * All dates are handled in local time but stored in UTC-midnight ISO strings
 * to keep comparisons consistent.
 */

/**
 * Returns midnight UTC of the given date (or today if not provided).
 * We normalise to YYYY-MM-DD 00:00:00 UTC.
 */
function getDayStart(date = new Date()) {
  const d = new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

/**
 * Returns 23:59:59.999 UTC of the given date.
 */
function getDayEnd(date = new Date()) {
  const d = new Date(date);
  d.setUTCHours(23, 59, 59, 999);
  return d;
}

/**
 * Returns the Monday (week start) of the week containing the given date.
 * Time is set to midnight UTC.
 */
function getWeekStart(date = new Date()) {
  const d = new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  const day = d.getUTCDay(); // 0 = Sunday, 1 = Monday …
  const diff = (day === 0 ? -6 : 1 - day); // days to subtract to reach Monday
  d.setUTCDate(d.getUTCDate() + diff);
  return d;
}

/**
 * Returns the Sunday (week end) of the week containing the given date.
 * Time is set to 23:59:59 UTC.
 */
function getWeekEnd(date = new Date()) {
  const start = getWeekStart(date);
  const end = new Date(start);
  end.setUTCDate(start.getUTCDate() + 6);
  end.setUTCHours(23, 59, 59, 999);
  return end;
}

/**
 * Formats a Date as YYYY-MM-DD (UTC).
 */
function formatDate(date) {
  const d = new Date(date);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Parses a YYYY-MM-DD string into a UTC-midnight Date.
 */
function parseDate(str) {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

/**
 * Returns a human-friendly label like "Mon Apr 1 – Sun Apr 7, 2025".
 */
function weekLabel(weekStart) {
  const start = new Date(weekStart);
  const end = new Date(weekStart);
  end.setUTCDate(start.getUTCDate() + 6);

  const opts = { month: 'short', day: 'numeric', timeZone: 'UTC' };
  const yearOpts = { year: 'numeric', timeZone: 'UTC' };
  return `${start.toLocaleDateString('en-US', opts)} – ${end.toLocaleDateString('en-US', { ...opts, ...yearOpts })}`;
}

/**
 * Returns a human-friendly label like "Monday, April 1, 2025".
 */
function dayLabel(date) {
  return new Date(date).toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC'
  });
}

/**
 * Computes percentage of days elapsed within a range (0-100).
 */
function rangeProgress(start, end, now = new Date()) {
  const total = end - start;
  if (total <= 0) return 100;
  const elapsed = Math.min(Math.max(now - start, 0), total);
  return Math.round((elapsed / total) * 100);
}

/**
 * Returns the YYYY-MM-DD string for the Monday of the week offset by `delta`
 * weeks from the week containing `baseDate`.
 */
function offsetWeek(baseDate, delta) {
  const start = getWeekStart(baseDate);
  start.setUTCDate(start.getUTCDate() + delta * 7);
  return formatDate(start);
}

/**
 * Returns the YYYY-MM-DD string for the day offset by `delta` days from `baseDate`.
 */
function offsetDay(baseDate, delta) {
  const d = getDayStart(baseDate);
  d.setUTCDate(d.getUTCDate() + delta);
  return formatDate(d);
}

/**
 * Returns how many full days have elapsed since the start of the current week.
 * Monday = day 0 (start of first day) → 0% until Tuesday.
 */
function weekDayProgress(now = new Date()) {
  const start = getWeekStart(now);
  const msElapsed = Math.max(now - start, 0);
  const msTotalWeek = 7 * 24 * 60 * 60 * 1000;
  return Math.min(Math.round((msElapsed / msTotalWeek) * 100), 100);
}

/**
 * Returns percentage of today elapsed based on current time.
 */
function todayProgress(now = new Date()) {
  const start = getDayStart(now);
  const msElapsed = now - start;
  const msDay = 24 * 60 * 60 * 1000;
  return Math.min(Math.round((msElapsed / msDay) * 100), 100);
}

module.exports = {
  getDayStart,
  getDayEnd,
  getWeekStart,
  getWeekEnd,
  formatDate,
  parseDate,
  weekLabel,
  dayLabel,
  rangeProgress,
  offsetWeek,
  offsetDay,
  weekDayProgress,
  todayProgress
};
