<<<<<<< HEAD
const express = require('express');
const router = express.Router();
const Student = require('../models/student.model');
// Sửa lỗi: Thêm dấu "/" vào đường dẫn
const Transaction = require('../models/transaction.model');

// --- TẠO MỘT GIAO DỊCH MỚI ---
router.post('/', async (req, res) => {
    try {
        const { studentId, service, description, amount, attendedBy, department } = req.body;
        const io = req.io;

        if (!studentId || !service || !amount || !attendedBy || !department) {
            return res.status(400).json({ message: 'Vui lòng cung cấp đầy đủ thông tin.' });
        }

        const student = await Student.findById(studentId);
        if (!student) {
            return res.status(404).json({ message: 'Không tìm thấy học sinh.' });
        }

        if (student.balance < amount) {
            return res.status(400).json({ message: 'Số dư không đủ.' });
        }

        const newBalance = student.balance - amount;
        student.balance = newBalance;
        await student.save();

        const newTransaction = new Transaction({
            student: studentId, // Đảm bảo lưu studentId vào đúng trường 'student'
            service,
            description,
            amount,
            newBalance,
            attendedBy,
            department
        });
        await newTransaction.save();
        
        // Phát tín hiệu real-time sau khi giao dịch thành công
        if (io) {
            io.emit('dataUpdated', { message: `Giao dịch mới cho học sinh ${student.fullName}` });
        }
        
        res.status(201).json({ message: 'Giao dịch đã được ghi lại thành công!', transaction: newTransaction });

    } catch (error) {
        console.error("Lỗi khi tạo giao dịch:", error);
        res.status(500).json({ message: 'Lỗi server khi tạo giao dịch.' });
    }
});

// --- LẤY LỊCH SỬ GIAO DỊCH CỦA MỘT HỌC SINH ---
router.get('/:studentId', async (req, res) => {
    try {
        const { studentId } = req.params;
        // Đảm bảo tìm kiếm theo đúng trường 'student'
        const transactions = await Transaction.find({ student: studentId }).sort({ createdAt: -1 });
        res.status(200).json(transactions);
    } catch (error) {
        console.error("Lỗi khi lấy lịch sử giao dịch:", error);
        res.status(500).json({ message: 'Lỗi server khi lấy lịch sử giao dịch.' });
    }
});

=======
const express = require('express');
const router = express.Router();
const Student = require('../models/student.model');
// Sửa lỗi: Thêm dấu "/" vào đường dẫn
const Transaction = require('../models/transaction.model');

// --- TẠO MỘT GIAO DỊCH MỚI ---
router.post('/', async (req, res) => {
    try {
        const { studentId, service, description, amount, attendedBy, department } = req.body;
        const io = req.io;

        if (!studentId || !service || !amount || !attendedBy || !department) {
            return res.status(400).json({ message: 'Vui lòng cung cấp đầy đủ thông tin.' });
        }

        const student = await Student.findById(studentId);
        if (!student) {
            return res.status(404).json({ message: 'Không tìm thấy học sinh.' });
        }

        if (student.balance < amount) {
            return res.status(400).json({ message: 'Số dư không đủ.' });
        }

        const newBalance = student.balance - amount;
        student.balance = newBalance;
        await student.save();

        const newTransaction = new Transaction({
            student: studentId, // Đảm bảo lưu studentId vào đúng trường 'student'
            service,
            description,
            amount,
            newBalance,
            attendedBy,
            department
        });
        await newTransaction.save();
        
        // Phát tín hiệu real-time sau khi giao dịch thành công
        if (io) {
            io.emit('dataUpdated', { message: `Giao dịch mới cho học sinh ${student.fullName}` });
        }
        
        res.status(201).json({ message: 'Giao dịch đã được ghi lại thành công!', transaction: newTransaction });

    } catch (error) {
        console.error("Lỗi khi tạo giao dịch:", error);
        res.status(500).json({ message: 'Lỗi server khi tạo giao dịch.' });
    }
});

// --- LẤY LỊCH SỬ GIAO DỊCH CỦA MỘT HỌC SINH ---
router.get('/:studentId', async (req, res) => {
    try {
        const { studentId } = req.params;
        // Đảm bảo tìm kiếm theo đúng trường 'student'
        const transactions = await Transaction.find({ student: studentId }).sort({ createdAt: -1 });
        res.status(200).json(transactions);
    } catch (error) {
        console.error("Lỗi khi lấy lịch sử giao dịch:", error);
        res.status(500).json({ message: 'Lỗi server khi lấy lịch sử giao dịch.' });
    }
});

>>>>>>> 85bf0fce7bead4215eaa0e9183c5e18237442e2c
module.exports = router;