import RoomModel from "../models/room.models.js";
import RoomMemberModel from "../models/member.models.js";
import { io } from "../../server.js";
import { sendPushAlert } from "../../utils/sendPush.js";

const createRoom = async (req, res) => {
    try {
        const { name, code, limit } = req.body;

        if (!name || !code || !limit) {
            return res.status(400).json({ message: "all fields are required" });
        }

        await RoomModel.create({ name, code, limit, createdBy: req.user.userId });

        res.status(200).json({ message: "room created successfully" })
    } catch (error) {
        res.status(500).json({ message: "error while creating the room", error: error.message });
    }
}


const deleteRoom = async (req, res) => {
    try {
        const room = await RoomModel.findOne({ createdBy: req.user.userId });
        if (!room) {
            return res.status(404).json({ message: "No room found for this user" });
        }

        await RoomMemberModel.deleteMany({ roomId: room._id });
        await RoomModel.findByIdAndDelete(room._id);

        // Notify everyone in that room that it has been deleted
        io.to(room.code).emit("roomDeleted", {
            message: "This room has been deleted by the host.",
        });

        // Clean up the Socket.IO room so old sockets aren't stuck in it
        io.in(room.code).socketsLeave(room.code);

        return res.status(200).json({ message: "Room deleted successfully" });
    } catch (error) {
        return res.status(500).json({
            message: "error while deleting the room",
            error: error.message,
        });
    }
};


const add = async (req, res) => {
    try {
        const { name } = req.body;

        if (!name?.trim()) {
            return res.status(400).json({ message: "Invalid request" });
        }

        const room = await RoomModel.findOne({ createdBy: req.user.userId });

        if (!room) {
            return res.status(404).json({ message: "User doesn't have a room" });
        }

        if (room.status !== "open") {
            return res.status(400).json({ message: `Room is ${room.status}` });
        }

        const totalMembers = await RoomMemberModel.countDocuments({
            roomId: room._id,
        });

        const member = await RoomMemberModel.create({
            roomId: room._id,
            userId: null,
            name: name.trim(),
            memberNumber: totalMembers + 1
        });

        if (totalMembers + 1 >= room.limit) {
            room.status = "full";
            await room.save();
        }

        if (room.currentNumber === 0) {
            room.currentNumber = 1;
            await room.save();
            io.to(room.code).emit("roomUpdated", {
                currentNumber: room.currentNumber,
                currentMemberName: name || null,
            });
        }

        return res.status(201).json({
            message: "Member added successfully",
            memberNumber: member.memberNumber
        });
    } catch (error) {
        return res.status(500).json({
            message: "error while adding the member",
            error: error.message,
        });
    }
};

const join = async (req, res) => {
    try {
        const { code } = req.body;
        const userId = req.user.userId;

        const room = await RoomModel.findOne({ code });
        if (!room) {
            return res.status(404).json({ message: "Room not found" });
        }

        if (room.status !== "open") {
            return res.status(400).json({ message: `Room is ${room.status}` });
        }

        if (room.createdBy.toString() === userId) {
            return res.status(400).json({ message: "Host cannot join their own room" });
        }

        const isInRoom = await RoomMemberModel.findOne({userId: userId,status: "active"});

        if(isInRoom){
            return res.status(400).json({
                message: "can't join two room at once or a single one twice"
            });
        }

        const totalMembers = await RoomMemberModel.countDocuments({
            roomId: room._id,
        });

        if (totalMembers === 0) {
            return res.status(400).json({
                message: "go to the counter"
            })
        }
        const member = await RoomMemberModel.create({
            roomId: room._id,
            userId: userId || undefined, // ensures falsy values like "" or null trigger the check cleanly
            name: userId ? undefined : offlineName, // pass name only when offline
            memberNumber: totalMembers + 1,
        });

        if (totalMembers + 1 >= room.limit) {
            room.status = "full";
            await room.save();
        }

        if (room.currentNumber === 0) {
            room.currentNumber = 1;
            await room.save();
            io.to(room.code).emit("roomUpdated", {
                currentNumber: room.currentNumber,
                currentMemberName: next.userId?.name || next.name || null,
            });    
        }

        return res.status(201).json({
            message: "Joined room successfully",
            member,
        });
    } catch (error) {
        res.status(500).json({
            message: "error while joining the room",
            error: error.message,
        });
    }
};


const exit = async (req,res) => {
    try {
        const userId = req.user.userId;

        const member = await RoomMemberModel.findOne({userId : userId,status: "active"});

        if(!member) {
            return res.status(400).json({
                message: "user is not present in any room"
            });
        }

        member.status = "left";
        await member.save();

        return res.status(200).json({
            message: "member exited successfully"
        })
    } catch (error) {
        res.status(500).json({
            message: "error while exiting the room"
        })
    }
}


