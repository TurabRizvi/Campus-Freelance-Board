import upload from '../config/multer.js'

// Wraps the shared multer instance and sets which uploads/ subfolder a
// file should land in before multer's storage.destination() reads it.
const uploadTo = (folderName) => (req, res, next) => {
  req.uploadFolder = `uploads/${folderName}`
  upload.single('file')(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message })
    next()
  })
}

export default uploadTo