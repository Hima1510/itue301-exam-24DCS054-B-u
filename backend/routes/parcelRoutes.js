const express = require('express')
const { randomInt } = require('crypto')
const Parcel = require('../models/Parcel')
const Hub = require('../models/Hub')
const Customer = require('../models/Customer')
const parcelEvents = require('../events/parcelEvents')
const authGuard = require('../middleware/authGuard')
const authorize = require('../middleware/authorize')
const validateParcel = require('../middleware/validateParcel')
const asyncHandler = require('../middleware/asyncHandler')
const router = express.Router()
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered']

router.post('/', authGuard, authorize('customer'), validateParcel, asyncHandler(async (req, res) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body
  if (!originHubId) return res.status(400).json({ success: false, message: 'originHubId is required' })
  const hub = await Hub.findById(originHubId)
  if (!hub || !hub.isOperational) return res.status(400).json({ success: false, message: 'Origin hub does not exist or is not operational' })
  const customer = await Customer.findById(req.user.id).select('email')
  if (!customer) return res.status(401).json({ success: false, message: 'Customer account no longer exists' })
  const charge = Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1))
  const parcel = await Parcel.create({
    trackingId: `SP${Date.now()}${randomInt(1000, 10000)}`,
    customerId: req.user.id,
    originHubId: hub.id,
    destinationCity: destinationCity.trim(),
    weightKg,
    serviceType,
    charge,
    status: 'booked'
  })
  parcelEvents.emit('parcel-booked', {
    trackingId: parcel.trackingId,
    destinationCity: parcel.destinationCity,
    customerEmail: customer.email
  })
  const populatedParcel = await parcel.populate('originHubId', 'name city')
  return res.status(201).json({ success: true, parcel: populatedParcel })
}))

router.get('/my', authGuard, authorize('customer'), asyncHandler(async (req, res) => {
  const parcels = await Parcel.find({ customerId: req.user.id })
    .sort({ createdAt: -1 })
    .populate('originHubId', 'name city')
  return res.status(200).json({ success: true, parcels })
}))

router.patch('/:id/cancel', authGuard, asyncHandler(async (req, res) => {
  const parcel = await Parcel.findById(req.params.id)
  if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' })
  if (String(parcel.customerId) !== req.user.id) {
    return res.status(403).json({ success: false, message: 'You can only cancel your own parcels' })
  }
  if (parcel.status !== 'booked') {
    return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled' })
  }
  parcel.status = 'cancelled'
  await parcel.save()
  return res.status(200).json({ success: true, parcel })
}))

router.patch('/:id/status', authGuard, authorize('agent'), asyncHandler(async (req, res) => {
  const parcel = await Parcel.findById(req.params.id)
  if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' })
  const currentIndex = FLOW.indexOf(parcel.status)
  const nextIndex = FLOW.indexOf(req.body?.status)
  if (currentIndex < 0 || nextIndex !== currentIndex + 1) {
    return res.status(400).json({ success: false, message: 'Parcel status must advance exactly one step' })
  }
  parcel.status = FLOW[nextIndex]
  await parcel.save()
  return res.status(200).json({ success: true, parcel })
}))

module.exports = router
