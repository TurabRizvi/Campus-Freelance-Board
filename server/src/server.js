import express from 'express'
import helmet from 'helmet'
import morgan from 'morgan'
import dotenv from 'dotenv'
import cors from 'cors'

import corsOptions from './config/cors.js'
import logger from './middleware/logger.js'
import sanitize from './middleware/sanitize.js'
import errorHandler from './middleware/errorHandler.js'
import { globalLimiter, authLimiter } from './middleware/rateLimit.js'
import authRoutes from './routes/authRoutes.js'
import userRoutes from './routes/userRoutes.js'
import projectRoutes from './routes/projectRoutes.js'
import proposalRoutes from './routes/proposalRoutes.js'
import contractRoutes from './routes/contractRoutes.js'
import certificationRoutes from './routes/certificationRoutes.js'
import reviewRoutes from './routes/reviewRoutes.js'
import disputeRoutes from './routes/disputeRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import messageRoutes from './routes/messageRoutes.js'
import notificationRoutes from './routes/notificationRoutes.js'
import analyticsRoutes from './routes/analyticsRoutes.js'
import contactRoutes from './routes/contactRoutes.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

app.use(helmet())
app.use(morgan('dev'))
app.use(logger)
app.use(cors(corsOptions))
app.use(globalLimiter)
app.use(sanitize)
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use('/uploads', express.static('uploads'))

app.use('/api/auth', authLimiter, authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/projects', projectRoutes)
app.use('/api/proposals', proposalRoutes)
app.use('/api/contracts', contractRoutes)
app.use('/api/certifications', certificationRoutes)
app.use('/api/reviews', reviewRoutes)
app.use('/api/disputes', disputeRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/messages', messageRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/analytics', analyticsRoutes)
app.use('/api/contact', contactRoutes)

app.get('/', (req, res) => {
  res.json({ message: 'Campus Freelance Board API is running.' })
})

app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})

export default app