import { Router } from 'express'
import {
  uploadCertification, getMyCertifications, getPendingCertifications,
  approveCertification, rejectCertification, deleteCertification
} from '../controllers/certificationController.js'
import auth from '../middleware/auth.js'
import roles from '../middleware/roles.js'
import uploadTo from '../middleware/upload.js'

const router = Router()

router.get('/mine', auth, getMyCertifications)
router.get('/pending', auth, roles('admin'), getPendingCertifications)
router.post('/', auth, uploadTo('certifications'), uploadCertification)
router.put('/:id/approve', auth, roles('admin'), approveCertification)
router.put('/:id/reject', auth, roles('admin'), rejectCertification)
router.delete('/:id', auth, deleteCertification)

export default router