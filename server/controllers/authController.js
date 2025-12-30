const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user');

router.post('/signup', async (req, res) => {
    try {
        // Accept both `firstname`/`lastname` and `firstName`/`lastName`
        const {
            firstname,
            lastname,
            firstName,
            lastName,
            email,
            password,
        } = req.body || {};

        const normalized = {
            firstname: (firstname || firstName || '').trim(),
            lastname: (lastname || lastName || '').trim(),
            email: (email || '').trim(),
            password: password || '',
        };

        if (!normalized.firstname || !normalized.lastname || !normalized.email || !normalized.password) {
            return res.status(400).send({
                message: 'firstname, lastname, email and password are required',
                success: false,
            });
        }
        // 1. check if the user already exists
        const existingUser = await User.findOne({ email: normalized.email }).select('+password');

        // 2. if user exists, send an error message
        if (existingUser) {
            return res.status(409).send({
                message: 'User already exists',
                success: false,
            });
        }

        // 3. encrypt the password
        const hashedPassword = await bcrypt.hash(normalized.password, 10);
        const payload = { ...normalized, password: hashedPassword };

        // 4. create a new user, save in DB
        const newUser = new User(payload);
        await newUser.save();

        // 5. send success response
        res.status(201).send({
            message: 'User created successfully',
            success: true,
        });
    } catch (error) {
        res.status(500).send({
            message: error.message,
            success: false,
        });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body || {};
        // basic input validation
        if (!email || !password) {
            return res.send({
                message: 'Email and password are required',
                success: false,
            });
        }

        // 1. check if user exists (include password field)
        const existingUser = await User.findOne({ email }).select('+password');
        if (!existingUser) {
            return res.send({
                message: 'Invalid email or password',
                success: false,
            });
        }

        // 2. ensure password exists on user
        if (!existingUser.password) {
            return res.send({
                message: 'Invalid email or password',
                success: false,
            });
        }

        // 3. check if password is correct
        const isValid = await bcrypt.compare(password, existingUser.password);
        if (!isValid) {
            return res.send({
                message: 'Invalid email or password',
                success: false,
            });
        }

        // 4. sign a JWT
        const token = jwt.sign(
            { userId: existingUser._id },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES || '7d' }
        );

        return res.send({
            message: 'login successful',
            success: true,
            token,
        });
    } catch (error) {
        return res.status(500).send({
            message: error.message,
            success: false,
        });
    }
});

module.exports = router;