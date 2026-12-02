import { Router } from 'express';
import { env } from '../../config/env.js';
import { authenticate, signAccessToken } from '../../middleware/auth.js';
import { toLoginUser } from '../../models/User.js';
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
    if (typeof password !== 'string' || !password || Buffer.byteLength(password) > 72) {
      details.push({ field: 'password', message: 'Password is required and must be at most 72 bytes.' });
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
router.get('/me', authenticate, (req, res) => {
  return res.status(200).json(req.user);
});

export default router;
