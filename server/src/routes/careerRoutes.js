const express = require('express');
const router = express.Router();
const { listCareers, getRecommendations } = require('../controllers/careerController');
const { protect } = require('../middleware/auth');
const { aiLimiter } = require('../middleware/rateLimiter');

router.use(protect);
router.get('/', listCareers);
router.get('/recommendations', aiLimiter, getRecommendations);

module.exports = router;
