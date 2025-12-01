const Room = require('../models/Room');
const Booking = require('../models/Booking');

// @desc    Récupérer toutes les chambres
// @route   GET /api/rooms
// @access  Public
const getRooms = async (req, res) => {
  try {
    const {
      type,
      status,
      minPrice,
      maxPrice,
      capacity,
      page = 1,
      limit = 10
    } = req.query;

    // Construction du filtre
    let filter = {};
    if (type) filter.type = type;
    if (status) filter.status = status;
    if (capacity) filter.capacity = { $gte: parseInt(capacity) };
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseInt(minPrice);
      if (maxPrice) filter.price.$lte = parseInt(maxPrice);
    }

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { roomNumber: 1 }
    };

    const rooms = await Room.find(filter)
      .limit(options.limit * 1)
      .skip((options.page - 1) * options.limit)
      .sort(options.sort);

    const total = await Room.countDocuments(filter);

    res.json({
      success: true,
      count: rooms.length,
      total,
      page: options.page,
      pages: Math.ceil(total / options.limit),
      data: rooms
    });

  } catch (error) {
    console.error('❌ Erreur getRooms:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération des chambres'
    });
  }
};

// @desc    Récupérer une chambre par ID
// @route   GET /api/rooms/:id
// @access  Public
const getRoomById = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    
    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Chambre non trouvée'
      });
    }

    res.json({
      success: true,
      data: room
    });

  } catch (error) {
    console.error('❌ Erreur getRoomById:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Chambre non trouvée'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};

// @desc    Créer une chambre
// @route   POST /api/rooms
// @access  Privé (Admin/Manager)
const createRoom = async (req, res) => {
  try {
    const room = await Room.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Chambre créée avec succès',
      data: room
    });

  } catch (error) {
    console.error('❌ Erreur createRoom:', error);
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Une chambre avec ce numéro existe déjà'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création de la chambre'
    });
  }
};

// @desc    Mettre à jour une chambre
// @route   PUT /api/rooms/:id
// @access  Privé (Admin/Manager)
const updateRoom = async (req, res) => {
  try {
    let room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Chambre non trouvée'
      });
    }

    room = await Room.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    res.json({
      success: true,
      message: 'Chambre mise à jour avec succès',
      data: room
    });

  } catch (error) {
    console.error('❌ Erreur updateRoom:', error);
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Une chambre avec ce numéro existe déjà'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour de la chambre'
    });
  }
};

// @desc    Supprimer une chambre
// @route   DELETE /api/rooms/:id
// @access  Privé (Admin)
const deleteRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Chambre non trouvée'
      });
    }

    // Vérifier s'il y a des réservations futures pour cette chambre
    const futureBookings = await Booking.findOne({
      room: req.params.id,
      checkIn: { $gte: new Date() },
      status: { $in: ['confirmed', 'pending'] }
    });

    if (futureBookings) {
      return res.status(400).json({
        success: false,
        message: 'Impossible de supprimer. Il y a des réservations futures pour cette chambre.'
      });
    }

    await Room.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Chambre supprimée avec succès'
    });

  } catch (error) {
    console.error('❌ Erreur deleteRoom:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de la chambre'
    });
  }
};

// @desc    Récupérer les chambres disponibles
// @route   GET /api/rooms/available
// @access  Public
const getAvailableRooms = async (req, res) => {
  try {
    const { checkIn, checkOut, type, capacity } = req.query;

    if (!checkIn || !checkOut) {
      return res.status(400).json({
        success: false,
        message: 'Les dates check-in et check-out sont requises'
      });
    }

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);

    // Trouver les chambres occupées pendant cette période
    const occupiedRooms = await Booking.find({
      $or: [
        {
          checkIn: { $lte: checkOutDate },
          checkOut: { $gte: checkInDate },
          status: { $in: ['confirmed', 'checked-in'] }
        }
      ]
    }).distinct('room');

    // Construction du filtre pour les chambres disponibles
    let filter = {
      _id: { $nin: occupiedRooms },
      status: 'available'
    };

    if (type) filter.type = type;
    if (capacity) filter.capacity = { $gte: parseInt(capacity) };

    const availableRooms = await Room.find(filter);

    res.json({
      success: true,
      count: availableRooms.length,
      data: availableRooms
    });

  } catch (error) {
    console.error('❌ Erreur getAvailableRooms:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la recherche des chambres disponibles'
    });
  }
};

module.exports = {
  getRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
  getAvailableRooms
};