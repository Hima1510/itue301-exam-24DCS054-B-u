require('dotenv').config()
require('./listeners/notificationListener')
const express = require('express')
const cors = require('cors')
const connectDatabase = require('./config/db')
const requestLogger = require('./middleware/requestLogger')
const authRoutes = require('./routes/authRoutes')
const hubRoutes = require('./routes/hubRoutes')
const parcelRoutes = require('./routes/parcelRoutes')
const { notFound, errorHandler } = require('./middleware/errorHandlers')

if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is required in backend/.env')
const app = express()
app.use(requestLogger)
app.use(cors())
app.use(express.json())
app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/hubs', hubRoutes)
app.use('/api/v1/parcels', parcelRoutes)
app.use(notFound)
app.use(errorHandler)

const port = Number(process.env.PORT) || 5000
connectDatabase().then(() => {
  app.listen(port, () => console.log(`[SERVER] SwiftParcel API listening on port ${port}`))
}).catch(error => {
  console.error('[DB] MongoDB connection failed:', error.message)
  process.exit(1)
})
