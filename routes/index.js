const express = require('express');
const router = express.Router();

const homeController = require('../controllers/homeController');
const weeklyController = require('../controllers/weeklyController');
const dailyController = require('../controllers/dailyController');

// ── Semester / Home ────────────────────────────────────────────────
router.get('/', homeController.getHome);
router.post('/tasks/semester', homeController.addSemesterTask);

// ── Weekly ─────────────────────────────────────────────────────────
router.get('/weekly', weeklyController.getWeekly);
router.post('/tasks/weekly', weeklyController.addWeeklyTask);

// ── Daily ──────────────────────────────────────────────────────────
router.get('/daily', dailyController.getDaily);
router.post('/tasks/daily', dailyController.addDailyTask);

// ── Shared task operations ─────────────────────────────────────────
router.post('/tasks/delete/:id', homeController.deleteTask);

module.exports = router;
