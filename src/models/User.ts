import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
    id: string;
    email: string;
    password?: string;
    fullName: string;
    phone?: string;
    role: 'agent' | 'seeker';
    avatar?: string;
    refreshToken?: string;
    createdAt: Date;
    updatedAt: Date;
}

const userSchema = new Schema<IUser>({
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    fullName: { type: String, required: true },
    phone: { type: String },
    role: { type: String, enum: ['agent', 'seeker'], default: 'seeker' },
    avatar: { type: String },
    refreshToken: { type: String },
}, { timestamps: true });

export const User = mongoose.model<IUser>('User', userSchema);
