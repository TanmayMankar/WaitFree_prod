import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
        code: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
        },
        limit: {
            type: Number,
            required: true,
            min: 1,
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique: true
        },
        currentNumber: {
            type: Number,
            default: 0
        },
        status: {
            type: String,
            enum: ['open', 'closed', 'full'],
            default: 'open',
        },
        expiresAt: {
            type: Date,
            default: () => new Date(Date.now() + 24 * 60 * 60 * 1000), // 1 day from creation
        },
    },
    { timestamps: true }
);

// Optional: auto-delete room when expiresAt is reached
roomSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const RoomModel = mongoose.model('Room', roomSchema);
export default RoomModel;