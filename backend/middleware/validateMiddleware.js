import { validationResult } from 'express-validator';
import { AppError } from '../utils/AppError.js';

/**
 * Express middleware that validates request inputs checked by express-validator rules.
 */
export function validateRequest(req, _res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));
    return next(new AppError(formatted[0]?.message || 'Invalid request input.', 400, formatted));
  }
  return next();
}
