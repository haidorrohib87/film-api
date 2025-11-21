const express = require('express');
const router = express.Router();
const Director = require('../models/Director');

// === CREATE ===
router.post('/', async (req, res, next) => {
  try {
    const director = new Director(req.body);
    const result = await director.save();
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

// === READ ALL ===
router.get('/', async (req, res, next) => {
  try {
    const directors = await Director.find();
    res.json(directors);
  } catch (err) {
    next(err);
  }
});

// === READ ONE ===
router.get('/:id', async (req, res, next) => {
  try {
    const director = await Director.findById(req.params.id);
    if (!director) return res.status(404).json({ error: 'Sutradara tidak ditemukan' });
    res.json(director);
  } catch (err) {
    next(err);
  }
});

// === UPDATE ===
router.put('/:id', async (req, res, next) => {
  try {
    const updated = await Director.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ error: 'Sutradara tidak ditemukan' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// === DELETE ===
router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await Director.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Sutradara tidak ditemukan' });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
