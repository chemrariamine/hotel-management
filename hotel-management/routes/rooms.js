const express = require('express');
const {
  getRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
  getAvailableRooms
} = require('../controllers/roomController');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', getRooms);
router.get('/available', getAvailableRooms);
router.get('/:id', getRoomById);

// Routes protégées
router.post('/', auth, authorize('admin', 'manager'), createRoom);
router.put('/:id', auth, authorize('admin', 'manager'), updateRoom);
router.delete('/:id', auth, authorize('admin'), deleteRoom);

module.exports = router;