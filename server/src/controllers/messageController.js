import prisma from '../config/prisma.js'

// ─── SEND MESSAGE ─────────────────────────────────────────
const sendMessage = async (req, res, next) => {
  try {
    const { receiver_id, content, contract_id } = req.body
    const sender_id = req.user.user_id

    if (sender_id === parseInt(receiver_id)) {
      return res.status(400).json({ error: 'You cannot message yourself.' })
    }

    const receiver = await prisma.user.findUnique({
      where: { user_id: parseInt(receiver_id) }
    })
    if (!receiver) return res.status(404).json({ error: 'Receiver not found.' })

    const message = await prisma.message.create({
      data: {
        sender_id,
        receiver_id: parseInt(receiver_id),
        content,
        contract_id: contract_id ? parseInt(contract_id) : null,
        is_read: false,
      },
      include: {
        sender: { select: { user_id: true, full_name: true, reg_no: true } },
        receiver: { select: { user_id: true, full_name: true, reg_no: true } },
      }
    })

    res.status(201).json({ message: 'Message sent.', data: message })

  } catch (err) {
    next(err)
  }
}

// ─── DELETE MESSAGE (own sent message only) ───────────────
const deleteMessage = async (req, res, next) => {
  try {
    const { id } = req.params

    const msg = await prisma.message.findUnique({ where: { message_id: parseInt(id) } })
    if (!msg) return res.status(404).json({ error: 'Message not found.' })

    if (msg.sender_id !== req.user.user_id) {
      return res.status(403).json({ error: 'You can only delete messages you sent.' })
    }

    await prisma.message.delete({ where: { message_id: parseInt(id) } })
    res.json({ message: 'Message deleted.' })

  } catch (err) {
    next(err)
  }
}

// ─── GET CONVERSATION ─────────────────────────────────────
const getConversation = async (req, res, next) => {
  try {
    const { userId } = req.params
    const current_user = req.user.user_id

    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { sender_id: current_user, receiver_id: parseInt(userId) },
          { sender_id: parseInt(userId), receiver_id: current_user },
        ]
      },
      include: {
        sender: { select: { user_id: true, full_name: true } },
      },
      orderBy: { sent_at: 'asc' }
    })

    // Mark messages as read
    await prisma.message.updateMany({
      where: {
        sender_id: parseInt(userId),
        receiver_id: current_user,
        is_read: false,
      },
      data: { is_read: true }
    })

    res.json(messages)

  } catch (err) {
    next(err)
  }
}

// ─── GET INBOX ────────────────────────────────────────────
const getInbox = async (req, res, next) => {
  try {
    const user_id = req.user.user_id

    // Get latest message per conversation
    const messages = await prisma.message.findMany({
      where: {
        OR: [{ sender_id: user_id }, { receiver_id: user_id }]
      },
      include: {
        sender: { select: { user_id: true, full_name: true, reg_no: true } },
        receiver: { select: { user_id: true, full_name: true, reg_no: true } },
      },
      orderBy: { sent_at: 'desc' }
    })

    // Get unique conversations
    const seen = new Set()
    const conversations = messages.filter(m => {
      const key = [m.sender_id, m.receiver_id].sort().join('-')
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })

    res.json(conversations)

  } catch (err) {
    next(err)
  }
}

// ─── GET UNREAD COUNT ─────────────────────────────────────
const getUnreadCount = async (req, res, next) => {
  try {
    const count = await prisma.message.count({
      where: { receiver_id: req.user.user_id, is_read: false }
    })

    res.json({ unread: count })

  } catch (err) {
    next(err)
  }
}

export { sendMessage, getConversation, getInbox, getUnreadCount, deleteMessage }