const express = require('express')
const Hub = require('../models/Hub')
const hubCache = require('../services/hubCache')
const authGuard = require('../middleware/authGuard')
const authorize = require('../middleware/authorize')
const asyncHandler = require('../middleware/asyncHandler')
const router = express.Router()
const CACHE_KEY = 'hubs:all'

router.get('/', asyncHandler(async (req, res) => {
  const cachedHubs = hubCache.get(CACHE_KEY)
  if (cachedHubs !== undefined) {
    res.set('X-Cache', 'HIT')
    return res.status(200).json({ success: true, hubs: cachedHubs })
  }
  const hubs = await Hub.find().sort({ city: 1, name: 1 }).lean()
  hubCache.set(CACHE_KEY, hubs, 60)
  res.set('X-Cache', 'MISS')
  return res.status(200).json({ success: true, hubs })
}))

router.patch('/:id', authGuard, authorize('agent'), asyncHandler(async (req, res) => {
  const hub = await Hub.findById(req.params.id)
  if (!hub) return res.status(404).json({ success: false, message: 'Hub not found' })
  hub.isOperational = !hub.isOperational
  await hub.save()
  hubCache.del(CACHE_KEY)
  return res.status(200).json({ success: true, hub })
}))

module.exports = router
