const express = require('express');
const router = express.Router();
const { getProfile, updateProfile } = require('../controllers/profileController');
const { protect } = require('../middleware/auth');

router.use(protect); // every route below requires auth
router.get('/', getProfile);
router.put('/', updateProfile);

module.exports = router;
