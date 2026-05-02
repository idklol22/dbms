const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { verifyToken, requireRole } = require('../middleware/auth');

const ALLOWED_TABLES = ['users', 'product', 'orders', 'order_item', 'order_status', 'order_tracking', 'payment'];

router.get('/analytics', verifyToken, requireRole('admin'), async (req, res, next) => {
    try {
        const result = await pool.query('SELECT * FROM vw_sales_summary ORDER BY month DESC, total_revenue DESC');
        res.json(result.rows);
    } catch (err) {
        next(err);
    }
});

router.get('/tables', verifyToken, requireRole('admin'), async (req, res, next) => {
    try {
        const counts = {};
        for (const table of ALLOWED_TABLES) {
            const result = await pool.query(`SELECT COUNT(*) FROM ${table}`);
            counts[table] = parseInt(result.rows[0].count);
        }
        res.json({ tables: ALLOWED_TABLES, counts });
    } catch (err) {
        next(err);
    }
});

router.get('/tables/:name', verifyToken, requireRole('admin'), async (req, res, next) => {
    try {
        const tableName = req.params.name.toLowerCase();
        if (!ALLOWED_TABLES.includes(tableName)) {
            return res.status(400).json({ error: 'Invalid table name' });
        }

        const colResult = await pool.query(
            `SELECT column_name, data_type FROM information_schema.columns WHERE table_name = $1 ORDER BY ordinal_position`,
            [tableName]
        );

        let query = `SELECT * FROM ${tableName}`;
        if (tableName === 'users') {
            query = 'SELECT user_id, name, email, phone, address, role FROM users';
        }
        query += ' ORDER BY 1 DESC LIMIT 100';

        const dataResult = await pool.query(query);

        res.json({
            table: tableName,
            columns: colResult.rows,
            rows: dataResult.rows,
            total: dataResult.rowCount
        });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
