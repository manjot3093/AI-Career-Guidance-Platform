const CareerPath = require('../models/CareerPath');

/**
 * Recommendation Engine.
 *
 * Design decision: scoring is deterministic (plain weighted matching), and the
 * LLM is used ONLY to explain the result in natural language afterward
 * (see aiService.explainRecommendations). This split matters:
 *   - Deterministic scoring is fast, free, reproducible, and testable — you can
 *     unit test "does a Python+SQL profile rank Data Analyst above Graphic Designer"
 *     without ever calling an external API.
 *   - The LLM is never the source of truth for *which* careers match; it only
 *     narrates a result that's already been computed. This avoids hallucinated
 *     recommendations and keeps the AI API on the critical path only where it
 *     adds real value (natural language), not where correctness matters most.
 *
 * Scoring weights (tunable):
 *   - Required skill match: 60%
 *   - Interest/industry overlap: 25%
 *   - Nice-to-have skill match: 15%
 */
const WEIGHTS = { requiredSkills: 60, interests: 25, niceToHave: 15 };

function normalize(str) {
  return str.trim().toLowerCase();
}

function scoreCareer(profileSkillNames, profileInterests, career) {
  const required = career.requiredSkills.map(normalize);
  const niceToHave = (career.niceToHaveSkills || []).map(normalize);

  const requiredMatches = required.filter((s) => profileSkillNames.includes(s)).length;
  const requiredScore = required.length ? (requiredMatches / required.length) * WEIGHTS.requiredSkills : 0;

  const interestMatch = profileInterests.includes(normalize(career.industry)) ? 1 : 0;
  const interestScore = interestMatch * WEIGHTS.interests;

  const niceMatches = niceToHave.filter((s) => profileSkillNames.includes(s)).length;
  const niceScore = niceToHave.length ? (niceMatches / niceToHave.length) * WEIGHTS.niceToHave : 0;

  const total = Math.round(requiredScore + interestScore + niceScore);
  return { score: Math.min(total, 100), requiredMatches, requiredTotal: required.length };
}

/**
 * Pre-filters the CareerPath catalog with an indexed query before scoring,
 * so scoring only runs over a relevant subset rather than the whole collection.
 * This keeps the engine cheap even as the catalog grows into the thousands.
 */
async function recommendCareers(profile, { limit = 5 } = {}) {
  const profileSkillNames = profile.skills.map((s) => normalize(s.name));
  const profileInterests = profile.interests.map(normalize);

  const filter = {};
  if (profileSkillNames.length || profileInterests.length) {
    filter.$or = [];
    if (profileSkillNames.length) filter.$or.push({ requiredSkills: { $in: profileSkillNames } });
    if (profileInterests.length) filter.$or.push({ industry: { $in: profileInterests } });
  }

  // Fall back to the full catalog if the student hasn't entered skills/interests yet
  const candidates = filter.$or?.length
    ? await CareerPath.find(filter).limit(200).lean()
    : await CareerPath.find().limit(200).lean();

  const ranked = candidates
    .map((career) => ({
      ...career,
      ...scoreCareer(profileSkillNames, profileInterests, career),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return ranked;
}

module.exports = { recommendCareers };
