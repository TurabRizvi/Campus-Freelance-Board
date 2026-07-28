import { Router } from 'express'
import {
  getAllUsers, verifyUser, suspendUser, rejectUser,
  issueFlag, getPendingVerifications, getAdminLogs, getPlatformStats
} from '../controllers/adminController.js'
import auth from '../middleware/auth.js'
import roles from '../middleware/roles.js'

const router = Router()

router.get('/users', auth, roles('admin'), getAllUsers)
router.get('/users/pending', auth, roles('admin'), getPendingVerifications)
router.put('/users/:id/verify', auth, roles('admin'), verifyUser)
router.put('/users/:id/suspend', auth, roles('admin'), suspendUser)
router.put('/users/:id/reject', auth, roles('admin'), rejectUser)
router.post('/flags', auth, roles('admin'), issueFlag)
router.get('/logs', auth, roles('admin'), getAdminLogs)
router.get('/stats', auth, roles('admin'), getPlatformStats)

export default router