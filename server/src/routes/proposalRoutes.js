import { Router } from 'express'
import {
  submitProposal, getProjectProposals, getMyProposals,
  acceptProposal, rejectProposal, withdrawProposal
} from '../controllers/proposalController.js'
import auth from '../middleware/auth.js'

const router = Router()

router.get('/mine', auth, getMyProposals)
router.get('/project/:project_id', auth, getProjectProposals)
router.post('/', auth, submitProposal)
router.put('/:id/accept', auth, acceptProposal)
router.put('/:id/reject', auth, rejectProposal)
router.put('/:id/withdraw', auth, withdrawProposal)

export default router