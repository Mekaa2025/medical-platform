export function notFound(req, res) {
  res.status(404).json({ message: 'The requested resource was not found.' })
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)
  const status = error.status || (error.name === 'MulterError' ? 400 : 500)
  if (status >= 500) console.error(error)
  res.status(status).json({
    message: status >= 500 ? 'Something went wrong. Please try again.' : error.message,
    ...(process.env.NODE_ENV !== 'production' && status >= 500 ? { detail: error.message } : {}),
  })
}