const nextMember = async (req, res) => {
    try {
        const room = await RoomModel.findOne({ createdBy: req.user.userId });

        if (!room) {
            return res.status(404).json({ message: "No room found for this user" });
        }

        // Find the next active member whose memberNumber is greater than currentNumber
        const next = await RoomMemberModel.findOne({
            roomId: room._id,
            status: "active",
            memberNumber: { $gt: room.currentNumber },
        })
            .sort({ memberNumber: 1 })
            .populate("userId", "name email");

        if (!next) {
            return res.status(404).json({
                message: "No more active members in the queue",
                currentNumber: room.currentNumber,
            });
        }

        room.currentNumber = next.memberNumber;
        await room.save();

        RoomMemberModel.find({
            roomId: room._id,
            status: "active",
            memberNumber: { $gte: room.currentNumber },
        })
            .sort({ memberNumber: 1 })
            .limit(6)
            .then((upcomingMembers) => {
                const nowServing = upcomingMembers[0];
                const fiveAhead = upcomingMembers[5];

                if (nowServing?.pushSubscription) {
                    sendPushAlert(
                        nowServing.pushSubscription,
                        `It's your turn at ${room.name}!`,
                        `Token #${nowServing.memberNumber} is now being served.`
                    ).catch(() => {});
                }

                if (fiveAhead?.pushSubscription) {
                    sendPushAlert(
                        fiveAhead.pushSubscription,
                        `Almost your turn at ${room.name}`,
                        `Only 5 active people ahead of token #${fiveAhead.memberNumber}.`
                    ).catch(() => {});
                }
            })
            .catch(() => {});

        io.to(room.code).emit("roomUpdated", {
            currentNumber: room.currentNumber,
            currentMemberName: next.userId?.name || next.name || null,
        });

        return res.status(200).json({
            message: "Moved to next member",
        });
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error",
            error: error.message,
        });
    }
};

const saveSubscription = async (req, res) => {
    try {
        const { subscription } = req.body;
        const userId = req.user.userId;

        if (!subscription) {
            return res.status(400).json({ message: "subscription is required" });
        }

        const member = await RoomMemberModel.findOne({ userId, status: "active" });

        if (!member) {
            return res.status(404).json({ message: "No active room membership found" });
        }

        member.pushSubscription = subscription;
        await member.save();

        return res.status(200).json({ message: "Subscription saved" });
    } catch (error) {
        return res.status(500).json({
            message: "error while saving subscription",
            error: error.message,
        });
    }
};

const getMyRoom = async (req, res) => {
    try {
        const room = await RoomModel.findOne({ createdBy: req.user.userId });

        if (!room) {
            return res.status(404).json({ message: "No room found for this user" });
        }

        let currentMemberName = null;

        if (room.currentNumber > 0) {
            const currentMember = await RoomMemberModel.findOne({
                roomId: room._id,
                memberNumber: room.currentNumber,
            }).populate("userId", "name");

            if (currentMember) {
                currentMemberName = currentMember.userId?.name || currentMember.name;
            }
        }

        return res.status(200).json({
            room: room,
            currentNumber: room.currentNumber,
            name: currentMemberName,
        });
    } catch (error) {
        return res.status(500).json({
            message: "error while getting your room",
            error: error.message,
        });
    }
};


const getRoom = async (req, res) => {
    try {
        const { code } = req.body || {};
        const userId = req.user.userId;

        let room;
        let myEntry = null;

        myEntry = await RoomMemberModel.findOne({
            userId: userId,
            status: "active"
        });

        if (!myEntry) {

            if (code?.trim()) {
                room = await RoomModel.findOne({ code: code.trim() });
                if (!room) {
                    return res.status(404).json({ message: "Room not found" });
                }

                return res.status(200).json({
                    room,
                    currentNumber: room.currentNumber,
                    myNumber: myEntry ? myEntry.memberNumber : null,
                    peopleAhead: myEntry
                        ? Math.max(0, myEntry.memberNumber - room.currentNumber)
                        : null,
                });
            }
            return res.status(404).json({ message: "Not in any room" });
        }

        room = await RoomModel.findById(myEntry.roomId);
        if (!room) {
            return res.status(404).json({ message: "Room not found" });
        }

        return res.status(200).json({
            room,
            currentNumber: room.currentNumber,
            myNumber: myEntry ? myEntry.memberNumber : null,
            peopleAhead: myEntry
                ? Math.max(0, myEntry.memberNumber - room.currentNumber)
                : null,
        });
    } catch (error) {
        return res.status(500).json({
            message: "error while getting the room",
            error: error.message,
        });
    }
};




export default {
    createRoom,
    deleteRoom,
    add,
    join,
    nextMember,
    saveSubscription,
    getMyRoom,
    getRoom,
    exit
}