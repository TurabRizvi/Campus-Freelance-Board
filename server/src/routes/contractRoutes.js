import { Router } from 'express'
import {
  getContract, getMyContracts, addMilestones,
  updateMilestone, completeContract
} from '../controllers/contractController.js'
import auth from '../middleware/auth.js'

const router = Router()

router.get('/mine', auth, getMyContracts)
router.get('/:id', auth, getContract)
router.post('/:id/milestones', auth, addMilestones)
router.put('/:id/milestones/:milestone_id', auth, updateMilestone)
router.put('/:id/complete', auth, completeContract)

export default router