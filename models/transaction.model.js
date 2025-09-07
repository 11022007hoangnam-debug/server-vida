<<<<<<< HEAD
const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    // Tên trường bắt buộc phải là 'student' để khớp với 'ref'
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student', // Tham chiếu đến model 'Student'
        required: [true, "Path 'student' is required."]
    },
    service: {
        type: String,
        required: true
    },
    description: {
        type: String
    },
    amount: {
        type: Number,
        required: true
    },
    newBalance: {
        type: Number,
        required: true
    },
    attendedBy: {
        type: String,
        required: true
    },
    department: {
        type: String,
        required: true
    },
}, {
    timestamps: true // Tự động thêm createdAt và updatedAt
});

const Transaction = mongoose.model('Transaction', transactionSchema);

=======
const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    // Tên trường bắt buộc phải là 'student' để khớp với 'ref'
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student', // Tham chiếu đến model 'Student'
        required: [true, "Path 'student' is required."]
    },
    service: {
        type: String,
        required: true
    },
    description: {
        type: String
    },
    amount: {
        type: Number,
        required: true
    },
    newBalance: {
        type: Number,
        required: true
    },
    attendedBy: {
        type: String,
        required: true
    },
    department: {
        type: String,
        required: true
    },
}, {
    timestamps: true // Tự động thêm createdAt và updatedAt
});

const Transaction = mongoose.model('Transaction', transactionSchema);

>>>>>>> 85bf0fce7bead4215eaa0e9183c5e18237442e2c
module.exports = Transaction;