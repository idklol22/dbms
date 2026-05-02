const trackingService = require('../services/trackingService');

const getHistory = async (req, res, next) => {
    try {
        const history = await trackingService.getHistory(req.params.id);
        res.json(history);
    } catch (err) {
        next(err);
    }
};

module.exports = { getHistory };
