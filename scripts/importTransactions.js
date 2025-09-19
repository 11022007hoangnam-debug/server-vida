// scripts/importTransactions.js
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const csv = require('csv-parser');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const Student = require('../models/student.model');
const Transaction = require('../models/transaction.model');

// <<< NÂNG CẤP: Hàm mới để đọc số tiền đúng định dạng >>>
// Chuyển "32 860,00" thành 32860.00
const parseCurrency = (currencyString) => {
    if (typeof currencyString !== 'string') {
        return 0;
    }
    // Xóa dấu cách ngăn cách hàng nghìn và thay dấu phẩy thập phân bằng dấu chấm
    const numberString = currencyString.replace(/\s/g, '').replace(',', '.');
    return parseFloat(numberString) || 0;
};

const normalizeName = (name) => {
    if (!name || typeof name !== 'string') return '';
    return name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s/g, '');
};

const importTransactions = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Kết nối MongoDB thành công.');

        await Transaction.deleteMany({ type: 'Histórico de Despesas' });
        console.log('🗑️ Đã dọn dẹp các giao dịch tổng hợp cũ.');

        const allDbStudents = await Student.find({});
        const studentLookupMap = new Map();
        allDbStudents.forEach(student => {
            const normalized = normalizeName(student.fullName);
            if (normalized) studentLookupMap.set(normalized, student);
        });
        console.log(`✅ Đã tạo bản đồ tra cứu cho ${studentLookupMap.size} bệnh nhân.`);

        const transactionsFromCsv = [];
        const csvFilePath = path.resolve(__dirname, '../transactions.csv');
        await new Promise((resolve, reject) => {
            fs.createReadStream(csvFilePath)
                .pipe(csv())
                .on('data', (data) => transactionsFromCsv.push(data))
                .on('error', reject)
                .on('end', resolve);
        });

        console.log(`🌱 Đã đọc xong ${transactionsFromCsv.length} giao dịch. Bắt đầu xử lý...`);
        let successCount = 0;
        let failedCount = 0;

        for (const row of transactionsFromCsv) {
            const normalizedTransactionName = normalizeName(row.student_fullName);
            const student = studentLookupMap.get(normalizedTransactionName); 

            if (student) {
                const newTransaction = new Transaction({
                    student: student._id,
                    service: row.service,
                    amount: parseCurrency(row.amount), // <<< SỬA LỖI Ở ĐÂY
                    attendedBy: row.attendedBy,
                    createdAt: new Date(row.transactionDate),
                    department: 'Pharmacia',
                    type: 'Thanh toán', 
                    newBalance: 0 // <<< Giữ nguyên là 0 cho giao dịch cũ
                });
                await newTransaction.save();
                successCount++;
            } else {
                failedCount++;
            }
        }

        console.log('\n--- KẾT QUẢ ---');
        console.log(`🎉 Đã nạp thành công ${successCount} lịch sử giao dịch.`);
        if (failedCount > 0) {
            console.log(`❌ Có ${failedCount} giao dịch không thể xử lý.`);
        }
        console.log('------------------');

    } catch (error) {
        console.error('❌ Lỗi nghiêm trọng:', error);
    } finally {
        await mongoose.disconnect();
        console.log('🔌 Đã ngắt kết nối MongoDB.');
    }
};

importTransactions();