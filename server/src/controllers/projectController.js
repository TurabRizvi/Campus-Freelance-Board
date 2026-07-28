import prisma from '../config/prisma.js'

// ─── CREATE PROJECT ───────────────────────────────────────
const createProject = async (req, res, next) => {
  try {
    const { title, description, budget_min, budget_max, deadline, skills } = req.body
    const posted_by = req.user.user_id

    let flag = 'blue' // default for students
    if (req.user.role === 'industry') {
      flag = 'red'
    } else if (req.user.role === 'teacher') {
      flag = 'orange'
    }

    // BR-04: Red-flagged (industry) projects are restricted to certified freelancers only
    const visibility = flag === 'red' ? 'restricted' : 'public'

    const project = await prisma.project.create({
      data: {
        posted_by,
        title,
        description,
        budget_min: parseFloat(budget_min),
        budget_max: parseFloat(budget_max),
        deadline: new Date(deadline),
        status: 'open',
        flag: flag,
        visibility: visibility,
      }
    })

    if (skills && skills.length > 0) {
      await prisma.projectSkill.createMany({
        data: skills.map((skill_id) => ({
          project_id: project.project_id,
          skill_id,
        }))
      })
    }

    res.status(201).json({ message: 'Project created successfully.', project })

  } catch (err) {
    next(err)
  }
}

// ─── GET ALL PROJECTS ─────────────────────────────────────
const getAllProjects = async (req, res, next) => {
  try {
    const { status, flag, search } = req.query
    const requestingUser = req.user

    let canSeeRestricted = false
    if (requestingUser) {
      if (requestingUser.role === 'admin') {
        canSeeRestricted = true
      } else {
        const approvedCertCount = await prisma.certification.count({
          where: { user_id: requestingUser.user_id, status: 'approved' }
        })
        canSeeRestricted = approvedCertCount > 0
      }
    }

    const projects = await prisma.project.findMany({
      where: {
        ...(status && { status }),
        // A project whose deadline has quietly passed shouldn't still
        // count as "open" just because nothing ever flipped its status.
        ...(status === 'open' && { deadline: { gte: new Date() } }),
        ...(flag && { flag }),
        visibility: canSeeRestricted ? undefined : 'public',
        ...(search && {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
          ]
        })
      },
      include: {
        poster: {
          select: { user_id: true, full_name: true, reg_no: true, role: true }
        },
        skills: { include: { skill: true } },
        _count: { select: { proposals: true } }
      },
      orderBy: { created_at: 'desc' }
    })

    res.json(projects)

  } catch (err) {
    next(err)
  }
}

// ─── GET SINGLE PROJECT ───────────────────────────────────
const getProject = async (req, res, next) => {
  try {
    const { id } = req.params

    const project = await prisma.project.findUnique({
      where: { project_id: parseInt(id) },
      include: {
        poster: {
          select: { user_id: true, full_name: true, reg_no: true, role: true, reputation_score: true }
        },
        skills: { include: { skill: true } },
        attachments: true,
        _count: { select: { proposals: true } }
      }
    })

    if (!project) return res.status(404).json({ error: 'Project not found.' })

    if (project.visibility === 'restricted' && req.user?.role !== 'admin' && project.posted_by !== req.user?.user_id) {
      const approvedCertCount = req.user
        ? await prisma.certification.count({ where: { user_id: req.user.user_id, status: 'approved' } })
        : 0
      if (approvedCertCount === 0) {
        return res.status(403).json({ error: 'This project is visible to certified freelancers only.' })
      }
    }

    res.json(project)

  } catch (err) {
    next(err)
  }
}

// ─── UPDATE PROJECT ───────────────────────────────────────
const updateProject = async (req, res, next) => {
  try {
    const { id } = req.params
    const { title, description, budget_min, budget_max, deadline, status } = req.body

    const project = await prisma.project.findUnique({ where: { project_id: parseInt(id) } })
    if (!project) return res.status(404).json({ error: 'Project not found.' })

    if (project.posted_by !== req.user.user_id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You can only update your own projects.' })
    }

    const updated = await prisma.project.update({
      where: { project_id: parseInt(id) },
      data: {
        ...(title && { title }),
        ...(description && { description }),
        ...(budget_min && { budget_min: parseFloat(budget_min) }),
        ...(budget_max && { budget_max: parseFloat(budget_max) }),
        ...(deadline && { deadline: new Date(deadline) }),
        ...(status && { status }),
      }
    })

    res.json({ message: 'Project updated successfully.', project: updated })

  } catch (err) {
    next(err)
  }
}

// ─── DELETE PROJECT ───────────────────────────────────────
const deleteProject = async (req, res, next) => {
  try {
    const { id } = req.params

    const project = await prisma.project.findUnique({
      where: { project_id: parseInt(id) },
      include: { _count: { select: { proposals: true } } }
    })
    if (!project) return res.status(404).json({ error: 'Project not found.' })

    if (project.posted_by !== req.user.user_id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You can only delete your own projects.' })
    }

    if (project._count.proposals > 0 && req.user.role !== 'admin') {
      return res.status(400).json({ error: "This project already has proposals and can't be deleted. You can still mark it as cancelled instead." })
    }

    await prisma.project.delete({ where: { project_id: parseInt(id) } })

    res.json({ message: 'Project deleted successfully.' })

  } catch (err) {
    next(err)
  }
}

// ─── GET MY PROJECTS ──────────────────────────────────────
const getMyProjects = async (req, res, next) => {
  try {
    const projects = await prisma.project.findMany({
      where: { posted_by: req.user.user_id },
      include: {
        skills: { include: { skill: true } },
        _count: { select: { proposals: true } }
      },
      orderBy: { created_at: 'desc' }
    })

    res.json(projects)

  } catch (err) {
    next(err)
  }
}

export { createProject, getAllProjects, getProject, updateProject, deleteProject, getMyProjects }