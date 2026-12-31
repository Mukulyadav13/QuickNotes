const express = require('express');
const Note = require('../models/Note');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, async (req, res) => {
  const notes = await Note.find({ userId: req.user.id }).sort({ updatedAt: -1 });
  res.json(notes);
});

router.post('/', auth, async (req, res) => {
  const { title, content, url, tags } = req.body;
  const note = await Note.create({ userId: req.user.id, title, content, url, tags });
  res.status(201).json(note);
});

router.put('/:id', auth, async (req, res) => {
  const note = await Note.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    req.body,
    { new: true }
  );
  if (!note) return res.status(404).json({ error: 'Note not found' });
  res.json(note);
});

router.delete('/:id', auth, async (req, res) => {
  const note = await Note.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  if (!note) return res.status(404).json({ error: 'Note not found' });
  res.json({ message: 'Deleted' });
});

module.exports = router;
