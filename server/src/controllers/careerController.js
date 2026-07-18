const asyncHandler = require('express-async-handler');
const Profile = require('../models/Profile');
const CareerPath = require('../models/CareerPath');
const { recommendCareers } = require('../services/recommendationEngine');
const { explainRecommendations } = require('../services/aiService');

// @desc    List all career paths in the catalog (browse/search)
// @route   GET /api/careers
// @access  Private
const listCareers = asyncHandler(async (req, res) => {
  const { industry } = req.query;
  const filter = industry ? { industry: new RegExp(industry, 'i') } : {};
  const careers = await CareerPath.find(filter).limit(100).lean();
  res.json({ success: true, count: careers.length, careers });
});

// @desc    Get AI-explained, personalized career recommendations for the logged-in user
// @route   GET /api/careers/recommendations
// @access  Private
const getRecommendations = asyncHandler(async (req, res) => {
  const profile = await Profile.findOne({ user: req.user._id });
  if (!profile || (!profile.skills.length && !profile.interests.length)) {
    res.status(400);
    throw new Error('Complete your profile (skills/interests) before requesting recommendations');
  }

  const ranked = await recommendCareers(profile);

  let explanation = null;
  try {
    explanation = await explainRecommendations(profile, ranked);
  } catch (err) {
    // The deterministic ranking is the source of truth; if the AI narration
    // call fails (timeout, quota, etc.) we still return useful results.
    console.error('AI explanation failed, returning ranking without narration:', err.message);
  }

  res.json({ success: true, recommendations: ranked, explanation });
});

module.exports = { listCareers, getRecommendations };
