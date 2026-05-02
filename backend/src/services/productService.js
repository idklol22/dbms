const productRepo = require('../repositories/productRepo');

const getAll = () => productRepo.findAll();
const getById = (id) => productRepo.findById(id);
const update = (id, data) => productRepo.update(id, data);

module.exports = { getAll, getById, update };
