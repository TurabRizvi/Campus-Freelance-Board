const errorHandler = (err, req, res, next) => {
  console.error(`[ERROR] ${err.message}`)
  console.error(err.stack)

  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  })
}

export default errorHandler