import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function signToken(user) {
  if (!env.jwtSecret) {
    throw new AppError('Server authentication configuration error: JWT_SECRET is missing.', 500);
  }
  return jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, classLevel, interests, consentAccepted } = req.body;

  if (!env.jwtSecret) {
    throw new AppError('Server authentication configuration error: JWT_SECRET is missing.', 500);
  }

  if (!consentAccepted) {
    throw new AppError('Please review and accept the student privacy notice to register.', 400);
  }

  const normalizedEmail = email.toLowerCase().trim();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const passwordHash = await User.hashPassword(password);
  const cleanInterests = Array.isArray(interests)
    ? interests.map((i) => String(i).trim()).filter(Boolean).slice(0, 12)
    : [];

  // Role is always forced to 'student' on public registration
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    classLevel: Number(classLevel),
    interests: cleanInterests,
    role: 'student',
    consentAccepted: true,
    consentAcceptedAt: new Date(),
  });

  const token = signToken(user);

  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    token,
    user: user.toJSON(),
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signToken(user);

  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    token,
    user: user.toJSON(),
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user.toJSON(),
  });
});
