const mongoose = require('mongoose');
const { isMongoConnected } = require('../config/db');
const { createLocalStore } = require('../config/localStore');

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true, versionKey: false }
);

const NoteModel = mongoose.model('Note', noteSchema);
const localNotes = createLocalStore('notes');

async function createNote({ title, content, owner }) {
  if (isMongoConnected()) {
    const note = await NoteModel.create({
      title: title.trim(),
      content: content.trim(),
      owner,
    });
    return note.toObject();
  }

  return localNotes.create({
    title: title.trim(),
    content: content.trim(),
    owner: String(owner),
  });
}

async function findNotesByOwner(ownerId) {
  if (isMongoConnected()) {
    const notes = await NoteModel.find({ owner: ownerId }).sort({ createdAt: 1 });
    return notes.map((n) => n.toObject());
  }

  return localNotes.find({ owner: String(ownerId) });
}

async function findAllNotes() {
  if (isMongoConnected()) {
    const notes = await NoteModel.find().sort({ createdAt: 1 });
    return notes.map((n) => n.toObject());
  }

  return localNotes.find({});
}

async function findNoteById(id) {
  if (isMongoConnected()) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    const note = await NoteModel.findById(id);
    return note ? note.toObject() : null;
  }

  return localNotes.findById(id);
}

async function updateNoteById(id, updates) {
  if (isMongoConnected()) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    const note = await NoteModel.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });
    return note ? note.toObject() : null;
  }

  return localNotes.findByIdAndUpdate(id, updates);
}

async function deleteNoteById(id) {
  if (isMongoConnected()) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    const note = await NoteModel.findByIdAndDelete(id);
    return note ? note.toObject() : null;
  }

  return localNotes.findByIdAndDelete(id);
}

module.exports = {
  NoteModel,
  createNote,
  findNotesByOwner,
  findAllNotes,
  findNoteById,
  updateNoteById,
  deleteNoteById,
};
