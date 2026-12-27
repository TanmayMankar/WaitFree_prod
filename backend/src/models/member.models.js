import mongoose from 'mongoose';

const roomMemberSchema = new mongoose.Schema(
  {
    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null, // null for offline/walk-in members
    },
    name: {
      type: String,
      trim: true,
      required: function () {
        return !this.userId; // required only if joining offline
      },
    },
    memberNumber: {
      type: Number,
      required: true,
      min: 1,
    },
    status: {
      type: String,
      enum: ['active', 'left'],
      default: 'active',
    },
    pushSubscription: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
  },
  { timestamps: true }
);

// Prevent the same registered user from joining the same room twice,
// while allowing multiple offline members (userId: null) in the same room.
roomMemberSchema.index(
  { roomId: 1, userId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      userId: { $type: "objectId" },
      status: "active", // or whatever your active status value is
    },
  }
);

// Ensure no two members in the same room get the same memberNumber
roomMemberSchema.index({ roomId: 1, memberNumber: 1 }, { unique: true });

const RoomMemberModel = mongoose.model('RoomMember', roomMemberSchema);
export default RoomMemberModel;