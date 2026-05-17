const dotenv = require('dotenv');
dotenv.config({path: './config.env'});

require('./scripts/freePort');

const dbconfig = require('./config/dbConfig');


const server = require('./app');

const port = process.env.PORT_NUMBER || 5000;

server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
        console.error(`Port ${port} is already in use. Stop the existing process and try again.`);
        process.exit(1);
    }

    throw error;
});

server.listen(port,()=>{
    console.log('server is listening on port ' + port);
});