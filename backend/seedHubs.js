require('dotenv').config()
const mongoose = require('mongoose')
const connectDatabase = require('./config/db')
const Hub = require('./models/Hub')
const hubs = [
  { name: 'SwiftParcel Central', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { name: 'SwiftParcel West', city: 'Surat', pincode: '395003', isOperational: true },
  { name: 'SwiftParcel South', city: 'Vadodara', pincode: '390001', isOperational: false }
]
async function seed() {
  await connectDatabase()
  for (const hub of hubs) await Hub.updateOne({ name: hub.name, city: hub.city }, { $set: hub }, { upsert: true, runValidators: true })
  console.log(`[SEED] ${hubs.length} hubs available`)
}
seed().catch(error => { console.error('[SEED] Hub seeding failed:', error.message); process.exitCode = 1 }).finally(async () => mongoose.disconnect())
