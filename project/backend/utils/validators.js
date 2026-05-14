const validator = require('validator');

function validateSkills(skills) {
  if (!Array.isArray(skills)) return { valid: false, message: 'skills must be an array of strings' };
  if (skills.length > 100) return { valid: false, message: 'too many skills' };
  for (const s of skills) {
    if (typeof s !== 'string' || s.trim().length === 0 || s.length > 100) return { valid: false, message: 'each skill must be a non-empty string under 100 chars' };
  }
  return { valid: true };
}

function validatePreferences(preferences) {
  if (!Array.isArray(preferences)) return { valid: false, message: 'preferences must be an array' };
  if (preferences.length > 50) return { valid: false, message: 'too many preferences' };
  for (const p of preferences) {
    if (!p || typeof p !== 'object') return { valid: false, message: 'each preference must be an object' };
    if (!['jobProfile', 'company'].includes(p.type)) return { valid: false, message: 'preference.type must be jobProfile or company' };
    if (typeof p.value !== 'string' || p.value.trim().length === 0) return { valid: false, message: 'preference.value must be a non-empty string' };
    if (p.value.length > 200) return { valid: false, message: 'preference.value too long' };
  }
  return { valid: true };
}

function validateWorkExperienceYears(years) {
  if (years === undefined || years === null) return { valid: true };
  if (typeof years !== 'number') return { valid: false, message: 'workExperienceYears must be a number' };
  if (years < 0 || years > 100) return { valid: false, message: 'workExperienceYears must be between 0 and 100' };
  return { valid: true };
}

module.exports = { validateSkills, validatePreferences, validateWorkExperienceYears };
