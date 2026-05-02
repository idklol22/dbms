const pool = require('../config/db');

const getHistory = async (orderId) => {
    const result = await pool.query(
        `SELECT ot.tracking_id, ot.order_id, ot.status_id, ot.status_date, os.status_name
         FROM order_tracking ot
         JOIN order_status os ON os.status_id = ot.status_id
         WHERE ot.order_id = $1
         ORDER BY ot.status_date ASC`,
        [orderId]
    );
    return result.rows;
};

module.exports = { getHistory };
