import prisma from '../config/prisma.js'

// ─── GET MY NOTIFICATIONS ─────────────────────────────────
const getNotifications = async (req, res, next) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { user_id: req.user.user_id },
      orderBy: { created_at: 'desc' },
      take: 50,
    })

    res.json(notifications)

  } catch (err) {
    next(err)
  }
}

// ─── MARK AS READ ─────────────────────────────────────────
const markAsRead = async (req, res, next) => {
  try {
    const { id } = req.params

    const notification = await prisma.notification.findUnique({
      where: { notification_id: parseInt(id) }
    })
    if (!notification) return res.status(404).json({ error: 'Notification not found.' })

    if (notification.user_id !== req.user.user_id) {
      return res.status(403).json({ error: 'Not your notification.' })
    }

    await prisma.notification.update({
      where: { notification_id: parseInt(id) },
      data: { is_read: true }
    })

    res.json({ message: 'Marked as read.' })

  } catch (err) {
    next(err)
  }
}

// ─── MARK ALL AS READ ─────────────────────────────────────
const markAllAsRead = async (req, res, next) => {
  try {
    await prisma.notification.updateMany({
      where: { user_id: req.user.user_id, is_read: false },
      data: { is_read: true }
    })

    res.json({ message: 'All notifications marked as read.' })

  } catch (err) {
    next(err)
  }
}

// ─── GET UNREAD COUNT ─────────────────────────────────────
const getUnreadCount = async (req, res, next) => {
  try {
    const count = await prisma.notification.count({
      where: { user_id: req.user.user_id, is_read: false }
    })

    res.json({ unread: count })

  } catch (err) {
    next(err)
  }
}

// ─── CREATE NOTIFICATION (internal helper) ────────────────
const createNotification = async (user_id, type, message, reference_id = null, reference_type = null) => {
  await prisma.notification.create({
    data: {
      user_id,
      type,
      message,
      reference_id,
      reference_type,
    }
  })
}

export { getNotifications, markAsRead, markAllAsRead, getUnreadCount, createNotification }