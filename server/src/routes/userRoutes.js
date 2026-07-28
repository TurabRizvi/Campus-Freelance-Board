import { Router } from 'express'
import { getUserProfile, updateUserProfile, getAllUsers, searchUsers, getDirectory } from '../controllers/userController.js'
import auth from '../middleware/auth.js'
import roles from '../middleware/roles.js'

const router = Router()

// ─── Get all users (admin only) ───────────────────────────
router.get('/', auth, roles('admin'), getAllUsers)

// ─── Search users (any authenticated user — for starting a chat) ──
router.get('/search', auth, searchUsers)

// ─── Directory (any authenticated user — browse everyone) ─────────
router.get('/directory', auth, getDirectory)

// ─── Get user profile — MUST be after /search and /directory above,
// otherwise Express matches those words as if they were the :id ──
router.get('/:id', auth, getUserProfile)

// ─── Update user profile ──────────────────────────────────
router.put('/:id', auth, updateUserProfile)

export default router