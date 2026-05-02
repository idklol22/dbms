const trackingRepo = require('../repositories/trackingRepo');

const getHistory = (orderId) => trackingRepo.getHistory(orderId);

module.exports = { getHistory };
