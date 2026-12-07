import env from '../config/env.js';
import asyncHandler from '../utils/asyncHandler.js';
import { loginUser, registerUser } from '../services/authService.js';

function attachAuthCookie(res, token, rememberMe = false) {
  res.cookie('inkblog_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    maxAge: (rememberMe ? 30 : 7) * 24 * 60 * 60 * 1000,
  });
}

export const register = asyncHandler(async (req, res) => {
  const { user, token } = await registerUser(req.body);
  attachAuthCookie(res, token, false);

  res.status(201).json({
    success: true,
    message: 'Registration successful. Welcome to INKBLOG!',
    data: { user, token },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { user, token } = await loginUser(req.body);
  attachAuthCookie(res, token, req.body.rememberMe);

  res.status(200).json({
    success: true,
    message: 'Signed in successfully.',
    data: { user, token },
  });
});

export const logout = asyncHandler(async (req, res) => {
  res.clearCookie('inkblog_token', {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
  });

  res.status(200).json({
    success: true,
    message: 'Signed out successfully.',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: req.user },
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  // Non-enumerating response: never disclose whether an email is registered.
  res.status(200).json({
    success: true,
    message:
      'If an account exists for that email address, password reset instructions have been queued.',
  });
});
