import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IProperty extends Document {
    agentId: Types.ObjectId;
    title: string;
    description: string;
    type: 'flat' | 'duplex' | 'bungalow' | 'land' | 'commercial' | 'selfcon';
    listingType: 'rent' | 'sale' | 'shortlet';
    price: number;
    pricePeriod?: 'yearly' | 'monthly' | 'outright';
    bedrooms?: number;
    bathrooms?: number;
    toilets?: number;
    sizeSqm?: number;
    state: string;
    city: string;
    area: string;
    address?: string;
    landmark?: string;
    coordinates?: { lat: number; lng: number };
    amenities: string[];
    images: string[];
    verified: boolean;
    available: boolean;
    viewsCount: number;
    savedBy: Types.ObjectId[];
    aiFairnessScore?: number;
    aiFairnessVerdict?: string;
    createdAt: Date;
    updatedAt: Date;
}

const propertySchema = new Schema<IProperty>({
    agentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    type: {
        type: String,
        enum: ['flat', 'duplex', 'bungalow', 'land', 'commercial', 'selfcon'],
        required: true
    },
    listingType: { type: String, enum: ['rent', 'sale', 'shortlet'], required: true },
    price: { type: Number, required: true },
    pricePeriod: { type: String, enum: ['yearly', 'monthly', 'outright'] },
    bedrooms: { type: Number },
    bathrooms: { type: Number },
    toilets: { type: Number },
    sizeSqm: { type: Number },
    state: { type: String, required: true },
    city: { type: String, required: true },
    area: { type: String, required: true },
    address: { type: String },
    landmark: { type: String },
    coordinates: {
        lat: { type: Number },
        lng: { type: Number }
    },
    amenities: [{ type: String }],
    images: [{ type: String }],
    verified: { type: Boolean, default: false },
    available: { type: Boolean, default: true },
    viewsCount: { type: Number, default: 0 },
    savedBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    aiFairnessScore: { type: Number },
    aiFairnessVerdict: { type: String }
}, { timestamps: true });

propertySchema.index({ city: 1 });
propertySchema.index({ area: 1 });
propertySchema.index({ listingType: 1 });
propertySchema.index({ type: 1 });
propertySchema.index({ price: 1 });
propertySchema.index({ bedrooms: 1 });
propertySchema.index({ available: 1 });

export const Property = mongoose.model<IProperty>('Property', propertySchema);
