const express = require('express');
const router = express.Router();
const Student = require('../models/student.model');
const Transaction = require('../models/transaction.model');
const mongoose = require('mongoose');

// --- LẤY LỊCH SỬ GIAO DỊCH CỦA MỘT HỌC SINH ---
router.get('/:studentId', async (req, res) => {
    try {
        const { studentId } = req.params;
        const transactions = await Transaction.find({ student: studentId }).sort({ createdAt: -1 });
        res.status(200).json(transactions);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server khi lấy lịch sử giao dịch.' });
    }
});

// --- TẠO MỘT GIAO DỊCH MỚI ---
router.post('/', async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        const { studentId, service, amount, attendedBy, department } = req.body;
        const io = req.io;

        const student = await Student.findById(studentId).session(session);
        if (!student) {
            throw new Error('Học sinh không tồn tại.');
        }

        if (student.balance < amount) {
            throw new Error('Số dư không đủ để thực hiện giao dịch.');
        }

        const newBalance = student.balance - amount;

        const newTransaction = new Transaction({
            student: studentId,
            service,
            amount,
            newBalance,
            attendedBy,
            department
        });

        await newTransaction.save({ session });
        
        student.balance = newBalance;
        await student.save({ session });
        
        await session.commitTransaction();

        if (io) io.emit('dataUpdated', { message: `Giao dịch mới cho ${student.fullName} đã được ghi nhận.` });
        res.status(201).json(newTransaction);

    } catch (error) {
        await session.abortTransaction();
        res.status(500).json({ message: 'Lỗi khi tạo giao dịch.', error: error.message });
    } finally {
        session.endSession();
    }
});

module.exports = router;