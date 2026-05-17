const mongoose = require('mongoose');

//connction logic
const connPreview = process.env.CONN_STRING || '';
console.log('CONN_STRING present:', !!connPreview);
console.log('CONN_STRING preview:', connPreview ? (connPreview.length>40 ? connPreview.slice(0,40)+"..." : connPreview) : 'EMPTY');

mongoose.connect(process.env.CONN_STRING).catch((error) => {
    console.log('DB connection failed');
    console.log(error.message);
});

//connection state
const db = mongoose.connection;

//check db connection
db.on('connected',()=>{
    console.log('DB connection successful');
})

db.on('error' , (err)=>{
    console.log('DB connection failed');
    console.log('Mongoose error:', err && err.message ? err.message : err);
})

module.exports = db;