import mongoose, { Model, Schema } from "mongoose";
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'



const hash_rounds = 10

const authSchema = new Schema({
    fullName: {
        type: String,
        required:true
    },
    password: {
        type: String,
        required: true,
        minLength: 6
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    role:{
        type: String,
        enum: ['USER', 'ADMIN'], 
        required: true, 
        default: "USER"
    },
    courses: [
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:'Course'
        }
    ],
}, { timestamps: true })




//  hash user password -------
authSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next()
    this.password = await bcrypt.hash(this.password, hash_rounds)
    next()
})


// compare user password -----
authSchema.methods.isPasswordCorrect = async function (password:string) {
    return await bcrypt.compare(password, this.password)
}


// generate access token and refresh token ----
authSchema.methods.generateAccessToken = function () {
    return jwt.sign({ 
        _id: this._id, 
        role: this.role 
    },
        process.env.AUTH_TOKEN_SECRET_KEY,
        { expiresIn: process.env.AUTH_TOKEN_EXPIRY }
    )
}

const User = mongoose.model('Auth', authSchema)

export default User