const mongoose = require('mongoose');

//connction logic
mongoose.connect(process.env.CONN_STRING);

//connection state
const db = mongoose.connection;

//check db connection
db.on('connected',()=>{
    console.log('DB connection successful');
})

db.on('error' , ()=>{
    console.log('DB connection failed');
})

module.exports = db;