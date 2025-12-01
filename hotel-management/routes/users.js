const express = require('express');
const {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  updateUserProfile
} = require('../controllers/userController');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Toutes les routes protégées
router.use(auth);

router.get('/', authorize('admin', 'manager'), getUsers);
router.get('/profile', getUserById); // GET /api/users/profile pour le profil courant
router.get('/:id', authorize('admin', 'manager'), getUserById);
router.post('/', authorize('admin'), createUser);
router.put('/profile', updateUserProfile); // Mise à jour du profil utilisateur courant
router.put('/:id', authorize('admin'), updateUser);
router.delete('/:id', authorize('admin'), deleteUser);

module.exports = router;