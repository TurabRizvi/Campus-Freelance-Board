import prisma from '../config/prisma.js'
import { createNotification } from './notificationController.js'

// ─── GET CONTRACT ─────────────────────────────────────────
const getContract = async (req, res, next) => {
  try {
    const { id } = req.params

    const contract = await prisma.contract.findUnique({
      where: { contract_id: parseInt(id) },
      include: {
        project: true,
        proposal: true,
        client: { select: { user_id: true, full_name: true, reg_no: true, role: true } },
        freelancer: { select: { user_id: true, full_name: true, reg_no: true, role: true, reputation_score: true } },
        milestones: { orderBy: { order_no: 'asc' } },
        reviews: true,
        dispute: true,
      }
    })

    if (!contract) return res.status(404).json({ error: 'Contract not found.' })

    if (contract.client_id !== req.user.user_id &&
      contract.freelancer_id !== req.user.user_id &&
      req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied.' })
    }

    res.json(contract)

  } catch (err) {
    next(err)
  }
}

// ─── GET MY CONTRACTS ─────────────────────────────────────
const getMyContracts = async (req, res, next) => {
  try {
    const contracts = await prisma.contract.findMany({
      where: {
        OR: [
          { client_id: req.user.user_id },
          { freelancer_id: req.user.user_id }
        ]
      },
      include: {
        project: { select: { title: true, flag: true } },
        client: { select: { full_name: true, reg_no: true } },
        freelancer: { select: { full_name: true, reg_no: true } },
        milestones: true,
        _count: { select: { milestones: true } }
      },
      orderBy: { created_at: 'desc' }
    })

    res.json(contracts)

  } catch (err) {
    next(err)
  }
}

// ─── ADD MILESTONES ───────────────────────────────────────
const addMilestones = async (req, res, next) => {
  try {
    const { id } = req.params
    const { milestones } = req.body

    const contract = await prisma.contract.findUnique({
      where: { contract_id: parseInt(id) }
    })
    if (!contract) return res.status(404).json({ error: 'Contract not found.' })

    if (contract.client_id !== req.user.user_id) {
      return res.status(403).json({ error: 'Only the client can add milestones.' })
    }

    await prisma.milestone.createMany({
      data: milestones.map((m, i) => ({
        contract_id: parseInt(id),
        title: m.title,
        description: m.description || null,
        amount: parseFloat(m.amount),
        due_date: new Date(m.due_date),
        order_no: i + 1,
        status: 'pending',
      }))
    })

    res.status(201).json({ message: 'Milestones added successfully.' })

  } catch (err) {
    next(err)
  }
}

// ─── UPDATE MILESTONE STATUS ──────────────────────────────
const updateMilestone = async (req, res, next) => {
  try {
    const { id, milestone_id } = req.params
    const { status, notes, file_path } = req.body

    const contract = await prisma.contract.findUnique({
      where: { contract_id: parseInt(id) }
    })
    if (!contract) return res.status(404).json({ error: 'Contract not found.' })

    const milestone = await prisma.milestone.findUnique({
      where: { milestone_id: parseInt(milestone_id) }
    })
    if (!milestone) return res.status(404).json({ error: 'Milestone not found.' })

    if (status === 'submitted' && contract.freelancer_id !== req.user.user_id) {
      return res.status(403).json({ error: 'Only the freelancer can submit milestones.' })
    }
    if ((status === 'approved' || status === 'rejected') && contract.client_id !== req.user.user_id) {
      return res.status(403).json({ error: 'Only the client can approve or reject milestones.' })
    }

    const updated = await prisma.milestone.update({
      where: { milestone_id: parseInt(milestone_id) },
      data: { status }
    })

    if (status === 'submitted') {
      await prisma.milestoneSubmission.create({
        data: {
          milestone_id: parseInt(milestone_id),
          submitted_by: req.user.user_id,
          file_path: file_path || (req.file ? req.file.path : null),
          notes: notes || null,
          status: 'pending',
        }
      })

      await createNotification(
        contract.client_id,
        'milestone_submitted',
        `A milestone ("${milestone.title}") has been submitted for your review.`,
        milestone.milestone_id,
        'milestone'
      )
    }

    if (status === 'approved' || status === 'rejected') {
      const latestSubmission = await prisma.milestoneSubmission.findFirst({
        where: { milestone_id: parseInt(milestone_id) },
        orderBy: { submitted_at: 'desc' }
      })
      if (latestSubmission) {
        await prisma.milestoneSubmission.update({
          where: { submission_id: latestSubmission.submission_id },
          data: { status: status === 'approved' ? 'approved' : 'rejected', reviewed_at: new Date() }
        })
      }

      await createNotification(
        contract.freelancer_id,
        status === 'approved' ? 'milestone_approved' : 'milestone_rejected',
        `Your milestone ("${milestone.title}") was ${status}.`,
        milestone.milestone_id,
        'milestone'
      )
    }

    if (status === 'approved') {
      const allMilestones = await prisma.milestone.findMany({
        where: { contract_id: parseInt(id) }
      })
      const allApproved = allMilestones.every(m => m.status === 'approved')
      if (allApproved) {
        await prisma.contract.update({
          where: { contract_id: parseInt(id) },
          data: { status: 'completed' }
        })
        await prisma.project.update({
          where: { project_id: contract.project_id },
          data: { status: 'completed' }
        })

        await createNotification(
          contract.freelancer_id,
          'contract_completed',
          'All milestones approved — this contract is now complete.',
          contract.contract_id,
          'contract'
        )
        await createNotification(
          contract.client_id,
          'contract_completed',
          'All milestones approved — this contract is now complete.',
          contract.contract_id,
          'contract'
        )
      }
    }

    res.json({ message: 'Milestone updated.', milestone: updated })

  } catch (err) {
    next(err)
  }
}

// ─── COMPLETE CONTRACT ────────────────────────────────────
const completeContract = async (req, res, next) => {
  try {
    const { id } = req.params

    const contract = await prisma.contract.findUnique({
      where: { contract_id: parseInt(id) }
    })
    if (!contract) return res.status(404).json({ error: 'Contract not found.' })

    if (contract.client_id !== req.user.user_id) {
      return res.status(403).json({ error: 'Only the client can complete a contract.' })
    }

    await prisma.contract.update({
      where: { contract_id: parseInt(id) },
      data: { status: 'completed' }
    })

    await prisma.project.update({
      where: { project_id: contract.project_id },
      data: { status: 'completed' }
    })

    await createNotification(
      contract.freelancer_id,
      'contract_completed',
      'Your contract has been marked as completed.',
      contract.contract_id,
      'contract'
    )

    res.json({ message: 'Contract marked as completed.' })

  } catch (err) {
    next(err)
  }
}

export { getContract, getMyContracts, addMilestones, updateMilestone, completeContract }