const pool = require('../config/db');

const findByEmail = async (email) => {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    return result.rows[0];
};

const findById = async (id) => {
    const result = await pool.query(
        'SELECT user_id, name, email, phone, address, role FROM users WHERE user_id = $1', [id]
    );
    return result.rows[0];
};

const create = async ({ name, email, phone, address, password_hash, role }) => {
    const result = await pool.query(
        'INSERT INTO users (name, email, phone, address, password_hash, role) VALUES ($1, $2, $3, $4, $5, $6) RETURNING user_id, name, email, role',
        [name, email, phone || null, address || null, password_hash, role || 'customer']
    );
    return result.rows[0];
};

module.exports = { findByEmail, findById, create };
