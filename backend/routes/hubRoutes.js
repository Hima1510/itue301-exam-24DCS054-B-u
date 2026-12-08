const express = require('express')
const Hub = require('../models/Hub')
const authGuard = require('../middleware/authGuard')
const authorize = require('../middleware/authorize')
const asyncHandler = require('../middleware/asyncHandler')
const router = express.Router()

router.get('/', asyncHandler(async (req, res) => {
  const hubs = await Hub.find().sort({ city: 1, name: 1 })
  res.status(200).json({ success: true, hubs })
}))

router.patch('/:id', authGuard, authorize('agent'), asyncHandler(async (req, res) => {
  const hub = await Hub.findById(req.params.id)
  if (!hub) return res.status(404).json({ success: false, message: 'Hub not found' })
  hub.isOperational = !hub.isOperational
  await hub.save()
  return res.status(200).json({ success: true, hub })
}))

module.exports = router