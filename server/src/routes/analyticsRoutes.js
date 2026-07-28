import { Router } from 'express'
import { getPlatformOverview, getTopFreelancers, getRecentActivity } from '../controllers/analyticsController.js'
import auth from '../middleware/auth.js'
import roles from '../middleware/roles.js'

const router = Router()

router.get('/overview', auth, roles('admin'), getPlatformOverview)
router.get('/top-freelancers', getTopFreelancers)
router.get('/recent', auth, roles('admin'), getRecentActivity)

export default router