import mongoose, { Model, Schema } from "mongoose";

const courseSchema = new Schema({
    title: {
        type: String,
        required:true
    },
    description: {
        type: String,
        required: true,
    },
    category: {
        type: String,
    },
    instructor:{
        type: String,
    },
    duration:{
        type: String,
    }
}, { timestamps: true })



const User = mongoose.model('Course', courseSchema)

export default User