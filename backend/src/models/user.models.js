import mongoose from 'mongoose';


const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
        minlength: [2, 'Name must be at least 2 characters long'],
        maxlength: [20, 'Name cannot exceed 20 characters'],
    },
    email: {
        type: String,
        required: true,
        unique: true,

        lowercase: true,
        trim: true,
        match: [
            /^\S+@\S+\.\S+$/,
            'Please provide a valid email address',
        ],
    },
    password: {
        type: String,
        required: true,
        minlength: [8, 'Password must be at least 8 characters long'],
    },
    refreshToken: {
        type: String,
        default: null,
    },
})


const UserModel = mongoose.model('User', userSchema);



export default UserModel;