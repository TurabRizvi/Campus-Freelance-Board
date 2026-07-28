import { Router } from 'express'
import {
  submitContactMessage,
  getAllContactMessages,
  getContactMessage,
  resolveContactMessage,
} from '../controllers/contactController.js'
import auth from '../middleware/auth.js'
import roles from '../middleware/roles.js'

const router = Router()

router.post('/', submitContactMessage)                          // public — anyone can submit
router.get('/', auth, roles('admin'), getAllContactMessages)
router.get('/:id', auth, roles('admin'), getContactMessage)
router.put('/:id/resolve', auth, roles('admin'), resolveContactMessage)

export default router