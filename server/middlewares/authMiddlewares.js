 const jwt = require('jsonwebtoken');
 
module.exports = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res.status(401).send({
                message: 'Authorization header missing',
                success: false,
            });
        }

        const parts = authHeader.split(' ');
        const token = parts.length === 2 ? parts[1] : parts[0];

        if (!token) {
            return res.status(401).send({
                message: 'Token missing',
                success: false,
            });
        }

        const decodedToken = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decodedToken.userId;
        next();
    } catch (error) {
        res.status(401).send({
            message: error.message,
            success: false,
        });
    }
};