const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema({
    members : {
        type : [
            {type : mongoose.Schema.Types.ObjectId, ref : 'users'}
        ]
    },
    LastMessage : {
        type: mongoose.Schema.Types.ObjectId, ref: 'messages'
    },
    unreadMessageCount : {
        type : Object,
        default : {}
    }
},{timestamps : true});

module.exports = mongoose.model('chats' , chatSchema);