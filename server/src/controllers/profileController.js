const asyncHandler = require('express-async-handler');
const Profile = require('../models/Profile');

// @desc    Get the logged-in user's profile
// @route   GET /api/profile
// @access  Private
const getProfile = asyncHandler(async (req, res) => {
  let profile = await Profile.findOne({ user: req.user._id });

  // Defensive fallback in case a user was created before this endpoint existed
  if (!profile) {
    profile = await Profile.create({ user: req.user._id });
  }

  res.json({ success: true, profile });
});

// @desc    Create or update the logged-in user's profile
// @route   PUT /api/profile
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const { academicBackground, skills, interests, experience, preferredWorkStyle } = req.body;

  const update = {};
  if (academicBackground) update.academicBackground = academicBackground;
  if (skills) update.skills = skills;
  if (interests) update.interests = interests;
  if (experience) update.experience = experience;
  if (preferredWorkStyle) update.preferredWorkStyle = preferredWorkStyle;
  update.onboardingCompleted = true;

  const profile = await Profile.findOneAndUpdate(
    { user: req.user._id },
    { $set: update },
    { new: true, upsert: true, runValidators: true }
  );

  res.json({ success: true, profile });
});

module.exports = { getProfile, updateProfile };
