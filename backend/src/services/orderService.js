const orderRepo = require('../repositories/orderRepo');

const placeOrder = (userId, items, paymentMethod) => orderRepo.placeOrder(userId, items, paymentMethod);

const getUserOrders = (userId) => orderRepo.findByUser(userId);

const getAllOrders = () => orderRepo.findAll();

const getOrderById = async (id) => {
    const order = await orderRepo.findById(id);
    if (!order) {
        const err = new Error('Order not found');
        err.status = 404;
        throw err;
    }
    const items = await orderRepo.getOrderItems(id);
    return { ...order, items };
};

const updateStatus = async (orderId, nextStatusId) => {
    const order = await orderRepo.findById(orderId);
    if (!order) {
        const err = new Error('Order not found');
        err.status = 404;
        throw err;
    }
    const validTransitions = { 1: 2, 2: 3, 3: 4 };
    if (validTransitions[order.status_id] !== nextStatusId) {
        const err = new Error('Invalid status transition');
        err.status = 400;
        throw err;
    }
    return orderRepo.updateStatus(orderId, nextStatusId);
};

const getDeliveryTasks = () => orderRepo.findByStatusIds([2, 3]);

module.exports = { placeOrder, getUserOrders, getAllOrders, getOrderById, updateStatus, getDeliveryTasks };
