import { Router } from 'express'
import { getNotifications, markAsRead, markAllAsRead, getUnreadCount } from '../controllers/notificationController.js'
import auth from '../middleware/auth.js'

const router = Router()

router.get('/', auth, getNotifications)
router.get('/unread', auth, getUnreadCount)
router.put('/read-all', auth, markAllAsRead)
router.put('/:id/read', auth, markAsRead)

export default router