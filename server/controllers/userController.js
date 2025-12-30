const router = require('express').Router();
const User = require('../models/user');
const authMiddleware = require('../middlewares/authMiddlewares');

// get details of logged-in user
router.get('/get-logged-user', authMiddleware, async (req, res) => {
    try{
        const user = await User.findOne({_id : req.userId})

        res.send({
            message : 'User fetched successfully',
            success : true,
            data : user,    
        });
    }catch(error){
        res.send({
            message : error.message,
            success : false,
        })
    }

})
//get all users except logged-in user
router.get('/get-all-users', authMiddleware, async (req, res) => {
    try{
        const userid = req.userId;
        const allUsers = await User.find({_id : {$ne : userid}});

        res.send({
            message : 'All Users fetched successfully',
            success : true,
            data : allUsers,    
        });
    }catch(error){
        res.send({
            message : error.message,
            success : false,
        })
    }

})

module.exports = router;