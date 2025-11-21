// ==========================
// === Konfigurasi Awal ===
// ==========================
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./database.js');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET;
const authenticateToken = require('./middleware/authMiddleware.js');

const app = express();
const PORT = process.env.PORT || 3200;

app.use(cors());
app.use(express.json());

// ==========================
// === Endpoint Status ===
// ==========================
app.get('/status', (req, res) => {
  res.json({ ok: true, service: 'film-api', message: 'Server aktif' });
});

// ==========================
// === AUTH (Register & Login) ===
// ==========================
app.post('/auth/register', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password || password.length < 6) {
    return res.status(400).json({ error: 'Username dan password (min 6 char) harus diisi' });
  }

  bcrypt.hash(password, 10, (err, hashedPassword) => {
    if (err) return res.status(500).json({ error: 'Gagal memproses pendaftaran' });

    const sql = 'INSERT INTO users (username, password) VALUES (?, ?)';
    const params = [username.toLowerCase(), hashedPassword];

    db.run(sql, params, function (err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint')) {
          return res.status(409).json({ error: 'Username sudah digunakan' });
        }
        return res.status(500).json({ error: 'Gagal menyimpan pengguna' });
      }
      res.status(201).json({ message: 'Registrasi berhasil', userId: this.lastID });
    });
  });
});

app.post('/auth/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ error: 'Username dan password harus diisi' });

  const sql = 'SELECT * FROM users WHERE username = ?';
  db.get(sql, [username.toLowerCase()], (err, user) => {
    if (err || !user) return res.status(401).json({ error: 'Kredensial tidak valid' });

    bcrypt.compare(password, user.password, (err, isMatch) => {
      if (err || !isMatch) return res.status(401).json({ error: 'Kredensial tidak valid' });

      const payload = { user: { id: user.id, username: user.username } };
      jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' }, (err, token) => {
        if (err) return res.status(500).json({ error: 'Gagal membuat token' });
        res.json({ message: 'Login berhasil', token });
      });
    });
  });
});

// ==========================
// === MOVIES Endpoint ===
// ==========================

// GET semua film (Publik)
app.get('/movies', (req, res) => {
  const sql = 'SELECT * FROM movies ORDER BY id ASC';
  db.all(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// GET film by ID (Publik)
app.get('/movies/:id', (req, res) => {
  const sql = 'SELECT * FROM movies WHERE id = ?';
  db.get(sql, [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Film tidak ditemukan' });
    res.json(row);
  });
});

// POST (Tambah Film) — butuh token
app.post('/movies', authenticateToken, (req, res) => {
  const { title, director, year } = req.body;
  if (!title || !director || !year)
    return res.status(400).json({ error: 'title, director, year wajib diisi' });

  const sql = 'INSERT INTO movies (title, director, year) VALUES (?, ?, ?)';
  db.run(sql, [title, director, year], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({
      message: 'Film berhasil ditambahkan',
      id: this.lastID,
      createdBy: req.user.username,
    });
  });
});

// PUT (Update Film) — butuh token
app.put('/movies/:id', authenticateToken, (req, res) => {
  const { title, director, year } = req.body;
  const sql = 'UPDATE movies SET title = ?, director = ?, year = ? WHERE id = ?';
  db.run(sql, [title, director, year, req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Film tidak ditemukan' });
    res.json({
      message: 'Film berhasil diperbarui',
      id: Number(req.params.id),
      updatedBy: req.user.username,
    });
  });
});

// DELETE (Hapus Film) — butuh token
app.delete('/movies/:id', authenticateToken, (req, res) => {
  const sql = 'DELETE FROM movies WHERE id = ?';
  db.run(sql, [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Film tidak ditemukan' });
    res.json({ message: 'Film berhasil dihapus', deletedBy: req.user.username });
  });
});

// ==========================
// === DIRECTORS Endpoint ===
// ==========================

// GET semua sutradara (Publik)
app.get('/directors', (req, res) => {
  const sql = 'SELECT * FROM directors ORDER BY id ASC';
  db.all(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// GET sutradara by ID (Publik)
app.get('/directors/:id', (req, res) => {
  const sql = 'SELECT * FROM directors WHERE id = ?';
  db.get(sql, [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Sutradara tidak ditemukan' });
    res.json(row);
  });
});

// POST tambah sutradara (Butuh token)
app.post('/directors', authenticateToken, (req, res) => {
  const { name, birthYear } = req.body;
  if (!name) return res.status(400).json({ error: 'name wajib diisi' });

  const sql = 'INSERT INTO directors (name, birthYear) VALUES (?, ?)';
  db.run(sql, [name, birthYear], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({
      message: 'Sutradara berhasil ditambahkan',
      id: this.lastID,
      createdBy: req.user.username,
    });
  });
});

// PUT update sutradara (Butuh token)
app.put('/directors/:id', authenticateToken, (req, res) => {
  const { name, birthYear } = req.body;
  const sql = 'UPDATE directors SET name = ?, birthYear = ? WHERE id = ?';
  db.run(sql, [name, birthYear, req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Sutradara tidak ditemukan' });
    res.json({
      message: 'Sutradara berhasil diperbarui',
      id: Number(req.params.id),
      updatedBy: req.user.username,
    });
  });
});

// DELETE sutradara (Butuh token)
app.delete('/directors/:id', authenticateToken, (req, res) => {
  const sql = 'DELETE FROM directors WHERE id = ?';
  db.run(sql, [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Sutradara tidak ditemukan' });
    res.json({ message: 'Sutradara berhasil dihapus', deletedBy: req.user.username });
  });
});

// ==========================
// === Error Handler ===
// ==========================
app.use((req, res) => {
  res.status(404).json({ error: 'Rute tidak ditemukan' });
});

// ==========================
// === Jalankan Server ===
// ==========================
app.listen(PORT, () => {
  console.log(`✅ Server aktif di http://localhost:${PORT}`);
});
