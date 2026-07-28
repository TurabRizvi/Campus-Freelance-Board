import { Router } from 'express'
import {
  createProject, getAllProjects, getProject,
  updateProject, deleteProject, getMyProjects
} from '../controllers/projectController.js'
import auth, { optionalAuth } from '../middleware/auth.js'
import roles from '../middleware/roles.js'

const router = Router()

router.get('/', optionalAuth, getAllProjects)
router.get('/mine', auth, getMyProjects)
router.get('/:id', optionalAuth, getProject)
router.post('/', auth, roles('student', 'teacher', 'industry', 'admin'), createProject)
router.put('/:id', auth, updateProject)
router.delete('/:id', auth, deleteProject)

export default router