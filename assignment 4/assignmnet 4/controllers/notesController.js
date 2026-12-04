const Note = require('../models/Note');
const appEvents = require('../events/appEvents');

function canAccessNote(note, user) {
  return String(note.owner) === String(user.id) || user.role === 'admin';
}

async function createNote(req, res, next) {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        message: 'Title and content are required',
      });
    }

    const note = await Note.createNote({
      title,
      content,
      owner: req.user.id,
    });

    appEvents.emit('note:created', {
      noteId: String(note._id),
      owner: String(note.owner),
      title: note.title,
    });

    return res.status(201).json(note);
  } catch (error) {
    return next(error);
  }
}

async function getNotes(req, res, next) {
  try {
    const notes = await Note.findNotesByOwner(req.user.id);
    return res.status(200).json(notes);
  } catch (error) {
    return next(error);
  }
}

async function getNoteById(req, res, next) {
  try {
    const note = await Note.findNoteById(req.params.id);
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    if (!canAccessNote(note, req.user)) {
      return res.status(403).json({ message: 'Access denied: not the note owner' });
    }

    return res.status(200).json(note);
  } catch (error) {
    return next(error);
  }
}

async function updateNote(req, res, next) {
  try {
    const existing = await Note.findNoteById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Note not found' });
    }

    if (!canAccessNote(existing, req.user)) {
      return res.status(403).json({ message: 'Access denied: not the note owner' });
    }

    const { title, content } = req.body;
    const updates = {};
    if (title !== undefined) updates.title = String(title).trim();
    if (content !== undefined) updates.content = String(content).trim();

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'Provide title or content to update' });
    }

    const updated = await Note.updateNoteById(req.params.id, updates);

    appEvents.emit('note:updated', {
      noteId: String(updated._id),
      owner: String(req.user.id),
      title: updated.title,
    });

    return res.status(200).json(updated);
  } catch (error) {
    return next(error);
  }
}

async function deleteNote(req, res, next) {
  try {
    const existing = await Note.findNoteById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Note not found' });
    }

    if (!canAccessNote(existing, req.user)) {
      return res.status(403).json({ message: 'Access denied: not the note owner' });
    }

    await Note.deleteNoteById(req.params.id);

    appEvents.emit('note:deleted', {
      noteId: String(req.params.id),
      owner: String(req.user.id),
    });

    return res.status(200).json({
      message: 'Note deleted',
      id: req.params.id,
    });
  } catch (error) {
    return next(error);
  }
}

async function getAllNotesAdmin(_req, res, next) {
  try {
    const notes = await Note.findAllNotes();
    return res.status(200).json(notes);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createNote,
  getNotes,
  getNoteById,
  updateNote,
  deleteNote,
  getAllNotesAdmin,
};
