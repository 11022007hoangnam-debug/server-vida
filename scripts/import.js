// scripts/import.js
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const csv = require('csv-parser');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const Student = require('../models/student.model');
const Transaction = require('../models/transaction.model');

const importData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Kết nối MongoDB thành công.');

        console.log('🔥 Đang xóa toàn bộ dữ liệu cũ (bệnh nhân và giao dịch)...');
        await Transaction.deleteMany({});
        await Student.deleteMany({});
        console.log('🗑️ Dữ liệu cũ đã được dọn dẹp.');

        const results = [];
        const csvFilePath = path.resolve(__dirname, '../data.csv');
        
        await new Promise((resolve, reject) => {
            fs.createReadStream(csvFilePath)
                .pipe(csv())
                .on('data', (data) => results.push(data))
                .on('error', reject)
                .on('end', resolve);
        });
        
        console.log(`🌱 Đã đọc xong ${results.length} bệnh nhân từ file data.csv. Bắt đầu nạp...`);

        const studentsToCreate = results.map(row => {
            let validDateOfBirth = null;
            if (row.dateOfBirth && row.dateOfBirth !== '0000-00-00') {
                validDateOfBirth = row.dateOfBirth;
            }
            return {
                fullName: row.fullName,
                biNumber: row.biNumber,
                dateOfBirth: validDateOfBirth,
                phone: row.phone,
                school: row.school,
                balance: parseFloat(row.balance) || 0
            };
        });

        if (studentsToCreate.length > 0) {
            await Student.insertMany(studentsToCreate);
            console.log(`🎉 Nạp dữ liệu bệnh nhân thành công cho ${studentsToCreate.length} người!`);
        } else {
            console.log('⚠️ Không tìm thấy dữ liệu nào trong file data.csv.');
        }

    } catch (error) {
        console.error('❌ Lỗi nghiêm trọng trong quá trình import:', error);
    } finally {
        await mongoose.disconnect();
        console.log('🔌 Đã ngắt kết nối MongoDB.');
    }
};

importData();