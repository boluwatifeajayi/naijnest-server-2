import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { asyncHandler } from '../utils/asyncHandler';
import { apiResponse } from '../utils/apiResponse';
import { ENV } from '../config/env';

const generateTokens = (id: string) => {
    const accessToken = jwt.sign({ id }, ENV.JWT_SECRET, { expiresIn: ENV.JWT_EXPIRES_IN as any });
    const refreshToken = jwt.sign({ id }, ENV.JWT_REFRESH_SECRET, { expiresIn: ENV.JWT_REFRESH_EXPIRES_IN as any });
    return { accessToken, refreshToken };
};

export const register = asyncHandler(async (req: Request, res: Response) => {
    const { email, password, fullName, role } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
        return apiResponse({ res, status: 400, success: false, message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
        email,
        password: hashedPassword,
        fullName,
        role: role || 'seeker'
    });

    const { accessToken, refreshToken } = generateTokens(user.id);
    user.refreshToken = refreshToken;
    await user.save();

    const userResponse = user.toObject();
    delete userResponse.password;

    apiResponse({
        res,
        status: 201,
        message: 'User registered successfully',
        data: { user: userResponse, accessToken, refreshToken }
    });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user || !user.password) {
        return apiResponse({ res, status: 401, success: false, message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        return apiResponse({ res, status: 401, success: false, message: 'Invalid credentials' });
    }

    const { accessToken, refreshToken } = generateTokens(user.id);
    user.refreshToken = refreshToken;
    await user.save();

    const userResponse = user.toObject();
    delete userResponse.password;

    apiResponse({
        res,
        message: 'Login successful',
        data: { user: userResponse, accessToken, refreshToken }
    });
});

export const refreshToken = asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken: token } = req.body;

    if (!token) {
        return apiResponse({ res, status: 401, success: false, message: 'No refresh token provided' });
    }

    try {
        const decoded = jwt.verify(token, ENV.JWT_REFRESH_SECRET) as { id: string };
        const user = await User.findById(decoded.id);

        if (!user || user.refreshToken !== token) {
            return apiResponse({ res, status: 401, success: false, message: 'Invalid refresh token' });
        }

        const { accessToken, refreshToken: newRefreshToken } = generateTokens(user.id);
        user.refreshToken = newRefreshToken;
        await user.save();

        apiResponse({
            res,
            message: 'Token refreshed successfully',
            data: { accessToken, refreshToken: newRefreshToken }
        });
    } catch (error) {
        apiResponse({ res, status: 401, success: false, message: 'Invalid refresh token' });
    }
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
    if (req.user) {
        const user = await User.findById(req.user.id);
        if (user) {
            user.refreshToken = undefined;
            await user.save();
        }
    }

    apiResponse({ res, message: 'Logout successful' });
});

export const getMe = asyncHandler(async (req: Request, res: Response) => {
    const user = await User.findById(req.user?.id).select('-password');
    if (!user) {
        return apiResponse({ res, status: 404, success: false, message: 'User not found' });
    }

    apiResponse({ res, data: { user } });
});
