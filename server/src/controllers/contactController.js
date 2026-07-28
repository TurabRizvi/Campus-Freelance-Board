import prisma from '../config/prisma.js'

// ─── SUBMIT CONTACT MESSAGE (public — no auth) ────────────
const submitContactMessage = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: 'Name, email, subject, and message are all required.' })
    }

    const contact = await prisma.contactMessage.create({
      data: { name, email, subject, message }
    })

    res.status(201).json({
      message: "Thanks for reaching out — we'll get back to you soon.",
      contact_id: contact.contact_id
    })

  } catch (err) {
    next(err)
  }
}

// ─── GET ALL CONTACT MESSAGES (admin) ─────────────────────
const getAllContactMessages = async (req, res, next) => {
  try {
    const { status } = req.query

    const messages = await prisma.contactMessage.findMany({
      where: { ...(status && { status }) },
      include: {
        resolver: { select: { user_id: true, full_name: true } }
      },
      orderBy: { created_at: 'desc' }
    })

    res.json(messages)

  } catch (err) {
    next(err)
  }
}

// ─── GET SINGLE CONTACT MESSAGE (admin) ───────────────────
const getContactMessage = async (req, res, next) => {
  try {
    const { id } = req.params

    const contact = await prisma.contactMessage.findUnique({
      where: { contact_id: parseInt(id) },
      include: { resolver: { select: { user_id: true, full_name: true } } }
    })
    if (!contact) return res.status(404).json({ error: 'Message not found.' })

    // Opening a "new" message auto-marks it "read" — standard inbox behavior
    if (contact.status === 'new') {
      await prisma.contactMessage.update({
        where: { contact_id: parseInt(id) },
        data: { status: 'read' }
      })
      contact.status = 'read'
    }

    res.json(contact)

  } catch (err) {
    next(err)
  }
}

// ─── RESOLVE CONTACT MESSAGE (admin) ──────────────────────
const resolveContactMessage = async (req, res, next) => {
  try {
    const { id } = req.params

    const contact = await prisma.contactMessage.findUnique({
      where: { contact_id: parseInt(id) }
    })
    if (!contact) return res.status(404).json({ error: 'Message not found.' })

    const updated = await prisma.contactMessage.update({
      where: { contact_id: parseInt(id) },
      data: {
        status: 'resolved',
        resolved_by: req.user.user_id,
        resolved_at: new Date(),
      }
    })

    await prisma.adminLog.create({
      data: {
        admin_id: req.user.user_id,
        action: 'contact_resolved',
        target_type: 'contact_message',
        target_id: parseInt(id),
      }
    })

    res.json({ message: 'Marked as resolved.', contact: updated })

  } catch (err) {
    next(err)
  }
}

export { submitContactMessage, getAllContactMessages, getContactMessage, resolveContactMessage }