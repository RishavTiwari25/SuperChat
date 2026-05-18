const dotenv = require('dotenv');
dotenv.config({path: './config.env'});

require('./scripts/freePort');

const dbconfig = require('./config/dbConfig');


const server = require('./app');

const PORT = process.env.PORT || 5000;

server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
        console.error(`Port ${PORT} is already in use. Stop the existing process and try again.`);
        process.exit(1);
    }

    throw error;
});

server.listen(PORT,()=>{
    console.log('server is listening on port ' + PORT);
});