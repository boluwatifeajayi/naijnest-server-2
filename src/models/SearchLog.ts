import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ISearchLog extends Document {
    userId?: Types.ObjectId;
    rawQuery: string;
    parsedFilters: any;
    resultsCount: number;
    createdAt: Date;
    updatedAt: Date;
}

const searchLogSchema = new Schema<ISearchLog>({
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    rawQuery: { type: String, required: true },
    parsedFilters: { type: Schema.Types.Mixed },
    resultsCount: { type: Number, default: 0 }
}, { timestamps: true });

export const SearchLog = mongoose.model<ISearchLog>('SearchLog', searchLogSchema);
