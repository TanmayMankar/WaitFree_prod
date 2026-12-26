import jwt from 'jsonwebtoken';
import UserModel from '../models/user.models.js';



const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
};

const verifyToken = async (req, res, next) => {
    try {
        const token = req.cookies.token;

        if (token) {
            const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

            req.user = decoded;
        }
        else {

            const incomingRefreshToken = req.cookies.refreshToken;
            if (!incomingRefreshToken) {
                return res.status(401).json({ message: "No refresh token provided" });
            }

            const decoded = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET);

            const user = await UserModel.findById(decoded.userId);
            if (!user || user.refreshToken !== incomingRefreshToken) {
                return res.status(403).json({ message: "Invalid or revoked refresh token" });
            }

            const newAccessToken = jwt.sign(
                { userId: user._id },
                process.env.ACCESS_TOKEN_SECRET,
                { expiresIn: "15m" }
            );

            req.user = jwt.verify(newAccessToken,process.env.ACCESS_TOKEN_SECRET);

            res.cookie("token", newAccessToken, { ...cookieOptions, maxAge: 15 * 60 * 1000 });
        }
        next()
    }
    catch (error) {
        return res.status(401).json({ message: "not authenticated" });
    }
}


export default verifyToken;
