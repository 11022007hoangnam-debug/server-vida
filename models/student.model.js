<<<<<<< HEAD
const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true,
        trim: true
    },
    biNumber: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    balance: {
        type: Number,
        required: true,
        default: 0
    },
    school: {
        type: String,
        required: true,
        trim: true
    },
    phone: {
        type: String,
        required: false, // Không bắt buộc
        trim: true
    }
}, {
    timestamps: true // Tự động thêm createdAt và updatedAt
});

const Student = mongoose.model('Student', studentSchema);

=======
const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true,
        trim: true
    },
    biNumber: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    balance: {
        type: Number,
        required: true,
        default: 0
    },
    school: {
        type: String,
        required: true,
        trim: true
    },
    phone: {
        type: String,
        required: false, // Không bắt buộc
        trim: true
    }
}, {
    timestamps: true // Tự động thêm createdAt và updatedAt
});

const Student = mongoose.model('Student', studentSchema);

>>>>>>> 85bf0fce7bead4215eaa0e9183c5e18237442e2c
module.exports = Student;