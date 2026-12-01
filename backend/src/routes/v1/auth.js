import { Router } from 'express';
import { env } from '../../config/env.js';
import { authenticate, signAccessToken } from '../../middleware/auth.js';
import { toLoginUser, toPublicUser } from '../../models/User.js';
import { userRepository } from '../../repositories/userRepository.js';
import { AppError } from '../../utils/errors.js';

const router = Router();

/**
 * POST /api/v1/auth/login — Public
 */
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};
    const details = [];

    if (typeof email !== 'string' || !email.trim()) {
      details.push({ field: 'email', message: 'Email is required.' });
    }
    if (typeof password !== 'string' || !password) {
      details.push({ field: 'password', message: 'Password is required.' });
    }

    if (details.length > 0) {
      throw new AppError(
        'VALIDATION_ERROR',
        'The request contains invalid data.',
        422,
        details
      );
    }

    const user = await userRepository.findByEmail(email);
    if (!user) {
      throw new AppError(
        'INVALID_CREDENTIALS',
        'Email or password is incorrect.',
        401
      );
    }

    const isValid = await userRepository.verifyPassword(password, user.password_hash);
    if (!isValid) {
      throw new AppError(
        'INVALID_CREDENTIALS',
        'Email or password is incorrect.',
        401
      );
    }

    const access_token = signAccessToken(user);

    return res.status(200).json({
      access_token,
      token_type: 'Bearer',
      expires_in: env.jwtExpiresIn,
      user: toLoginUser(user),
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/v1/auth/me — Authenticated
 */
router.get('/me', authenticate, async (req, res, next) => {
  try {
    const user = await userRepository.findById(req.user.id);
    if (!user) {
      throw new AppError(
        'UNAUTHORIZED',
        'Authenticated user no longer exists.',
        401
      );
    }

    return res.status(200).json(toPublicUser(user));
  } catch (err) {
    return next(err);
  }
});

export default router;
