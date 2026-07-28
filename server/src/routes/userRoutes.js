import { Router } from 'express'
import { getUserProfile, updateUserProfile, getAllUsers, searchUsers } from '../controllers/userController.js'
import auth from '../middleware/auth.js'
import roles from '../middleware/roles.js'

const router = Router()

// ─── Get all users (admin only) ───────────────────────────
router.get('/', auth, roles('admin'), getAllUsers)

// ─── Search users (any authenticated user — for starting a chat) ──
// MUST come before the /:id route below, or "/search" gets swallowed
// as if "search" were a user id.
router.get('/search', auth, searchUsers)

// ─── Get user profile ─────────────────────────────────────
router.get('/:id', auth, getUserProfile)

// ─── Update user profile ──────────────────────────────────
router.put('/:id', auth, updateUserProfile)

export default router