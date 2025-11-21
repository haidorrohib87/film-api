const mongoose = require('mongoose');

const directorSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    nationality: { type: String, required: true },
    birthYear: { type: Number }
}, { timestamps: true });

const Director = mongoose.model('Director', directorSchema);
module.exports = Director;
