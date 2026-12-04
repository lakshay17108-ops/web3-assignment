const express = require('express');
const {
  createNote,
  getNotes,
  getNoteById,
  updateNote,
  deleteNote,
  getAllNotesAdmin,
} = require('../controllers/notesController');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// All Notes routes require a valid JWT
router.use(authenticateToken);

// Admin-only route to inspect all notes across users (RBAC)
router.get('/admin/all', authorizeRoles('admin'), getAllNotesAdmin);

router.post('/', createNote);
router.get('/', getNotes);
router.get('/:id', getNoteById);
router.put('/:id', updateNote);
router.patch('/:id', updateNote);
router.delete('/:id', deleteNote);

module.exports = router;
