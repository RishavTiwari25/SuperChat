const express = require('express');
const cors = require('cors');
const http = require('http');
const app = express();
const authRouter = require('./controllers/authController');
const userRouter = require('./controllers/userController');
const chatRouter = require('./controllers/chatControllers');
const messageRouter = require('./controllers/messageControllers');

app.use(cors());

// Body parsers (increase limits to accept base64 image payloads)
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// CORS for frontend running on localhost:3002
app.use( 
	cors({
		origin: ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002'],
		methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
		allowedHeaders: ['Content-Type', 'Authorization'],
		credentials: true,
	})
);

const server = http.createServer(app);
const io = require('socket.io')(server, {
	cors: {
		origin: ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002'],
		methods: ['GET', 'POST'],
		credentials: true,
	},
})

app.get('/health', (req, res) => {
	res.status(200).send({
		success: true,
		message: 'Backend is healthy',
	});
});

app.use('/api/auth' , authRouter);
app.use('/api/user' , userRouter);
app.use('/api/chat' , chatRouter);
app.use('/api/message' , messageRouter);

const onlineUsers = [];

//test socket connection
io.on('connection', (socket) => {
	const normalizeMembers = (members = []) => members.map((member) => String(member)).filter(Boolean);

	  socket.on('join-room', (userid) => {
		socket.join(userid);
	  });

	  socket.on('send-message', (message) => {
		const memberIds = normalizeMembers(message?.members);
		io
			.to(memberIds[0])
			.to(memberIds[1])
			.emit('receive-message', message);
	  });

	  socket.on('clear-unread', (data) => {
		const memberIds = normalizeMembers(data?.members);
		io
		.to(memberIds[0])
		.to(memberIds[1])
		.emit('message-count-cleared', data.chatId)
	  })

	  socket.on('user-typing', (data) => {
		const memberIds = normalizeMembers(data?.members);
		io
		.to(memberIds[0])
		.to(memberIds[1])
		.emit('started-typing', data)
	  })

	  socket.on('user-offline', (userId) => {
		const userIndex = onlineUsers.indexOf(userId);
		if (userIndex !== -1) {
			onlineUsers.splice(userIndex, 1);
		}
		io.emit('online-users-updated', onlineUsers);
	  });

	  socket.on('user-login', (userId) => {
		if (!onlineUsers.includes(userId)) {
			onlineUsers.push(userId);
		}
		socket.data.userId = userId;
		io.emit('online-users-updated', onlineUsers);
		socket.emit('online-users', onlineUsers);
	  });

	  socket.on('disconnect', () => {
		const userId = socket.data.userId;
		if (!userId) return;

		const userIndex = onlineUsers.indexOf(userId);
		if (userIndex !== -1) {
			onlineUsers.splice(userIndex, 1);
			io.emit('online-users-updated', onlineUsers);
		}
	  });

}); 

module.exports = server;