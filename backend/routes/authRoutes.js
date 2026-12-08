const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const Customer = require('../models/Customer')
const asyncHandler = require('../middleware/asyncHandler')
const router = express.Router()

router.post('/register', asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body || {}
  if (typeof name !== 'string' || !name.trim() || typeof email !== 'string' || !email.trim() || typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ success: false, message: 'name, valid email, and password (at least 8 characters) are required' })
  }
  const passwordHash = await bcrypt.hash(password, 12)
  const customer = await Customer.create({ name: name.trim(), email: email.trim().toLowerCase(), password: passwordHash, phone, role: 'customer' })
  return res.status(201).json({ success: true, customer: { id: customer.id, name: customer.name, email: customer.email, role: customer.role } })
}))

router.post('/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body || {}
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ success: false, message: 'Email and password are required' })
  }
  const customer = await Customer.findOne({ email: email.trim().toLowerCase() }).select('+password')
  if (!customer || !(await bcrypt.compare(password, customer.password))) {
    return res.status(401).json({ success: false, message: 'Email or password is incorrect' })
  }
  const token = jwt.sign({ id: customer.id, role: customer.role }, process.env.JWT_SECRET, { expiresIn: '1h' })
  return res.status(200).json({ success: true, customer: { id: customer.id, name: customer.name, email: customer.email, role: customer.role }, token, role: customer.role })
}))

module.exports = router