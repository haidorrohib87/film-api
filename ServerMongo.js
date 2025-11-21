require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');
const movieRoutes = require('./routes/movieRoutes');
const directorRoutes = require('./routes/directorRoutes');

connectDB();
const app = express();
const PORT = process.env.PORT || 3300;

app.use(cors());
app.use(express.json());

app.get('/status', (req, res) => {
  res.json({ ok: true, service: 'film-api' });
});

app.use('/movies', movieRoutes);
app.use('/directors', directorRoutes);

app.use((req, res) => res.status(404).json({ error: 'Rute tidak ditemukan' }));

app.use((err, req, res, next) => {
  console.error('-', err.message);
  res.status(500).json({ error: err.message });
});

app.listen(PORT, () => console.log(` Server aktif di http://localhost:${PORT}`));
