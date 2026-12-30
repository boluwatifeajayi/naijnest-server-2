import { Router } from 'express';
import { body } from 'express-validator';
import { register, login, refreshToken, logout, getMe } from '../controllers/auth.controller';
import { protect } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';

const router = Router();

router.post(
    '/register',
    [
        body('email', 'Please include a valid email').isString().isEmail(),
        body('password', 'Please enter a password with 6 or more characters').isString().isLength({ min: 6 }),
        body('fullName', 'Full name is required').not().isEmpty(),
        body('role', 'Role must be either agent or seeker').optional().isIn(['agent', 'seeker']),
    ],
    validate,
    register
);

router.post(
    '/login',
    [
        body('email', 'Email is required').isString().not().isEmpty(),
        body('password', 'Password is required').isString().not().isEmpty(),
    ],
    validate,
    login
);
router.post('/refresh-token', refreshToken);
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);

export default router;
