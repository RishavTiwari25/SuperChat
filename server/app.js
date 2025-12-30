const express = require('express');
const cors = require('cors');
const app = express();
const authRouter = require('./controllers/authController');
const userRouter = require('./controllers/userController');
const chatRouter = require('./controllers/chatControllers');
const messageRouter = require('./controllers/messageControllers');

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS for frontend running on localhost:3002
app.use(
	cors({
		origin: ['http://localhost:3002'],
		methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
		allowedHeaders: ['Content-Type', 'Authorization'],
		credentials: true,
	})
);
app.use('/api/auth' , authRouter);
app.use('/api/user' , userRouter);
app.use('/api/chat' , chatRouter);
app.use('/api/message' , messageRouter);

module.exports = app;