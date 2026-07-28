import { Router } from 'express'
import { raiseDispute, getAllDisputes, getMyDisputes, getDispute, resolveDispute } from '../controllers/disputeController.js'
import auth from '../middleware/auth.js'
import roles from '../middleware/roles.js'

const router = Router()

router.get('/', auth, roles('admin'), getAllDisputes)
router.get('/mine', auth, getMyDisputes)
router.get('/:id', auth, getDispute)
router.post('/', auth, raiseDispute)
router.put('/:id/resolve', auth, roles('admin'), resolveDispute)

export default router