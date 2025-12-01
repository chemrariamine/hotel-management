const express = require('express');
const {
  getBookings,
  getBookingById,
  createBooking,
  updateBooking,
  deleteBooking,
  getBookingStats
} = require('../controllers/bookingController');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, getBookings);
router.get('/stats', auth, getBookingStats);
router.get('/:id', auth, getBookingById);
router.post('/', createBooking); // Public pour les réservations en ligne
router.put('/:id', auth, authorize('admin', 'reception', 'manager'), updateBooking);
router.delete('/:id', auth, authorize('admin'), deleteBooking);

module.exports = router;