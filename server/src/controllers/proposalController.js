import prisma from '../config/prisma.js'
import { createNotification } from './notificationController.js'

// ─── SUBMIT PROPOSAL ──────────────────────────────────────
const submitProposal = async (req, res, next) => {
  try {
    const { project_id, cover_letter, proposed_amount, estimated_days } = req.body
    const freelancer_id = req.user.user_id

    const project = await prisma.project.findUnique({
      where: { project_id: parseInt(project_id) }
    })
    if (!project) return res.status(404).json({ error: 'Project not found.' })
    if (project.status !== 'open') return res.status(400).json({ error: 'Project is not open for proposals.' })

    if (project.posted_by === freelancer_id) {
      return res.status(400).json({ error: 'You cannot propose on your own project.' })
    }

    // BR-10: a student can't propose on a restricted (Red) project unless certified
    if (project.visibility === 'restricted') {
      const approvedCertCount = await prisma.certification.count({
        where: { user_id: freelancer_id, status: 'approved' }
      })
      if (approvedCertCount === 0) {
        return res.status(403).json({ error: 'You need at least one approved certification to propose on this project.' })
      }
    }

    const existing = await prisma.proposal.findUnique({
      where: { project_id_freelancer_id: { project_id: parseInt(project_id), freelancer_id } }
    })
    if (existing) return res.status(400).json({ error: 'You have already submitted a proposal for this project.' })

    const proposal = await prisma.proposal.create({
      data: {
        project_id: parseInt(project_id),
        freelancer_id,
        cover_letter,
        proposed_amount: parseFloat(proposed_amount),
        estimated_days: parseInt(estimated_days),
        status: 'pending',
      }
    })

    await createNotification(
      project.posted_by,
      'new_proposal',
      'You received a new proposal on one of your projects.',
      proposal.proposal_id,
      'proposal'
    )

    res.status(201).json({ message: 'Proposal submitted successfully.', proposal })

  } catch (err) {
    next(err)
  }
}

// ─── GET PROPOSALS FOR A PROJECT ──────────────────────────
const getProjectProposals = async (req, res, next) => {
  try {
    const { project_id } = req.params

    const project = await prisma.project.findUnique({
      where: { project_id: parseInt(project_id) }
    })
    if (!project) return res.status(404).json({ error: 'Project not found.' })

    if (project.posted_by !== req.user.user_id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You can only view proposals on your own projects.' })
    }

    const proposals = await prisma.proposal.findMany({
      where: { project_id: parseInt(project_id) },
      include: {
        freelancer: {
          select: {
            user_id: true, full_name: true, reg_no: true,
            reputation_score: true,
            freelancer_skills: { include: { skill: true } }
          }
        },
        attachments: true,
      },
      orderBy: { submitted_at: 'desc' }
    })

    res.json(proposals)

  } catch (err) {
    next(err)
  }
}

// ─── GET MY PROPOSALS ─────────────────────────────────────
const getMyProposals = async (req, res, next) => {
  try {
    const proposals = await prisma.proposal.findMany({
      where: { freelancer_id: req.user.user_id },
      include: {
        project: {
          select: {
            project_id: true, title: true, budget_min: true,
            budget_max: true, deadline: true, status: true, flag: true,
            poster: { select: { full_name: true, role: true } }
          }
        }
      },
      orderBy: { submitted_at: 'desc' }
    })

    res.json(proposals)

  } catch (err) {
    next(err)
  }
}

// ─── ACCEPT PROPOSAL ──────────────────────────────────────
const acceptProposal = async (req, res, next) => {
  try {
    const { id } = req.params

    const proposal = await prisma.proposal.findUnique({
      where: { proposal_id: parseInt(id) },
      include: { project: true }
    })
    if (!proposal) return res.status(404).json({ error: 'Proposal not found.' })

    if (proposal.project.posted_by !== req.user.user_id) {
      return res.status(403).json({ error: 'Only the project owner can accept proposals.' })
    }

    await prisma.proposal.update({
      where: { proposal_id: parseInt(id) },
      data: { status: 'accepted' }
    })

    const rivalProposals = await prisma.proposal.findMany({
      where: {
        project_id: proposal.project_id,
        proposal_id: { not: parseInt(id) },
        status: 'pending',
      }
    })

    await prisma.proposal.updateMany({
      where: {
        project_id: proposal.project_id,
        proposal_id: { not: parseInt(id) }
      },
      data: { status: 'rejected' }
    })

    const contract = await prisma.contract.create({
      data: {
        project_id: proposal.project_id,
        proposal_id: parseInt(id),
        client_id: proposal.project.posted_by,
        freelancer_id: proposal.freelancer_id,
        agreed_amount: proposal.proposed_amount,
        start_date: new Date(),
        end_date: proposal.project.deadline,
        status: 'active',
      }
    })

    await prisma.project.update({
      where: { project_id: proposal.project_id },
      data: { status: 'in_progress' }
    })

    await createNotification(
      proposal.freelancer_id,
      'proposal_accepted',
      'Your proposal was accepted. A contract has been created.',
      contract.contract_id,
      'contract'
    )
    for (const rival of rivalProposals) {
      await createNotification(
        rival.freelancer_id,
        'proposal_rejected',
        'Your proposal was not selected for this project.',
        rival.proposal_id,
        'proposal'
      )
    }

    res.json({ message: 'Proposal accepted. Contract created.', contract })

  } catch (err) {
    next(err)
  }
}

// ─── REJECT PROPOSAL ──────────────────────────────────────
const rejectProposal = async (req, res, next) => {
  try {
    const { id } = req.params

    const proposal = await prisma.proposal.findUnique({
      where: { proposal_id: parseInt(id) },
      include: { project: true }
    })
    if (!proposal) return res.status(404).json({ error: 'Proposal not found.' })

    if (proposal.project.posted_by !== req.user.user_id) {
      return res.status(403).json({ error: 'Only the project owner can reject proposals.' })
    }

    await prisma.proposal.update({
      where: { proposal_id: parseInt(id) },
      data: { status: 'rejected' }
    })

    await createNotification(
      proposal.freelancer_id,
      'proposal_rejected',
      'Your proposal was not selected for this project.',
      proposal.proposal_id,
      'proposal'
    )

    res.json({ message: 'Proposal rejected.' })

  } catch (err) {
    next(err)
  }
}

// ─── WITHDRAW PROPOSAL ────────────────────────────────────
const withdrawProposal = async (req, res, next) => {
  try {
    const { id } = req.params

    const proposal = await prisma.proposal.findUnique({
      where: { proposal_id: parseInt(id) }
    })
    if (!proposal) return res.status(404).json({ error: 'Proposal not found.' })

    if (proposal.freelancer_id !== req.user.user_id) {
      return res.status(403).json({ error: 'You can only withdraw your own proposals.' })
    }

    if (proposal.status !== 'pending') {
      return res.status(400).json({ error: 'Only pending proposals can be withdrawn.' })
    }

    await prisma.proposal.update({
      where: { proposal_id: parseInt(id) },
      data: { status: 'withdrawn' }
    })

    res.json({ message: 'Proposal withdrawn.' })

  } catch (err) {
    next(err)
  }
}

export { submitProposal, getProjectProposals, getMyProposals, acceptProposal, rejectProposal, withdrawProposal }