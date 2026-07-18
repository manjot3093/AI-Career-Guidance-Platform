const mongoose = require('mongoose');

/**
 * Profile schema — one-to-one with User, kept separate from User on purpose:
 * - User changes rarely (auth data); Profile changes often (skills, interests).
 * - Splitting hot-write data from auth data avoids re-writing the auth document
 *   (and re-invalidating any auth-related cache) every time a student edits their profile.
 * - `user` has a unique index, enforcing the 1:1 relationship at the database level.
 */
const profileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    academicBackground: {
      degree: { type: String, trim: true }, // e.g. "B.Tech", "High School"
      fieldOfStudy: { type: String, trim: true }, // e.g. "Computer Science"
      institution: { type: String, trim: true },
      graduationYear: { type: Number },
      gpa: { type: Number, min: 0, max: 10 },
    },
    skills: [
      {
        name: { type: String, trim: true, required: true },
        proficiency: {
          type: String,
          enum: ['beginner', 'intermediate', 'advanced', 'expert'],
          default: 'beginner',
        },
      },
    ],
    interests: [{ type: String, trim: true }], // e.g. ["data", "design", "finance"]
    experience: [
      {
        title: String,
        organization: String,
        durationMonths: Number,
        description: String,
      },
    ],
    preferredWorkStyle: {
      type: String,
      enum: ['remote', 'hybrid', 'onsite', 'no_preference'],
      default: 'no_preference',
    },
    onboardingCompleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Profile', profileSchema);
