const express = require('express');
const router = express.Router();
const trackingController = require('../controllers/trackingController');
const { verifyToken } = require('../middleware/auth');

router.get('/:id', verifyToken, trackingController.getHistory);

module.exports = router;
