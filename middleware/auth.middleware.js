import User from '../model/user.model.js';
import jwt from 'jsonwebtoken';

export const protectRoute = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if(!authHeader || !authHeader.startsWith('Bearer ')){
            return res.status(401).json({message: 'Unauthorized'
            });
        }
        const token = authHeader.split(' ')[1];
        // Here you would typically verify the token and extract user info
        // For example, using JWT:
        // const decoded = jwt.verify(token, process.env.JWT_SECRET);
        // const user = await User.findById(decoded.id);
        const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY); // Replace with your actual secret key
        const user = await User.findById(decoded.userId).select('-password'); // Adjust according to your token payload

        if(!user){
            return res.status(401).json({message: 'User not found'});
        }
        req.user = user;
        next();

        
    } catch (error) {
        res.status(500).json({message: 'Internal Server Error'});
        
    }
}

export const isAdmin = (req, res, next) => {
    if(req.user?.role !== 'admin'){
        return res.status(401).json({message: 'Access denied'});
    }
    next();
}

