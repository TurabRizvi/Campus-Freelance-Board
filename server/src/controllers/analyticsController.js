import prisma from '../config/prisma.js'

// ─── PLATFORM OVERVIEW ────────────────────────────────────
const getPlatformOverview = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalStudents,
      totalTeachers,
      totalIndustry,
      pendingUsers,
      totalProjects,
      openProjects,
      completedProjects,
      totalContracts,
      activeContracts,
      completedContracts,
      totalProposals,
      totalReviews,
      totalDisputes,
      openDisputes,
      totalCertifications,
      approvedCertifications,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: 'student' } }),
      prisma.user.count({ where: { role: 'teacher' } }),
      prisma.user.count({ where: { role: 'industry' } }),
      prisma.user.count({ where: { status: 'pending' } }),
      prisma.project.count(),
      prisma.project.count({ where: { status: 'open' } }),
      prisma.project.count({ where: { status: 'completed' } }),
      prisma.contract.count(),
      prisma.contract.count({ where: { status: 'active' } }),
      prisma.contract.count({ where: { status: 'completed' } }),
      prisma.proposal.count(),
      prisma.review.count(),
      prisma.dispute.count(),
      prisma.dispute.count({ where: { status: 'open' } }),
      prisma.certification.count(),
      prisma.certification.count({ where: { status: 'approved' } }),
    ])

    res.json({
      users: {
        total: totalUsers,
        students: totalStudents,
        teachers: totalTeachers,
        industry: totalIndustry,
        pending: pendingUsers,
      },
      projects: {
        total: totalProjects,
        open: openProjects,
        completed: completedProjects,
      },
      contracts: {
        total: totalContracts,
        active: activeContracts,
        completed: completedContracts,
      },
      proposals: { total: totalProposals },
      reviews: { total: totalReviews },
      disputes: { total: totalDisputes, open: openDisputes },
      certifications: {
        total: totalCertifications,
        approved: approvedCertifications,
      },
    })

  } catch (err) {
    next(err)
  }
}

// ─── TOP FREELANCERS ──────────────────────────────────────
const getTopFreelancers = async (req, res, next) => {
  try {
    const freelancers = await prisma.reputationScore.findMany({
      orderBy: { weighted_score: 'desc' },
      take: 10,
      include: {
        user: {
          select: {
            user_id: true,
            full_name: true,
            reg_no: true,
            student_profile: { select: { department: true } },
            freelancer_skills: { include: { skill: true }, take: 3 },
          }
        }
      }
    })

    res.json(freelancers)

  } catch (err) {
    next(err)
  }
}

// ─── RECENT ACTIVITY ──────────────────────────────────────
const getRecentActivity = async (req, res, next) => {
  try {
    const [recentProjects, recentContracts, recentUsers] = await Promise.all([
      prisma.project.findMany({
        take: 5,
        orderBy: { created_at: 'desc' },
        select: { project_id: true, title: true, status: true, flag: true, created_at: true }
      }),
      prisma.contract.findMany({
        take: 5,
        orderBy: { created_at: 'desc' },
        include: {
          project: { select: { title: true } },
          freelancer: { select: { full_name: true } },
        }
      }),
      prisma.user.findMany({
        take: 5,
        orderBy: { created_at: 'desc' },
        select: { user_id: true, full_name: true, role: true, status: true, created_at: true }
      }),
    ])

    res.json({ recentProjects, recentContracts, recentUsers })

  } catch (err) {
    next(err)
  }
}

export { getPlatformOverview, getTopFreelancers, getRecentActivity }