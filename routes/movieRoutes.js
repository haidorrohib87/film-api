const express = require('express');
const router = express.Router();
const Movie = require('../models/Movie');

// CREATE
router.post('/', async (req, res, next) => {
    try {
        const movie = new Movie(req.body);
        const result = await movie.save();
        res.status(201).json(result);
    } catch (err) {
        next(err);
    }
});

// READ ALL
router.get('/', async (req, res, next) => {
    try {
        const movies = await Movie.find();
        res.json(movies);
    } catch (err) {
        next(err);
    }
});

// READ ONE
router.get('/:id', async (req, res, next) => {
    try {
        const movie = await Movie.findById(req.params.id);
        if (!movie) return res.status(404).json({ error: 'Film tidak ditemukan' });
        res.json(movie);
    } catch (err) {
        next(err);
    }
});

// UPDATE
router.put('/:id', async (req, res, next) => {
    try {
        const updated = await Movie.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!updated) return res.status(404).json({ error: 'Film tidak ditemukan' });
        res.json(updated);
    } catch (err) {
        next(err);
    }
});

// DELETE
router.delete('/:id', async (req, res, next) => {
    try {
        const deleted = await Movie.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ error: 'Film tidak ditemukan' });
        res.status(204).send();
    } catch (err) {
        next(err);
    }
});

module.exports = router;
