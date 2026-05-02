const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userRepo = require('../repositories/userRepo');

const register = async ({ name, email, phone, address, password, role }) => {
    const existing = await userRepo.findByEmail(email);
    if (existing) {
        const err = new Error('Email already registered');
        err.status = 409;
        throw err;
    }
    const password_hash = await bcrypt.hash(password, 10);
    return userRepo.create({ name, email, phone, address, password_hash, role });
};

const login = async ({ email, password }) => {
    const user = await userRepo.findByEmail(email);
    if (!user) {
        const err = new Error('Invalid credentials');
        err.status = 401;
        throw err;
    }
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
        const err = new Error('Invalid credentials');
        err.status = 401;
        throw err;
    }
    const token = jwt.sign(
        { user_id: user.user_id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
    );
    return {
        token,
        user: { user_id: user.user_id, name: user.name, email: user.email, role: user.role }
    };
};

module.exports = { register, login };
