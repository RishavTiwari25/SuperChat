const router = require('express').Router();
const authMiddleware = require('../middlewares/authMiddlewares');
const Chat = require('../models/chat');
const Message = require('../models/message');

router.post('/create-new-chat', authMiddleware, async (req, res) => {
    try{
        const chat = new Chat(req.body);
        const savedChat = await chat.save();

        res.status(201).send({
            message : 'Chat created successfully',
            success : true,
            data : savedChat,    
        });
    }catch(error){
        res.status(400).send({
            message : error.message,
            success : false,
        })
    }
})

router.get('/get-all-chats', authMiddleware, async (req, res) => {
    try{
        const allChat = await Chat.find({members : {$in : [req.userId]}})
        .populate('members', '-password')
        .populate({ path: 'LastMessage', select: 'text sender createdAt' })
        .sort({ updatedAt: -1 });

        res.status(200).send({
            message : 'Chat fetched successfully',
            success : true,
            data : allChat,    
        });
    }catch(error){
        res.status(400).send({
            message : error.message,
            success : false,
        })
    }
});

router.post('/clear-unread-messages', authMiddleware, async (req, res) => {
    try {
        const chatId = req.body.chatId;
        if (!chatId) {
            return res.status(400).send({
                message: 'chatId is required',
                success: false,
            });
        }

        const existingChat = await Chat.findById(chatId);
        if (!existingChat) {
            return res.status(404).send({
                message : 'Chat not found',
                success : false,
            });
        }

        await Message.updateMany(
            { chatId, sender: { $ne: req.userId }, read: false },
            { read: true }
        );

        const updatedChat = await Chat.findByIdAndUpdate(
            chatId,
            { $set: { [`unreadMessageCount.${String(req.userId)}`]: 0 } },
            { new : true }
        ).populate('members').populate('LastMessage');

        res.send({
            message : 'Unread messages cleared successfully',   
            success : true,
            data : updatedChat,
        });
    } catch (error) {
        res.send({
            message : error.message,
            success : false,
        });
    }
});

module.exports = router;