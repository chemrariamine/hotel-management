const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomNumber: {
    type: String,
    required: [true, 'Le numéro de chambre est requis'],
    unique: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['single', 'double', 'suite', 'deluxe', 'family'],
    required: [true, 'Le type de chambre est requis']
  },
  price: {
    type: Number,
    required: [true, 'Le prix est requis'],
    min: [0, 'Le prix ne peut pas être négatif']
  },
  capacity: {
    type: Number,
    required: [true, 'La capacité est requise'],
    min: [1, 'La capacité doit être au moins 1']
  },
  amenities: [{
    type: String
  }],
  images: [{
    type: String
  }],
  status: {
    type: String,
    enum: ['available', 'occupied', 'maintenance', 'cleaning'],
    default: 'available'
  },
  description: {
    type: String,
    maxlength: 500
  },
  size: {
    type: String, // ex: "25m²"
    trim: true
  },
  bedType: {
    type: String, // ex: "1 lit double", "2 lits simples"
    trim: true
  }
}, {
  timestamps: true
});

// Index pour les recherches
roomSchema.index({ type: 1, status: 1 });
roomSchema.index({ price: 1 });

module.exports = mongoose.model('Room', roomSchema);