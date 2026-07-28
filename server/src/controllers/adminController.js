import prisma from '../config/prisma.js'

// ─── GET ALL USERS ────────────────────────────────────────
const getAllUsers = async (req, res, next) => {
  try {
    const { status, role } = req.query

    const users = await prisma.user.findMany({
      where: {
        ...(status && { status }),
        ...(role && { role }),
      },
      select: {
        user_id: true,
        reg_no: true,
        full_name: true,
        email: true,
        role: true,
        status: true,
        created_at: true,
        student_profile: true,
        teacher_profile: true,
        industry_profile: true,
      },
      orderBy: { created_at: 'desc' }
    })

    res.json(users)

  } catch (err) {
    next(err)
  }
}

// ─── VERIFY USER ──────────────────────────────────────────
const verifyUser = async (req, res, next) => {
  try {
    const { id } = req.params

    const user = await prisma.user.findUnique({ where: { user_id: parseInt(id) } })
    if (!user) return res.status(404).json({ error: 'User not found.' })

    await prisma.user.update({
      where: { user_id: parseInt(id) },
      data: { status: 'active' }
    })

    // If industry user, assign reg_no
    if (user.role === 'industry' && user.reg_no.startsWith('PENDING')) {
      const { generateIndustryRegNo } = await import('../helpers/generateRegNo.js')
      const reg_no = await generateIndustryRegNo()
      await prisma.user.update({
        where: { user_id: parseInt(id) },
        data: { reg_no }
      })
    }

    await prisma.adminLog.create({
      data: {
        admin_id: req.user.user_id,
        action: 'user_verified',
        target_type: 'user',
        target_id: parseInt(id),
      }
    })

    res.json({ message: 'User verified and activated.' })

  } catch (err) {
    next(err)
  }
}

// ─── SUSPEND USER ─────────────────────────────────────────
const suspendUser = async (req, res, next) => {
  try {
    const { id } = req.params
    const { reason } = req.body

    const user = await prisma.user.findUnique({ where: { user_id: parseInt(id) } })
    if (!user) return res.status(404).json({ error: 'User not found.' })

    await prisma.user.update({
      where: { user_id: parseInt(id) },
      data: { status: 'suspended' }
    })

    await prisma.adminLog.create({
      data: {
        admin_id: req.user.user_id,
        action: 'user_suspended',
        target_type: 'user',
        target_id: parseInt(id),
        notes: reason || null,
      }
    })

    res.json({ message: 'User suspended.' })

  } catch (err) {
    next(err)
  }
}

// ─── REJECT USER ──────────────────────────────────────────
const rejectUser = async (req, res, next) => {
  try {
    const { id } = req.params
    const { reason } = req.body

    await prisma.user.update({
      where: { user_id: parseInt(id) },
      data: { status: 'rejected' }
    })

    await prisma.adminLog.create({
      data: {
        admin_id: req.user.user_id,
        action: 'user_rejected',
        target_type: 'user',
        target_id: parseInt(id),
        notes: reason || null,
      }
    })

    res.json({ message: 'User rejected.' })

  } catch (err) {
    next(err)
  }
}

// ─── ISSUE FLAG ───────────────────────────────────────────
const issueFlag = async (req, res, next) => {
  try {
    const { user_id, flag_type, reason, expires_at } = req.body

    const user = await prisma.user.findUnique({ where: { user_id: parseInt(user_id) } })
    if (!user) return res.status(404).json({ error: 'User not found.' })

    const flag = await prisma.flag.create({
      data: {
        user_id: parseInt(user_id),
        flag_type,
        reason,
        issued_by: req.user.user_id,
        expires_at: expires_at ? new Date(expires_at) : null,
        is_active: true,
      }
    })

    await prisma.adminLog.create({
      data: {
        admin_id: req.user.user_id,
        action: 'flag_issued',
        target_type: 'user',
        target_id: parseInt(user_id),
        notes: `${flag_type} flag: ${reason}`,
      }
    })

    res.status(201).json({ message: `${flag_type} flag issued.`, flag })

  } catch (err) {
    next(err)
  }
}

// ─── GET PENDING VERIFICATIONS ────────────────────────────
const getPendingVerifications = async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      where: { status: 'pending' },
      select: {
        user_id: true,
        reg_no: true,
        full_name: true,
        email: true,
        role: true,
        created_at: true,
        student_profile: true,
        teacher_profile: true,
        industry_profile: true,
        verification_documents: true,
      },
      orderBy: { created_at: 'asc' }
    })

    res.json(users)

  } catch (err) {
    next(err)
  }
}

// ─── GET ADMIN LOGS ───────────────────────────────────────
const getAdminLogs = async (req, res, next) => {
  try {
    const logs = await prisma.adminLog.findMany({
      include: {
        admin: { select: { full_name: true, reg_no: true } }
      },
      orderBy: { performed_at: 'desc' },
      take: 100,
    })

    res.json(logs)

  } catch (err) {
    next(err)
  }
}

// ─── GET PLATFORM STATS ───────────────────────────────────
const getPlatformStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      pendingUsers,
      totalProjects,
      openProjects,
      totalContracts,
      activeContracts,
      totalDisputes,
      openDisputes,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { status: 'pending' } }),
      prisma.project.count(),
      prisma.project.count({ where: { status: 'open' } }),
      prisma.contract.count(),
      prisma.contract.count({ where: { status: 'active' } }),
      prisma.dispute.count(),
      prisma.dispute.count({ where: { status: 'open' } }),
    ])

    res.json({
      users: { total: totalUsers, pending: pendingUsers },
      projects: { total: totalProjects, open: openProjects },
      contracts: { total: totalContracts, active: activeContracts },
      disputes: { total: totalDisputes, open: openDisputes },
    })

  } catch (err) {
    next(err)
  }
}

export { getAllUsers, verifyUser, suspendUser, rejectUser, issueFlag, getPendingVerifications, getAdminLogs, getPlatformStats }