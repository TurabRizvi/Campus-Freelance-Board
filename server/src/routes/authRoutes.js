import { Router } from 'express'
import { register, login, logout } from '../controllers/authController.js'
import { body } from 'express-validator'
import validate from '../middleware/validate.js'
import auth from '../middleware/auth.js'

const router = Router()

// ─── Register ─────────────────────────────────────────────
router.post('/register', [
  body('full_name').notEmpty().withMessage('Full name is required.'),
  body('email').isEmail().withMessage('Valid email is required.'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
  body('role').isIn(['student', 'teacher', 'industry']).withMessage('Invalid role.'),
], validate, register)

// ─── Login ────────────────────────────────────────────────
router.post('/login', [
  body('reg_no').notEmpty().withMessage('Registration number is required.'),
  body('password').notEmpty().withMessage('Password is required.'),
], validate, login)

// ─── Logout ───────────────────────────────────────────────
router.post('/logout', auth, logout)

export default router