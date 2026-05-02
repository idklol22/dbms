const productService = require('../services/productService');

const getAll = async (req, res, next) => {
    try {
        const products = await productService.getAll();
        res.json(products);
    } catch (err) {
        next(err);
    }
};

const getById = async (req, res, next) => {
    try {
        const product = await productService.getById(req.params.id);
        if (!product) return res.status(404).json({ error: 'Product not found' });
        res.json(product);
    } catch (err) {
        next(err);
    }
};

const update = async (req, res, next) => {
    try {
        const product = await productService.update(req.params.id, req.body);
        if (!product) return res.status(404).json({ error: 'Product not found' });
        res.json(product);
    } catch (err) {
        next(err);
    }
};

module.exports = { getAll, getById, update };
