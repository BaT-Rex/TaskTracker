require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const methodOverride = require('method-override');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');
const seedDatabase = require('./utils/seed');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api/completions', require('./routes/api'));
app.use('/', require('./routes/index'));

app.use((req, res) => {
  res.status(404).render('error', { message: 'Page not found.' });
});
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('error', { message: 'Something went wrong.' });
});

// ── Backup helpers (used only in local/in-memory mode) ─────────────
const BACKUP_FILE = path.join(__dirname, 'data', 'backup.json');

async function saveBackup() {
  try {
    const Task = require('./models/Task');
    const Completion = require('./models/Completion');
    const Settings = require('./models/Settings');
    const data = {
      tasks: await Task.find().lean(),
      completions: await Completion.find().lean(),
      settings: await Settings.find().lean(),
      savedAt: new Date().toISOString()
    };
    fs.mkdirSync(path.dirname(BACKUP_FILE), { recursive: true });
    fs.writeFileSync(BACKUP_FILE, JSON.stringify(data, null, 2));
    console.log('💾 Data saved to backup.json');
  } catch (err) {
    console.error('❌ Backup save error:', err);
  }
}

async function restoreBackup() {
  try {
    if (!fs.existsSync(BACKUP_FILE)) {
      console.log('ℹ️  No backup found — seeding defaults.');
      await seedDatabase();
      return;
    }
    const Task = require('./models/Task');
    const Completion = require('./models/Completion');
    const Settings = require('./models/Settings');
    const raw = fs.readFileSync(BACKUP_FILE, 'utf-8');
    const data = JSON.parse(raw);
    if (data.settings?.length) await Settings.insertMany(data.settings);
    if (data.tasks?.length) await Task.insertMany(data.tasks);
    if (data.completions?.length) await Completion.insertMany(data.completions);
    console.log(`✅ Restored ${data.tasks?.length || 0} tasks, ${data.completions?.length || 0} completions`);
  } catch (err) {
    console.error('❌ Restore error — seeding defaults:', err);
    await seedDatabase();
  }
}

// ── Main startup ───────────────────────────────────────────────────
async function startServer() {
  try {

    if (process.env.MONGODB_URI) {
      // ── RENDER / PRODUCTION → use Atlas ───────────────────────
      await mongoose.connect(process.env.MONGODB_URI);
      console.log('✅ Connected to MongoDB Atlas');
      await seedDatabase();

    } else {
      // ── LOCAL → use in-memory MongoDB ─────────────────────────
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      await mongoose.connect(mongod.getUri());
      console.log('✅ Connected to in-memory MongoDB');
      await restoreBackup();

      // Auto-save every 60 seconds
      const autoSave = setInterval(saveBackup, 60 * 1000);

      // Save after every write
      app.use((req, res, next) => {
        if (req.method === 'POST' || req.method === 'DELETE') {
          res.on('finish', () => saveBackup());
        }
        next();
      });

      // Save on shutdown
      process.on('SIGINT', async () => {
        console.log('\n🛑 Saving data before exit...');
        clearInterval(autoSave);
        await saveBackup();
        await mongoose.disconnect();
        await mongod.stop();
        console.log('✅ Done. Goodbye!');
        process.exit(0);
      });
    }

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 TaskTracker running at http://localhost:${PORT}`);
      const { networkInterfaces } = require('os');
      const nets = networkInterfaces();
      for (const iface of Object.values(nets)) {
        for (const net of iface) {
          if (net.family === 'IPv4' && !net.internal) {
            console.log(`📱 Phone access: http://${net.address}:${PORT}`);
          }
        }
      }
    });

  } catch (err) {
    console.error('❌ Startup error:', err);
    process.exit(1);
  }
}

startServer();


