require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const methodOverride = require('method-override');
const bodyParser = require('body-parser');
const path = require('path');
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
  res.status(404).render('error', { message: 'Page not found.', page: 'error' });
});
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('error', { message: 'Something went wrong.', page: 'error' });
});

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('✅ Connected to MongoDB');
    await seedDatabase();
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
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

