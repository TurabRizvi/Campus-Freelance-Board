import prisma from '../config/prisma.js'
import { createNotification } from './notificationController.js'

// ─── RAISE DISPUTE ─────────────────────────────────────────
const raiseDispute = async (req, res, next) => {
  try {
    const { contract_id, reason } = req.body
    const raised_by = req.user.user_id

    const contract = await prisma.contract.findUnique({
      where: { contract_id: parseInt(contract_id) }
    })
    if (!contract) return res.status(404).json({ error: 'Contract not found.' })

    if (contract.client_id !== raised_by && contract.freelancer_id !== raised_by) {
      return res.status(403).json({ error: 'You are not part of this contract.' })
    }

    if (contract.status !== 'active') {
      return res.status(400).json({ error: 'Disputes can only be raised on active contracts.' })
    }

    const existing = await prisma.dispute.findUnique({
      where: { contract_id: parseInt(contract_id) }
    })
    if (existing) {
      return res.status(400).json({ error: 'A dispute has already been raised on this contract.' })
    }

    const against = contract.client_id === raised_by ? contract.freelancer_id : contract.client_id

    const dispute = await prisma.dispute.create({
      data: {
        contract_id: parseInt(contract_id),
        raised_by,
        against,
        reason,
        status: 'open',
      }
    })

    await prisma.contract.update({
      where: { contract_id: parseInt(contract_id) },
      data: { status: 'disputed' }
    })
    await prisma.project.update({
      where: { project_id: contract.project_id },
      data: { status: 'disputed' }
    })

    await createNotification(
      against,
      'dispute_raised',
      'A dispute has been raised against you on one of your contracts.',
      dispute.dispute_id,
      'dispute'
    )

    res.status(201).json({ message: 'Dispute raised successfully.', dispute })

  } catch (err) {
    next(err)
  }
}

// ─── GET ALL DISPUTES (admin) ──────────────────────────────
const getAllDisputes = async (req, res, next) => {
  try {
    const { status } = req.query

    const disputes = await prisma.dispute.findMany({
      where: { ...(status && { status }) },
      include: {
        contract: { include: { project: { select: { title: true, flag: true } } } },
        raiser: { select: { user_id: true, full_name: true, reg_no: true, role: true } },
        opponent: { select: { user_id: true, full_name: true, reg_no: true, role: true } },
        resolver: { select: { user_id: true, full_name: true } },
      },
      orderBy: { created_at: 'desc' }
    })

    res.json(disputes)

  } catch (err) {
    next(err)
  }
}

// ─── GET MY DISPUTES ────────────────────────────────────────
const getMyDisputes = async (req, res, next) => {
  try {
    const user_id = req.user.user_id

    const disputes = await prisma.dispute.findMany({
      where: {
        OR: [{ raised_by: user_id }, { against: user_id }]
      },
      include: {
        contract: { include: { project: { select: { title: true, flag: true } } } },
        raiser: { select: { user_id: true, full_name: true, reg_no: true } },
        opponent: { select: { user_id: true, full_name: true, reg_no: true } },
      },
      orderBy: { created_at: 'desc' }
    })

    res.json(disputes)

  } catch (err) {
    next(err)
  }
}

// ─── GET SINGLE DISPUTE ─────────────────────────────────────
const getDispute = async (req, res, next) => {
  try {
    const { id } = req.params

    const dispute = await prisma.dispute.findUnique({
      where: { dispute_id: parseInt(id) },
      include: {
        contract: { include: { project: true, milestones: true } },
        raiser: { select: { user_id: true, full_name: true, reg_no: true, role: true } },
        opponent: { select: { user_id: true, full_name: true, reg_no: true, role: true } },
        resolver: { select: { user_id: true, full_name: true } },
      }
    })

    if (!dispute) return res.status(404).json({ error: 'Dispute not found.' })

    if (
      dispute.raised_by !== req.user.user_id &&
      dispute.against !== req.user.user_id &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ error: 'Access denied.' })
    }

    res.json(dispute)

  } catch (err) {
    next(err)
  }
}

// ─── RESOLVE DISPUTE (admin) ───────────────────────────────
const resolveDispute = async (req, res, next) => {
  try {
    const { id } = req.params
    const { resolution, restore_contract } = req.body

    const dispute = await prisma.dispute.findUnique({
      where: { dispute_id: parseInt(id) },
      include: { contract: true }
    })
    if (!dispute) return res.status(404).json({ error: 'Dispute not found.' })

    if (dispute.status === 'resolved' || dispute.status === 'closed') {
      return res.status(400).json({ error: 'This dispute has already been closed.' })
    }

    const updated = await prisma.dispute.update({
      where: { dispute_id: parseInt(id) },
      data: {
        status: 'resolved',
        resolution,
        resolved_by: req.user.user_id,
        resolved_at: new Date(),
      }
    })

    const newContractStatus = restore_contract ? 'active' : 'cancelled'
    const newProjectStatus = restore_contract ? 'in_progress' : 'cancelled'

    await prisma.contract.update({
      where: { contract_id: dispute.contract_id },
      data: { status: newContractStatus }
    })
    await prisma.project.update({
      where: { project_id: dispute.contract.project_id },
      data: { status: newProjectStatus }
    })

    await prisma.adminLog.create({
      data: {
        admin_id: req.user.user_id,
        action: 'dispute_resolved',
        target_type: 'dispute',
        target_id: parseInt(id),
        notes: resolution || null,
      }
    })

    await createNotification(
      dispute.raised_by,
      'dispute_resolved',
      'Your dispute has been resolved by an admin.',
      dispute.dispute_id,
      'dispute'
    )
    await createNotification(
      dispute.against,
      'dispute_resolved',
      'A dispute involving you has been resolved by an admin.',
      dispute.dispute_id,
      'dispute'
    )

    res.json({ message: 'Dispute resolved.', dispute: updated })

  } catch (err) {
    next(err)
  }
}

export { raiseDispute, getAllDisputes, getMyDisputes, getDispute, resolveDispute }