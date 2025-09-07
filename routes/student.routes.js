<<<<<<< HEAD
const express = require('express');
const router = express.Router();
const Student = require('../models/student.model');
const Transaction = require('../models/transaction.model');

// --- LẤY TẤT CẢ HỌC SINH ---
router.get('/', async (req, res) => {
    try {
        const students = await Student.find().sort({ fullName: 1 });
        res.status(200).json(students);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server khi lấy danh sách học sinh.' });
    }
});

// --- TÌM KIẾM HỌC SINH (CHO APP NHÂN VIÊN) ---
router.post('/search', async (req, res) => {
    try {
        const { fullName, biNumber } = req.body;
        if (!fullName || !biNumber) {
            return res.status(400).json({ message: 'Vui lòng cung cấp Tên và số B.I.' });
        }
        const student = await Student.findOne({ 
            fullName: { $regex: `^${fullName}`, $options: 'i' },
            biNumber: biNumber 
        });

        if (student) {
            res.status(200).json(student);
        } else {
            res.status(404).json({ message: 'Học sinh không được tìm thấy.' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server khi tìm kiếm học sinh.' });
    }
});

// --- (MỚI) TẠO MỘT HỌC SINH MỚI ---
router.post('/', async (req, res) => {
    try {
        const { fullName, biNumber, phone, school, balance } = req.body;
        const io = req.io;

        const existingStudent = await Student.findOne({ biNumber });
        if (existingStudent) {
            return res.status(400).json({ message: 'Số B.I này đã tồn tại trong hệ thống.' });
        }

        const newStudent = new Student({ fullName, biNumber, phone, school, balance });
        await newStudent.save();

        if(io) io.emit('dataUpdated', { message: 'Một học sinh mới đã được thêm.' });
        res.status(201).json(newStudent);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server khi tạo học sinh mới.', error: error.message });
    }
});

// --- (MỚI) CẬP NHẬT THÔNG TIN HỌC SINH ---
router.put('/:studentId', async (req, res) => {
    try {
        const { studentId } = req.params;
        const updateData = req.body;
        const io = req.io;

        const updatedStudent = await Student.findByIdAndUpdate(studentId, updateData, { new: true });
        if (!updatedStudent) {
            return res.status(404).json({ message: 'Không tìm thấy học sinh để cập nhật.' });
        }

        if(io) io.emit('dataUpdated', { message: `Thông tin của ${updatedStudent.fullName} đã được cập nhật.` });
        res.status(200).json(updatedStudent);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server khi cập nhật thông tin.', error: error.message });
    }
});

// --- (MỚI) XÓA MỘT HỌC SINH ---
router.delete('/:studentId', async (req, res) => {
    try {
        const { studentId } = req.params;
        const io = req.io;

        // Xóa tất cả giao dịch liên quan trước
        await Transaction.deleteMany({ student: studentId });
        
        // Sau đó xóa học sinh
        const deletedStudent = await Student.findByIdAndDelete(studentId);
        if (!deletedStudent) {
            return res.status(404).json({ message: 'Không tìm thấy học sinh để xóa.' });
        }

        if(io) io.emit('dataUpdated', { message: `Hồ sơ của ${deletedStudent.fullName} đã được xóa.` });
        res.status(200).json({ message: 'Học sinh và các giao dịch liên quan đã được xóa thành công.' });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server khi xóa học sinh.', error: error.message });
    }
});

=======
const express = require('express');
const router = express.Router();
const Student = require('../models/student.model');
const Transaction = require('../models/transaction.model');

// --- LẤY TẤT CẢ HỌC SINH ---
router.get('/', async (req, res) => {
    try {
        const students = await Student.find().sort({ fullName: 1 });
        res.status(200).json(students);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server khi lấy danh sách học sinh.' });
    }
});

// --- TÌM KIẾM HỌC SINH (CHO APP NHÂN VIÊN) ---
router.post('/search', async (req, res) => {
    try {
        const { fullName, biNumber } = req.body;
        if (!fullName || !biNumber) {
            return res.status(400).json({ message: 'Vui lòng cung cấp Tên và số B.I.' });
        }
        const student = await Student.findOne({ 
            fullName: { $regex: `^${fullName}`, $options: 'i' },
            biNumber: biNumber 
        });

        if (student) {
            res.status(200).json(student);
        } else {
            res.status(404).json({ message: 'Học sinh không được tìm thấy.' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server khi tìm kiếm học sinh.' });
    }
});

// --- (MỚI) TẠO MỘT HỌC SINH MỚI ---
router.post('/', async (req, res) => {
    try {
        const { fullName, biNumber, phone, school, balance } = req.body;
        const io = req.io;

        const existingStudent = await Student.findOne({ biNumber });
        if (existingStudent) {
            return res.status(400).json({ message: 'Số B.I này đã tồn tại trong hệ thống.' });
        }

        const newStudent = new Student({ fullName, biNumber, phone, school, balance });
        await newStudent.save();

        if(io) io.emit('dataUpdated', { message: 'Một học sinh mới đã được thêm.' });
        res.status(201).json(newStudent);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server khi tạo học sinh mới.', error: error.message });
    }
});

// --- (MỚI) CẬP NHẬT THÔNG TIN HỌC SINH ---
router.put('/:studentId', async (req, res) => {
    try {
        const { studentId } = req.params;
        const updateData = req.body;
        const io = req.io;

        const updatedStudent = await Student.findByIdAndUpdate(studentId, updateData, { new: true });
        if (!updatedStudent) {
            return res.status(404).json({ message: 'Không tìm thấy học sinh để cập nhật.' });
        }

        if(io) io.emit('dataUpdated', { message: `Thông tin của ${updatedStudent.fullName} đã được cập nhật.` });
        res.status(200).json(updatedStudent);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server khi cập nhật thông tin.', error: error.message });
    }
});

// --- (MỚI) XÓA MỘT HỌC SINH ---
router.delete('/:studentId', async (req, res) => {
    try {
        const { studentId } = req.params;
        const io = req.io;

        // Xóa tất cả giao dịch liên quan trước
        await Transaction.deleteMany({ student: studentId });
        
        // Sau đó xóa học sinh
        const deletedStudent = await Student.findByIdAndDelete(studentId);
        if (!deletedStudent) {
            return res.status(404).json({ message: 'Không tìm thấy học sinh để xóa.' });
        }

        if(io) io.emit('dataUpdated', { message: `Hồ sơ của ${deletedStudent.fullName} đã được xóa.` });
        res.status(200).json({ message: 'Học sinh và các giao dịch liên quan đã được xóa thành công.' });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server khi xóa học sinh.', error: error.message });
    }
});

>>>>>>> 85bf0fce7bead4215eaa0e9183c5e18237442e2c
module.exports = router;