const pool = require('../config/db');

const findAll = async () => {
    const result = await pool.query('SELECT * FROM product ORDER BY product_id');
    return result.rows;
};

const findById = async (id) => {
    const result = await pool.query('SELECT * FROM product WHERE product_id = $1', [id]);
    return result.rows[0];
};

const update = async (id, { product_name, price, stock_quantity }) => {
    const result = await pool.query(
        'UPDATE product SET product_name = COALESCE($1, product_name), price = COALESCE($2, price), stock_quantity = COALESCE($3, stock_quantity) WHERE product_id = $4 RETURNING *',
        [product_name || null, price || null, stock_quantity != null ? stock_quantity : null, id]
    );
    return result.rows[0];
};

module.exports = { findAll, findById, update };
