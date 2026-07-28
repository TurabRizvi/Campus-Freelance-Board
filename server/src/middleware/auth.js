import jwt from 'jsonwebtoken'

const auth = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]

    if (!token) {
      return res.status(401).json({ error: 'Access denied. No token provided.' })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = decoded
    next()
  } catch (err) {
    res.status(401).json({ error: 'Invalid or expired token.' })
  }
}

// Same as auth(), but never rejects — just populates req.user if a valid
// token is present, and moves on either way. Used for routes that behave
// differently for logged-in vs anonymous users without requiring login
// (e.g. browsing projects — certified freelancers see more than guests,
// but guests can still browse).
const optionalAuth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return next()

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET)
  } catch (err) {
    // invalid/expired token on an optional route — just proceed as a guest
  }
  next()
}

export default auth
export { optionalAuth }