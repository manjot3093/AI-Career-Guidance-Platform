const mongoose = require('mongoose');

/**
 * CareerPath schema — the catalog of careers the recommendation engine scores
 * a student's profile against. This is read far more often than it's written,
 * so it's modeled as a small, denormalized document that's cheap to scan and
 * cheap to index on (industry, requiredSkills).
 */
const careerPathSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, index: true },
    industry: { type: String, required: true, trim: true, index: true },
    description: { type: String, required: true },
    requiredSkills: [{ type: String, trim: true, index: true }],
    niceToHaveSkills: [{ type: String, trim: true }],
    minEducation: {
      type: String,
      enum: ['high_school', 'associate', 'bachelor', 'master', 'doctorate', 'none'],
      default: 'bachelor',
    },
    averageSalaryUSD: { type: Number },
    growthOutlook: {
      type: String,
      enum: ['declining', 'stable', 'growing', 'high_growth'],
      default: 'stable',
    },
    workStyle: {
      type: String,
      enum: ['remote', 'hybrid', 'onsite', 'no_preference'],
      default: 'no_preference',
    },
  },
  { timestamps: true }
);

// Compound index accelerates the recommendation engine's pre-filter step
// (see recommendationEngine.js) which narrows by industry/skills before scoring.
careerPathSchema.index({ industry: 1, requiredSkills: 1 });

module.exports = mongoose.model('CareerPath', careerPathSchema);
