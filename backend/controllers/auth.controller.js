import {User} from '../models/user.model.js';
import bcryptjs from 'bcryptjs';
import { generateVerificationCode } from '../utils/generateVerificationCode.js';
import {generateTokenSetCooke} from '../utils/generateTokenSetCooke.js';
import {
    sendVerificationEmail, 
    sendWelcomeMail, 
    sendPasswordResetMail,
    sendResetSuccessMail} from '../mailtrap/emails.js'; 
import crypto from "crypto";

export const signup = async(req, res)=>{
    const {email, password, name} = req.body;
    try {
        if(!email || !password || !name) {
            throw new Error("All fileds are required!");
        }

        const isUserExist = await User.findOne({email});
        if(isUserExist){
            return res.status(400).json({success: false,message: "User already exist.."});
        }

        const hashedPassword = await bcryptjs.hash(password, 10);
        const verificationToken = generateVerificationCode();
        const verificationTokenExpiresAt = Date.now() + 24 * 60 * 60 * 1000;
        const user = new User({
            email,
            password: hashedPassword,
            name,
            verificationToken,
            verificationTokenExpiresAt
        })

        await user.save();
        generateTokenSetCooke(res, user._id);
        // sendVerificationEmail(user.email, verificationToken);
        res.status(201).json({
            success: true,
            message: "User created successfully",
            user: {
                ...user._doc,
                password: undefined
            }
        });
    } catch (error) {
        return res.status(400).json({success: false, message: error.message});
    }
}

export const verifyEmail = async(req, res) => {
    const {code} = req.body;
    try {
        const user = await User.findOne({
            verificationToken: code,
            verificationTokenExpiresAt: {$gt: Date.now()}
        });
        
        if(!user) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired verification code.'
            })
        }

        user.isVerified = true;
        user.verificationToken = undefined;
        user.verificationTokenExpiresAt = undefined;
        await user.save();
        // await sendWelcomeMail(user.email, user.name);
        res.status(201).json({
            success: true,
            message: "User email verified successfully",
            user: {
                ...user._doc,
                password: undefined
            }
        });
    }catch(err){
        console.error(`Error in verifyEmail: ${err}`);
        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
}

export const login = async(req, res)=>{
    const {email, password} = req.body;
    try {
        const user = await User.findOne({email});
        if(!user){
            return res.status(400).json({
                success: false,
                message: "Invalid email!"
            })
        }

        const isPasswordMatch = await bcryptjs.compare(password, user.password);
        if(!isPasswordMatch){
            return res.status(400).json({
                success: false,
                message: "Invalid password!"
            });
        }
        generateTokenSetCooke(res, user._id);
        user.lastlogin = new Date();
        await user.save();
        res.status(200).json({
            success: true,
            message: 'User logged in successfully',
            user: {
                ...user._doc,
                password: undefined
            }
        });

    } catch (error) {
        console.error(`Error in login : ${error}`);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

export const logout = async(req, res)=>{
    res.clearCookie("token");
    res.status(200).json({
        success: true,
        message: "Logged out successfully"
    });
}

export const forgotPassword = async (req, res) => {
    const { email } = req.body;
    try {
        const user = await User.findOne({email});
        if(!user){
            return res.status(400).json({
                success: false,
                message: "Invalid email"
            });
        }
        const resetToken = crypto.randomBytes(20).toString("hex");
        const resetTokenExpriredAt = Date.now() + 1 * 60 * 60 * 1000;
        user.resetPasswordToken = resetToken;
        user.resetPasswordExpriredAt = resetTokenExpriredAt;

        await user.save();
        // await sendPasswordResetMail(user.email, `${process.env.CLIENT_URL}/reset-password/${resetToken}`);
        res.status(201).json({
            success: true,
            message: "Password reset link sent your mail",
            link: `${process.env.CLIENT_URL}/reset-password/${resetToken}`
        });
    } catch (err) {
        console.error(`Error in forgot password: ${err}`);
        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
}

export const resetPassword = async (req, res) => {
    const {token} = req.params;
    const {password} = req.body;
    
    try {
        const user = await User.findOne({
            resetPasswordToken: token,
            resetPasswordExpriredAt: {$gt: Date.now()}
        });

        if(!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid token"
            });
        }

        const hasedPassword = await bcryptjs.hash(password, 10);
        user.password = hasedPassword;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpriredAt = undefined;
        await user.save();

        // await sendResetSuccessMail(user.email);
        res.status(201).json({
            success: true,
            message: "Password reset Successfully"
        });
    } catch (err) {
        console.error(`Error in reset password: ${err}`);
        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
}

export const checkAuth = async(req, res)=>{
    try {
        const user = await User.findById(req.userId).select("-password");
        if(!user) return res.status(400).json({success: false, message: "User not found"});
        res.status(201).json({success: true, user})
    } catch (err) {
        console.error(err);
        res.status(500).json({success: false, message: err.message});
    }
}