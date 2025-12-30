const router = require('express').Router();
const authMiddleware = require('../middlewares/authMiddlewares');
const Chat = require('../models/chat');
const Message = require('../models/message');

router.post('/new-message', authMiddleware, async (req, res) => {
    try{
        //store thr message in message collection
        const newMessage = new Message(req.body);
        const savedMessage = await newMessage.save();
        //update the latest message in chat collection
        const currentChat = await Chat.findById(req.body.chatId);
        currentChat.LastMessage = savedMessage._id;
        await currentChat.save();

        res.status(201).send({
            message : 'Message sent successfully',
            success : true,
            data : savedMessage,    
        });

    }catch(error){
        res.status(400).send({
            message : error.message,
            success : false,
        });
    }   
})

router.get('/get-all-messages/:chatId', authMiddleware, async (req, res) => {
    try{
        const chatId = req.params.chatId;
        const allMessages = await Message.find({ chatId }).sort({ createdAt: 1 });

        res.send({
            message : 'Messages fetched successfully',
            success : true,
            data : allMessages,
        })
    }catch(error){
        res.status(400).send({
            message : error.message,
            success : false,
        });
    }
});

// Support POST: provide chatId in body
router.post('/get-all-messages', authMiddleware, async (req, res) => {
    try{
        const { chatId } = req.body || {};
        if (!chatId) {
            return res.status(400).send({
                message: 'chatId is required',
                success: false,
            });
        }
        const allMessages = await Message.find({ chatId }).sort({ createdAt: 1 });
        res.send({
            message : 'Messages fetched successfully',
            success : true,
            data : allMessages,
        })
    }catch(error){
        res.status(400).send({
            message : error.message,
            success : false,
        });
    }
});

// Support POST with chatId as path param
router.post('/get-all-messages/:chatId', authMiddleware, async (req, res) => {
    try{
        const chatId = req.params.chatId;
        const allMessages = await Message.find({ chatId }).sort({ createdAt: 1 });
        res.send({
            message : 'Messages fetched successfully',
            success : true,
            data : allMessages,
        })
    }catch(error){
        res.status(400).send({
            message : error.message,
            success : false,
        });
    }
});

module.exports = router;
