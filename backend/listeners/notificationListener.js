const parcelEvents = require('../events/parcelEvents')

const delay = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds))

async function handleParcelBooked(payload) {
  let trackingId = 'unknown'
  try {
    if (!payload || typeof payload !== 'object') throw new Error('parcel-booked payload is missing')
    const { trackingId: id, destinationCity, customerEmail } = payload
    trackingId = id || trackingId
    console.log(`[NOTIFY] start ${new Date().toISOString()} trackingId=${trackingId} destination=${destinationCity} email=${customerEmail}`)
    await delay(2000)
    console.log(`[NOTIFY] done ${new Date().toISOString()} trackingId=${trackingId}`)
  } catch (error) {
    console.error(`[NOTIFY] error ${new Date().toISOString()} trackingId=${trackingId}: ${error.message}`)
  }
}

parcelEvents.on('parcel-booked', payload => {
  handleParcelBooked(payload).catch(error => {
    console.error(`[NOTIFY] error ${new Date().toISOString()}: ${error.message}`)
  })
})
