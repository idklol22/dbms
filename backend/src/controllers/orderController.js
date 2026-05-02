const orderService = require('../services/orderService');

const placeOrder = async (req, res, next) => {
    try {
        const { items, payment_method } = req.body;
        const orderId = await orderService.placeOrder(req.user.user_id, items, payment_method || 'Credit Card');
        res.status(201).json({ order_id: orderId });
    } catch (err) {
        next(err);
    }
};

const getOrders = async (req, res, next) => {
    try {
        let orders;
        if (req.user.role === 'admin') {
            orders = await orderService.getAllOrders();
        } else {
            orders = await orderService.getUserOrders(req.user.user_id);
        }
        res.json(orders);
    } catch (err) {
        next(err);
    }
};

const getOrderById = async (req, res, next) => {
    try {
        const order = await orderService.getOrderById(req.params.id);
        res.json(order);
    } catch (err) {
        next(err);
    }
};

const updateStatus = async (req, res, next) => {
    try {
        const { status_id } = req.body;
        const order = await orderService.updateStatus(req.params.id, status_id);
        res.json(order);
    } catch (err) {
        next(err);
    }
};

const getDeliveryTasks = async (req, res, next) => {
    try {
        const tasks = await orderService.getDeliveryTasks();
        res.json(tasks);
    } catch (err) {
        next(err);
    }
};

module.exports = { placeOrder, getOrders, getOrderById, updateStatus, getDeliveryTasks };
