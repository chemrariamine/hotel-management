const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  guestName: {
    type: String,
    required: [true, 'Le nom du client est requis'],
    trim: true
  },
  guestEmail: {
    type: String,
    required: [true, 'L\'email du client est requis'],
    trim: true,
    lowercase: true
  },
  guestPhone: {
    type: String,
    required: [true, 'Le téléphone du client est requis'],
    trim: true
  },
  guestAddress: {
    street: String,
    city: String,
    country: String,
    postalCode: String
  },
  room: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
    required: [true, 'La chambre est requise']
  },
  checkIn: {
    type: Date,
    required: [true, 'La date d\'arrivée est requise']
  },
  checkOut: {
    type: Date,
    required: [true, 'La date de départ est requise']
  },
  adults: {
    type: Number,
    required: [true, 'Le nombre d\'adultes est requis'],
    min: [1, 'Il doit y avoir au moins 1 adulte']
  },
  children: {
    type: Number,
    default: 0,
    min: 0
  },
  totalAmount: {
    type: Number,
    required: [true, 'Le montant total est requis'],
    min: 0
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'checked-in', 'checked-out', 'cancelled'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'partially_paid', 'refunded', 'failed'],
    default: 'pending'
  },
  specialRequests: {
    type: String,
    maxlength: 1000
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'card', 'transfer', 'online'],
    default: 'cash'
  },
  notes: {
    type: String,
    maxlength: 1000
  }
}, {
  timestamps: true
});

// Index pour les recherches
bookingSchema.index({ checkIn: 1, checkOut: 1 });
bookingSchema.index({ guestEmail: 1 });
bookingSchema.index({ status: 1 });

// Méthode pour calculer la durée du séjour
bookingSchema.virtual('duration').get(function() {
  return Math.ceil((this.checkOut - this.checkIn) / (1000 * 60 * 60 * 24));
});

bookingSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Booking', bookingSchema);