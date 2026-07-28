import prisma from '../config/prisma.js'
import { hashPassword, comparePassword } from '../helpers/hashPassword.js'
import { generateIndustryRegNo } from '../helpers/generateRegNo.js'
import jwt from 'jsonwebtoken'

// ─── REGISTER ─────────────────────────────────────────────
const register = async (req, res, next) => {
  try {
    const { reg_no, full_name, email, password, role, department, semester, designation, company_name, company_email, industry_type, company_website, company_address } = req.body

    // Check if email already exists
    const existingEmail = await prisma.user.findUnique({ where: { email } })
    if (existingEmail) {
      return res.status(400).json({ error: 'Email already registered.' })
    }

    // For students and teachers check reg_no uniqueness
    if (role === 'student' || role === 'teacher') {
      const existingRegNo = await prisma.user.findUnique({ where: { reg_no } })
      if (existingRegNo) {
        return res.status(400).json({ error: 'Registration number already exists.' })
      }
    }

    const password_hash = await hashPassword(password)

    // Industry reg_no is auto-generated
    const finalRegNo = role === 'industry' ? await generateIndustryRegNo() : reg_no

    // Create base user
    const user = await prisma.user.create({
      data: {
        reg_no: finalRegNo,
        full_name,
        email,
        password_hash,
        role,
        status: 'pending'
      }
    })

    // Create role-specific profile
    if (role === 'student') {
      await prisma.studentProfile.create({
        data: {
          user_id: user.user_id,
          department,
          semester: parseInt(semester),
          can_freelance: true,
          can_post_projects: true
        }
      })
    } else if (role === 'teacher') {
      await prisma.teacherProfile.create({
        data: {
          user_id: user.user_id,
          department,
          designation
        }
      })
    } else if (role === 'industry') {
      await prisma.industryProfile.create({
        data: {
          user_id: user.user_id,
          company_name,
          company_email,
          industry_type,
          company_website: company_website || null,
          company_address
        }
      })
    }

    res.status(201).json({
      message: 'Registration successful. Your account is pending admin verification.',
      user_id: user.user_id,
      reg_no: finalRegNo
    })

  } catch (err) {
    next(err)
  }
}

// ─── LOGIN ────────────────────────────────────────────────
const login = async (req, res, next) => {
  try {
    const { reg_no, password } = req.body

    // Find user
    const user = await prisma.user.findUnique({ where: { reg_no } })
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials.' })
    }

    // Check status
    if (user.status === 'pending') {
      return res.status(403).json({ error: 'Your account is pending admin verification.' })
    }
    if (user.status === 'rejected') {
      return res.status(403).json({ error: 'Your account has been rejected.' })
    }
    if (user.status === 'suspended') {
      return res.status(403).json({ error: 'Your account has been suspended.' })
    }

    // Verify password
    const isMatch = await comparePassword(password, user.password_hash)
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid credentials.' })
    }

    // Generate token
    const token = jwt.sign(
      { user_id: user.user_id, role: user.role, reg_no: user.reg_no },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    res.json({
      message: 'Login successful.',
      token,
      user: {
        user_id: user.user_id,
        reg_no: user.reg_no,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        status: user.status
      }
    })

  } catch (err) {
    next(err)
  }
}

// ─── LOGOUT ───────────────────────────────────────────────
const logout = (req, res) => {
  res.json({ message: 'Logged out successfully.' })
}

export { register, login, logout }