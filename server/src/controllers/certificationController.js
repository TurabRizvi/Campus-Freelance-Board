import prisma from '../config/prisma.js'
import fs from 'fs'
import path from 'path'
import { createNotification } from './notificationController.js'

// ─── UPLOAD CERTIFICATION ─────────────────────────────────
const uploadCertification = async (req, res, next) => {
  try {
    const { cert_name, issuing_body, issue_date, expiry_date } = req.body
    const user_id = req.user.user_id

    if (req.user.role !== 'student') {
      return res.status(403).json({ error: 'Only students can upload certifications.' })
    }

    const cert = await prisma.certification.create({
      data: {
        user_id,
        cert_name,
        issuing_body,
        issue_date: new Date(issue_date),
        expiry_date: expiry_date ? new Date(expiry_date) : null,
        file_path: req.file ? req.file.path : 'pending',
        status: 'pending',
      }
    })

    res.status(201).json({ message: 'Certification uploaded. Pending admin verification.', cert })

  } catch (err) {
    next(err)
  }
}

// ─── GET MY CERTIFICATIONS ────────────────────────────────
const getMyCertifications = async (req, res, next) => {
  try {
    const certs = await prisma.certification.findMany({
      where: { user_id: req.user.user_id },
      orderBy: { issue_date: 'desc' }
    })

    res.json(certs)

  } catch (err) {
    next(err)
  }
}

// ─── GET ALL PENDING CERTIFICATIONS (admin) ───────────────
const getPendingCertifications = async (req, res, next) => {
  try {
    const certs = await prisma.certification.findMany({
      where: { status: 'pending' },
      include: {
        user: { select: { user_id: true, full_name: true, reg_no: true } }
      },
      orderBy: { cert_id: 'asc' }
    })

    res.json(certs)

  } catch (err) {
    next(err)
  }
}

// ─── APPROVE CERTIFICATION (admin) ───────────────────────
const approveCertification = async (req, res, next) => {
  try {
    const { id } = req.params

    const cert = await prisma.certification.update({
      where: { cert_id: parseInt(id) },
      data: {
        status: 'approved',
        verified_by: req.user.user_id,
        verified_at: new Date(),
      }
    })

    await prisma.adminLog.create({
      data: {
        admin_id: req.user.user_id,
        action: 'cert_approved',
        target_type: 'certification',
        target_id: parseInt(id),
      }
    })

    await createNotification(
      cert.user_id,
      'cert_approved',
      `Your certification "${cert.cert_name}" has been approved.`,
      cert.cert_id,
      'certification'
    )

    res.json({ message: 'Certification approved.', cert })

  } catch (err) {
    next(err)
  }
}

// ─── REJECT CERTIFICATION (admin) ────────────────────────
const rejectCertification = async (req, res, next) => {
  try {
    const { id } = req.params
    const { reason } = req.body

    const cert = await prisma.certification.update({
      where: { cert_id: parseInt(id) },
      data: {
        status: 'rejected',
        verified_by: req.user.user_id,
        verified_at: new Date(),
      }
    })

    await prisma.adminLog.create({
      data: {
        admin_id: req.user.user_id,
        action: 'cert_rejected',
        target_type: 'certification',
        target_id: parseInt(id),
        notes: reason || null,
      }
    })

    await createNotification(
      cert.user_id,
      'cert_rejected',
      `Your certification "${cert.cert_name}" was rejected.${reason ? ' Reason: ' + reason : ''}`,
      cert.cert_id,
      'certification'
    )

    res.json({ message: 'Certification rejected.', cert })

  } catch (err) {
    next(err)
  }
}

// ─── DELETE CERTIFICATION (own, pending/rejected only) ────
const deleteCertification = async (req, res, next) => {
  try {
    const { id } = req.params

    const cert = await prisma.certification.findUnique({
      where: { cert_id: parseInt(id) }
    })
    if (!cert) return res.status(404).json({ error: 'Certification not found.' })

    if (cert.user_id !== req.user.user_id) {
      return res.status(403).json({ error: 'You can only delete your own certifications.' })
    }
    if (cert.status === 'approved') {
      return res.status(400).json({ error: "Approved certifications can't be deleted — they're part of your verified history." })
    }

    await prisma.certification.delete({ where: { cert_id: parseInt(id) } })

    if (cert.file_path && cert.file_path !== 'pending') {
      fs.unlink(path.resolve(cert.file_path), () => {})
    }

    res.json({ message: 'Certification deleted.' })

  } catch (err) {
    next(err)
  }
}

export {
  uploadCertification,
  getMyCertifications,
  getPendingCertifications,
  approveCertification,
  rejectCertification,
  deleteCertification,
}