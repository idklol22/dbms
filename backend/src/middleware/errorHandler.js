const errorHandler = (err, req, res, next) => {
    if (err.code === 'P0001') {
        return res.status(400).json({ error: err.message });
    }
    if (err.code === '23514') {
        return res.status(400).json({ error: 'Database constraint violation', details: err.message });
    }
    if (err.code === '23505') {
        return res.status(409).json({ error: 'Duplicate entry', details: err.message });
    }
    if (err.code === '23503') {
        return res.status(400).json({ error: 'Referenced record not found', details: err.message });
    }
    const status = err.status || 500;
    res.status(status).json({ error: err.message || 'Internal server error' });
};

module.exports = errorHandler;
