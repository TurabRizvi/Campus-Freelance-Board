import { Router } from 'express'
import { sendMessage, getConversation, getInbox, getUnreadCount, deleteMessage } from '../controllers/messageController.js'
import auth from '../middleware/auth.js'

const router = Router()

router.get('/inbox', auth, getInbox)
router.get('/unread', auth, getUnreadCount)
router.get('/:userId', auth, getConversation)
router.post('/', auth, sendMessage)
router.delete('/:id', auth, deleteMessage)

export default router