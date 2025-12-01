const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');
const Room = require('../models/Room');
const Booking = require('../models/Booking');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hotel-management');
    console.log('✅ MongoDB connecté pour le seeding');
  } catch (error) {
    console.error('❌ Erreur connexion MongoDB:', error);
    process.exit(1);
  }
};

const seedUsers = async () => {
  const users = [
    {
      name: 'Admin Hotel',
      email: 'admin@hotel.com',
      password: 'admin123',
      role: 'admin',
      phone: '+33123456789'
    },
    {
      name: 'Manager Hotel',
      email: 'manager@hotel.com',
      password: 'manager123',
      role: 'manager',
      phone: '+33123456780'
    },
    {
      name: 'Réceptionniste',
      email: 'reception@hotel.com',
      password: 'reception123',
      role: 'reception',
      phone: '+33123456781'
    }
  ];

  for (let userData of users) {
    const existingUser = await User.findOne({ email: userData.email });
    if (!existingUser) {
      const user = new User(userData);
      await user.save();
      console.log(`✅ Utilisateur créé: ${user.email}`);
    }
  }
};

const seedRooms = async () => {
  const rooms = [
    {
      roomNumber: '101',
      type: 'single',
      price: 89,
      capacity: 1,
      amenities: ['WiFi', 'TV', 'Climatisation', 'Salle de bain privée'],
      status: 'available',
      description: 'Chambre simple confortable avec lit simple',
      size: '18m²',
      bedType: '1 lit simple'
    },
    {
      roomNumber: '102',
      type: 'double',
      price: 129,
      capacity: 2,
      amenities: ['WiFi', 'TV', 'Climatisation', 'Salle de bain privée', 'Mini-bar'],
      status: 'available',
      description: 'Chambre double spacieuse avec lit double',
      size: '25m²',
      bedType: '1 lit double'
    },
    {
      roomNumber: '103',
      type: 'suite',
      price: 199,
      capacity: 3,
      amenities: ['WiFi', 'TV écran plat', 'Climatisation', 'Salle de bain luxueuse', 'Mini-bar', 'Coffee maker', 'Terrasse'],
      status: 'available',
      description: 'Suite luxueuse avec espace salon séparé',
      size: '45m²',
      bedType: '1 lit king size'
    },
    {
      roomNumber: '201',
      type: 'double',
      price: 139,
      capacity: 2,
      amenities: ['WiFi', 'TV', 'Climatisation', 'Salle de bain privée', 'Vue mer'],
      status: 'occupied',
      description: 'Chambre double avec vue sur la mer',
      size: '28m²',
      bedType: '2 lits simples'
    },
    {
      roomNumber: '202',
      type: 'family',
      price: 179,
      capacity: 4,
      amenities: ['WiFi', '2 TV', 'Climatisation', '2 Salles de bain', 'Espace enfants', 'Mini-bar'],
      status: 'available',
      description: 'Chambre familiale spacieuse',
      size: '35m²',
      bedType: '1 lit double + 2 lits simples'
    },
    {
      roomNumber: '301',
      type: 'deluxe',
      price: 229,
      capacity: 2,
      amenities: ['WiFi', 'TV écran plat 55"', 'Climatisation', 'Spa', 'Mini-bar', 'Nespresso', 'Terrasse privée', 'Vue panoramique'],
      status: 'maintenance',
      description: 'Suite deluxe avec spa privatif',
      size: '50m²',
      bedType: '1 lit king size'
    }
  ];

  for (let roomData of rooms) {
    const existingRoom = await Room.findOne({ roomNumber: roomData.roomNumber });
    if (!existingRoom) {
      const room = new Room(roomData);
      await room.save();
      console.log(`✅ Chambre créée: ${room.roomNumber}`);
    }
  }
};

const seedDatabase = async () => {
  try {
    await connectDB();
    
    console.log('🌱 Début du seeding...');
    
    await seedUsers();
    await seedRooms();
    
    console.log('✅ Seeding terminé avec succès!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur lors du seeding:', error);
    process.exit(1);
  }
};

// Exécuter le seeding si le fichier est appelé directement
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;