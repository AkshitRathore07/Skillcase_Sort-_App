const AppError = require("../utils/AppError");

/**
 * Validates required fields in the request body.
 * @param {string[]} fields - Array of required field names.
 */
const validateFields = (fields) => (req, res, next) => {
  const missing = fields.filter((f) => !req.body[f] || String(req.body[f]).trim() === "");
  if (missing.length > 0) {
    return next(new AppError(`Missing required fields: ${missing.join(", ")}`, 400));
  }
  next();
};

module.exports = validateFields;
