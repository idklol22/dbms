const pool = require('../config/db');

const placeOrder = async (userId, items, paymentMethod) => {
    const result = await pool.query(
        'SELECT fn_place_order($1, $2::JSONB, $3)',
        [userId, JSON.stringify(items), paymentMethod]
    );
    return result.rows[0].fn_place_order;
};

const findByUser = async (userId) => {
    const result = await pool.query(
        `SELECT o.*, os.status_name FROM orders o
         JOIN order_status os ON os.status_id = o.status_id
         WHERE o.user_id = $1 ORDER BY o.order_date DESC`,
        [userId]
    );
    return result.rows;
};

const findAll = async () => {
    const result = await pool.query(
        `SELECT o.*, os.status_name, u.name as customer_name FROM orders o
         JOIN order_status os ON os.status_id = o.status_id
         JOIN users u ON u.user_id = o.user_id
         ORDER BY o.order_date DESC`
    );
    return result.rows;
};

const findById = async (id) => {
    const result = await pool.query(
        `SELECT o.*, os.status_name, u.name as customer_name FROM orders o
         JOIN order_status os ON os.status_id = o.status_id
         JOIN users u ON u.user_id = o.user_id
         WHERE o.order_id = $1`,
        [id]
    );
    return result.rows[0];
};

const getOrderItems = async (orderId) => {
    const result = await pool.query(
        `SELECT oi.*, p.product_name, p.image_url FROM order_item oi
         JOIN product p ON p.product_id = oi.product_id
         WHERE oi.order_id = $1`,
        [orderId]
    );
    return result.rows;
};

const updateStatus = async (orderId, statusId) => {
    const result = await pool.query(
        'UPDATE orders SET status_id = $1 WHERE order_id = $2 RETURNING *',
        [statusId, orderId]
    );
    return result.rows[0];
};

const findByStatusIds = async (statusIds) => {
    const result = await pool.query(
        `SELECT o.*, os.status_name, u.name as customer_name, u.address FROM orders o
         JOIN order_status os ON os.status_id = o.status_id
         JOIN users u ON u.user_id = o.user_id
         WHERE o.status_id = ANY($1)
         ORDER BY o.order_date ASC`,
        [statusIds]
    );
    return result.rows;
};

module.exports = { placeOrder, findByUser, findAll, findById, getOrderItems, updateStatus, findByStatusIds };
