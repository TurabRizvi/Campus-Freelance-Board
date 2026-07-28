import { Router } from 'express'
import { submitReview, getUserReviews } from '../controllers/reviewController.js'
import auth from '../middleware/auth.js'

const router = Router()

router.get('/user/:id', getUserReviews)
router.post('/', auth, submitReview)

export default router