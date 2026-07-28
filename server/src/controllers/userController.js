import prisma from '../config/prisma.js'

// ─── GET USER PROFILE ─────────────────────────────────────
const getUserProfile = async (req, res, next) => {
  try {
    const { id } = req.params

    const user = await prisma.user.findUnique({
      where: { user_id: parseInt(id) },
      select: {
        user_id: true,
        reg_no: true,
        full_name: true,
        email: true,
        role: true,
        status: true,
        profile_photo: true,
        created_at: true,
        student_profile: true,
        teacher_profile: true,
        industry_profile: true,
        reputation_score: true,
        certifications: {
          where: { status: 'approved' }
        },
        freelancer_skills: {
          include: { skill: true }
        }
      }
    })

    if (!user) {
      return res.status(404).json({ error: 'User not found.' })
    }

    res.json(user)

  } catch (err) {
    next(err)
  }
}

// ─── UPDATE USER PROFILE ──────────────────────────────────
const updateUserProfile = async (req, res, next) => {
  try {
    const { id } = req.params
    const requestingUser = req.user

    if (requestingUser.user_id !== parseInt(id) && requestingUser.role !== 'admin') {
      return res.status(403).json({ error: 'You can only update your own profile.' })
    }

    const { full_name, profile_photo, bio, portfolio_link, department, semester, designation, company_name, company_email, industry_type, company_website, company_address } = req.body

    const user = await prisma.user.findUnique({
      where: { user_id: parseInt(id) }
    })

    if (!user) {
      return res.status(404).json({ error: 'User not found.' })
    }

    // Update base user
    await prisma.user.update({
      where: { user_id: parseInt(id) },
      data: {
        ...(full_name && { full_name }),
        ...(profile_photo && { profile_photo })
      }
    })

    // Update role specific profile
    if (user.role === 'student') {
      await prisma.studentProfile.update({
        where: { user_id: parseInt(id) },
        data: {
          ...(bio && { bio }),
          ...(portfolio_link && { portfolio_link }),
          ...(department && { department }),
          ...(semester && { semester: parseInt(semester) })
        }
      })
    } else if (user.role === 'teacher') {
      await prisma.teacherProfile.update({
        where: { user_id: parseInt(id) },
        data: {
          ...(bio && { bio }),
          ...(department && { department }),
          ...(designation && { designation })
        }
      })
    } else if (user.role === 'industry') {
      await prisma.industryProfile.update({
        where: { user_id: parseInt(id) },
        data: {
          ...(company_name && { company_name }),
          ...(company_email && { company_email }),
          ...(industry_type && { industry_type }),
          ...(company_website && { company_website }),
          ...(company_address && { company_address })
        }
      })
    }

    res.json({ message: 'Profile updated successfully.' })

  } catch (err) {
    next(err)
  }
}

// ─── GET ALL USERS (admin only) ───────────────────────────
const getAllUsers = async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        user_id: true,
        reg_no: true,
        full_name: true,
        email: true,
        role: true,
        status: true,
        created_at: true
      },
      orderBy: { created_at: 'desc' }
    })

    res.json(users)

  } catch (err) {
    next(err)
  }
}

// ─── DIRECTORY (any authenticated user — browse all registered users) ──
const getDirectory = async (req, res, next) => {
  try {
    const { role } = req.query

    const users = await prisma.user.findMany({
      where: {
        status: 'active',
        user_id: { not: req.user.user_id },
        ...(role && { role }),
      },
      select: {
        user_id: true,
        full_name: true,
        reg_no: true,
        role: true,
        profile_photo: true,
      },
      orderBy: { full_name: 'asc' },
    })

    res.json(users)

  } catch (err) {
    next(err)
  }
}

// ─── SEARCH USERS (any authenticated user — for starting a chat) ──
const searchUsers = async (req, res, next) => {
  try {
    const { q } = req.query
    if (!q || q.trim().length < 2) {
      return res.json([])
    }

    const users = await prisma.user.findMany({
      where: {
        status: 'active',
        user_id: { not: req.user.user_id },
        OR: [
          { full_name: { contains: q, mode: 'insensitive' } },
          { reg_no: { contains: q, mode: 'insensitive' } },
        ],
      },
      select: {
        user_id: true,
        full_name: true,
        reg_no: true,
        role: true,
        profile_photo: true,
      },
      take: 15,
    })

    res.json(users)

  } catch (err) {
    next(err)
  }
}

export { getUserProfile, updateUserProfile, getAllUsers, searchUsers, getDirectory }