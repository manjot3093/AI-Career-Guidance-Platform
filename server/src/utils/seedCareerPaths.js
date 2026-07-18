require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const CareerPath = require('../models/CareerPath');

const careers = [
  {
    title: 'Data Analyst',
    industry: 'data',
    description: 'Analyzes datasets to surface business insights using SQL, spreadsheets, and BI tools.',
    requiredSkills: ['sql', 'excel', 'data visualization'],
    niceToHaveSkills: ['python', 'statistics'],
    minEducation: 'bachelor',
    averageSalaryUSD: 68000,
    growthOutlook: 'growing',
    workStyle: 'hybrid',
  },
  {
    title: 'Frontend Developer',
    industry: 'software',
    description: 'Builds user-facing web interfaces with modern JavaScript frameworks.',
    requiredSkills: ['javascript', 'html', 'css', 'react'],
    niceToHaveSkills: ['typescript', 'next.js'],
    minEducation: 'bachelor',
    averageSalaryUSD: 85000,
    growthOutlook: 'high_growth',
    workStyle: 'remote',
  },
  {
    title: 'Backend Developer',
    industry: 'software',
    description: 'Designs and maintains APIs, databases, and server-side application logic.',
    requiredSkills: ['node.js', 'sql', 'api design'],
    niceToHaveSkills: ['mongodb', 'docker'],
    minEducation: 'bachelor',
    averageSalaryUSD: 90000,
    growthOutlook: 'high_growth',
    workStyle: 'hybrid',
  },
  {
    title: 'UX/UI Designer',
    industry: 'design',
    description: 'Designs intuitive, accessible interfaces and researches user needs.',
    requiredSkills: ['figma', 'wireframing', 'user research'],
    niceToHaveSkills: ['html', 'css'],
    minEducation: 'bachelor',
    averageSalaryUSD: 75000,
    growthOutlook: 'growing',
    workStyle: 'hybrid',
  },
  {
    title: 'Machine Learning Engineer',
    industry: 'data',
    description: 'Builds and deploys ML models into production systems.',
    requiredSkills: ['python', 'machine learning', 'statistics'],
    niceToHaveSkills: ['pytorch', 'mlops'],
    minEducation: 'bachelor',
    averageSalaryUSD: 120000,
    growthOutlook: 'high_growth',
    workStyle: 'remote',
  },
  {
    title: 'Digital Marketing Specialist',
    industry: 'marketing',
    description: 'Runs campaigns across SEO, social, and paid channels to drive growth.',
    requiredSkills: ['seo', 'content writing', 'analytics'],
    niceToHaveSkills: ['paid ads', 'email marketing'],
    minEducation: 'bachelor',
    averageSalaryUSD: 58000,
    growthOutlook: 'stable',
    workStyle: 'remote',
  },
  {
    title: 'Financial Analyst',
    industry: 'finance',
    description: 'Evaluates financial data to guide investment and budgeting decisions.',
    requiredSkills: ['excel', 'financial modeling', 'accounting'],
    niceToHaveSkills: ['sql', 'python'],
    minEducation: 'bachelor',
    averageSalaryUSD: 72000,
    growthOutlook: 'stable',
    workStyle: 'onsite',
  },
  {
    title: 'Mechanical Engineer',
    industry: 'engineering',
    description: 'Designs and tests mechanical systems and products.',
    requiredSkills: ['cad', 'thermodynamics', 'mathematics'],
    niceToHaveSkills: ['matlab'],
    minEducation: 'bachelor',
    averageSalaryUSD: 78000,
    growthOutlook: 'stable',
    workStyle: 'onsite',
  },
  {
    title: 'Product Manager',
    industry: 'software',
    description: 'Defines product strategy and coordinates engineering, design, and business teams.',
    requiredSkills: ['communication', 'analytics', 'project management'],
    niceToHaveSkills: ['sql', 'ux research'],
    minEducation: 'bachelor',
    averageSalaryUSD: 105000,
    growthOutlook: 'high_growth',
    workStyle: 'hybrid',
  },
  {
    title: 'Cybersecurity Analyst',
    industry: 'software',
    description: 'Monitors systems for security threats and implements protective measures.',
    requiredSkills: ['networking', 'security fundamentals', 'linux'],
    niceToHaveSkills: ['python', 'penetration testing'],
    minEducation: 'bachelor',
    averageSalaryUSD: 95000,
    growthOutlook: 'high_growth',
    workStyle: 'hybrid',
  },
];

(async () => {
  await connectDB();
  await CareerPath.deleteMany({});
  await CareerPath.insertMany(careers);
  console.log(`Seeded ${careers.length} career paths.`);
  await mongoose.connection.close();
  process.exit(0);
})();
