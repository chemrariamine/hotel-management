const Booking = require('../models/Booking');
const Room = require('../models/Room');

// @desc    Récupérer toutes les réservations
// @route   GET /api/bookings
// @access  Privé
const getBookings = async (req, res) => {
  try {
    const {
      status,
      page = 1,
      limit = 10,
      sortBy = 'checkIn',
      sortOrder = 'desc'
    } = req.query;

    let filter = {};
    if (status) filter.status = status;

    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const bookings = await Booking.find(filter)
      .populate('room', 'roomNumber type price')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort(sort);

    const total = await Booking.countDocuments(filter);

    res.json({
      success: true,
      count: bookings.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: bookings
    });

  } catch (error) {
    console.error('❌ Erreur getBookings:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération des réservations'
    });
  }
};

// @desc    Récupérer une réservation par ID
// @route   GET /api/bookings/:id
// @access  Privé
const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('room', 'roomNumber type price amenities');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Réservation non trouvée'
      });
    }

    res.json({
      success: true,
      data: booking
    });

  } catch (error) {
    console.error('❌ Erreur getBookingById:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Réservation non trouvée'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};

// @desc    Créer une réservation
// @route   POST /api/bookings
// @access  Public/Prié
const createBooking = async (req, res) => {
  try {
    const {
      guestName,
      guestEmail,
      guestPhone,
      roomId,
      checkIn,
      checkOut,
      adults,
      children,
      specialRequests
    } = req.body;

    // Validation des dates
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    
    if (checkInDate >= checkOutDate) {
      return res.status(400).json({
        success: false,
        message: 'La date de check-out doit être après la date de check-in'
      });
    }

    if (checkInDate < new Date().setHours(0, 0, 0, 0)) {
      return res.status(400).json({
        success: false,
        message: 'La date de check-in ne peut pas être dans le passé'
      });
    }

    // Vérifier si la chambre existe et est disponible
    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Chambre non trouvée'
      });
    }

    if (room.status !== 'available') {
      return res.status(400).json({
        success: false,
        message: 'Cette chambre n\'est pas disponible'
      });
    }

    // Vérifier les conflits de réservation
    const existingBooking = await Booking.findOne({
      room: roomId,
      $or: [
        {
          checkIn: { $lte: checkOutDate },
          checkOut: { $gte: checkInDate },
          status: { $in: ['confirmed', 'checked-in'] }
        }
      ]
    });

    if (existingBooking) {
      return res.status(400).json({
        success: false,
        message: 'La chambre n\'est pas disponible pour ces dates'
      });
    }

    // Calcul du montant total
    const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
    const totalAmount = room.price * nights;

    // Créer la réservation
    const booking = await Booking.create({
      guestName,
      guestEmail,
      guestPhone,
      room: roomId,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      adults,
      children,
      totalAmount,
      specialRequests
    });

    // Populer les données de la chambre pour la réponse
    await booking.populate('room', 'roomNumber type price');

    res.status(201).json({
      success: true,
      message: 'Réservation créée avec succès',
      data: booking
    });

  } catch (error) {
    console.error('❌ Erreur createBooking:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création de la réservation'
    });
  }
};

// @desc    Mettre à jour une réservation
// @route   PUT /api/bookings/:id
// @access  Privé
const updateBooking = async (req, res) => {
  try {
    let booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Réservation non trouvée'
      });
    }

    // Empêcher la modification de certaines réservations
    if (booking.status === 'checked-out' && req.body.status !== 'checked-out') {
      return res.status(400).json({
        success: false,
        message: 'Impossible de modifier une réservation déjà check-out'
      });
    }

    booking = await Booking.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    ).populate('room', 'roomNumber type price');

    res.json({
      success: true,
      message: 'Réservation mise à jour avec succès',
      data: booking
    });

  } catch (error) {
    console.error('❌ Erreur updateBooking:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour de la réservation'
    });
  }
};

// @desc    Supprimer une réservation
// @route   DELETE /api/bookings/:id
// @access  Privé (Admin)
const deleteBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Réservation non trouvée'
      });
    }

    // Empêcher la suppression de certaines réservations
    if (booking.status === 'checked-in') {
      return res.status(400).json({
        success: false,
        message: 'Impossible de supprimer une réservation en cours'
      });
    }

    await Booking.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Réservation supprimée avec succès'
    });

  } catch (error) {
    console.error('❌ Erreur deleteBooking:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de la réservation'
    });
  }
};

// @desc    Récupérer les statistiques des réservations
// @route   GET /api/bookings/stats
// @access  Privé
const getBookingStats = async (req, res) => {
  try {
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    const stats = await Booking.aggregate([
      {
        $facet: {
          totalBookings: [
            { $count: "count" }
          ],
          monthlyBookings: [
            {
              $match: {
                createdAt: { $gte: startOfMonth, $lte: endOfMonth }
              }
            },
            { $count: "count" }
          ],
          bookingsByStatus: [
            {
              $group: {
                _id: "$status",
                count: { $sum: 1 }
              }
            }
          ],
          revenueStats: [
            {
              $match: {
                paymentStatus: "paid",
                createdAt: { $gte: startOfMonth, $lte: endOfMonth }
              }
            },
            {
              $group: {
                _id: null,
                totalRevenue: { $sum: "$totalAmount" },
                averageBooking: { $avg: "$totalAmount" }
              }
            }
          ]
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        total: stats[0].totalBookings[0]?.count || 0,
        monthly: stats[0].monthlyBookings[0]?.count || 0,
        byStatus: stats[0].bookingsByStatus,
        revenue: stats[0].revenueStats[0] || { totalRevenue: 0, averageBooking: 0 }
      }
    });

  } catch (error) {
    console.error('❌ Erreur getBookingStats:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques'
    });
  }
};

module.exports = {
  getBookings,
  getBookingById,
  createBooking,
  updateBooking,
  deleteBooking,
  getBookingStats
};