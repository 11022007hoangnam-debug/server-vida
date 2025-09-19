// scripts/importMaster.js
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const csv = require('csv-parser');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const Student = require('../models/student.model');
const Transaction = require('../models/transaction.model');

const normalizeName = (name) => {
    if (!name || typeof name !== 'string') return '';
    return name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s/g, '');
};
const parseCurrency = (currencyString) => {
    if (typeof currencyString !== 'string') return 0;
    const numberString = currencyString.replace(/\s/g, '').replace(',', '.');
    return parseFloat(numberString) || 0;
};

const importAllData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Kết nối MongoDB thành công.');

        console.log('🔥 Đang xóa toàn bộ dữ liệu cũ...');
        await Transaction.deleteMany({});
        await Student.deleteMany({});
        console.log('🗑️ Dữ liệu cũ đã được dọn dẹp.');

        const studentDataMap = new Map();
        const studentCsvPath = path.resolve(__dirname, '../data.csv');
        await new Promise((resolve, reject) => {
            fs.createReadStream(studentCsvPath).pipe(csv())
                .on('data', (row) => studentDataMap.set(normalizeName(row.fullName), row))
                .on('error', reject)
                .on('end', resolve);
        });
        console.log(`✅ Đã đọc ${studentDataMap.size} bệnh nhân từ data.csv.`);

        const transactionsByStudent = new Map();
        const transactionCsvPath = path.resolve(__dirname, '../transactions.csv');
        await new Promise((resolve, reject) => {
            fs.createReadStream(transactionCsvPath).pipe(csv())
                .on('data', (row) => {
                    const normalizedName = normalizeName(row.student_fullName);
                    if (!transactionsByStudent.has(normalizedName)) {
                        transactionsByStudent.set(normalizedName, []);
                    }
                    transactionsByStudent.get(normalizedName).push(row);
                })
                .on('error', reject)
                .on('end', resolve);
        });
        console.log(`✅ Đã đọc và nhóm các giao dịch.`);

        console.log('🌱 Bắt đầu xử lý và nạp dữ liệu tổng hợp...');
        let studentCount = 0;
        let transactionCount = 0;
        
        for (const [normalizedName, studentRow] of studentDataMap.entries()) {
            const finalBalance = parseCurrency(studentRow.balance);
            const newStudent = new Student({
                fullName: studentRow.fullName,
                biNumber: studentRow.biNumber,
                dateOfBirth: studentRow.dateOfBirth && studentRow.dateOfBirth !== '0000-00-00' ? new Date(studentRow.dateOfBirth) : null,
                phone: studentRow.phone,
                school: studentRow.school,
                balance: finalBalance
            });
            await newStudent.save();
            studentCount++;

            const historicalTransactions = transactionsByStudent.get(normalizedName) || [];
            if (historicalTransactions.length > 0) {
                historicalTransactions.sort((a, b) => new Date(b.transactionDate) - new Date(a.transactionDate));
                let subsequentBalance = finalBalance;
                const transactionsToSave = [];

                for (const txRow of historicalTransactions) {
                    const amount = parseCurrency(txRow.amount);
                    
                    const transactionDocument = {
                        student: newStudent._id,
                        service: txRow.service,
                        amount: amount,
                        attendedBy: txRow.attendedBy,
                        createdAt: new Date(txRow.transactionDate),
                        // <<< SỬA LỖI Ở ĐÂY >>>
                        department: 'Farmácia', 
                        type: 'Thanh toán',
                        newBalance: subsequentBalance
                    };
                    transactionsToSave.push(transactionDocument);
                    subsequentBalance += amount;
                }
                
                await Transaction.insertMany(transactionsToSave);
                transactionCount += transactionsToSave.length;
            }
        }

        console.log('\n--- KẾT QUẢ ---');
        console.log(`🎉 Đã nạp thành công ${studentCount} bệnh nhân.`);
        console.log(`🎉 Đã nạp thành công ${transactionCount} lịch sử giao dịch.`);
        console.log('------------------');

    } catch (error) {
        console.error('❌ Lỗi nghiêm trọng trong quá trình import:', error);
    } finally {
        await mongoose.disconnect();
        console.log('🔌 Đã ngắt kết nối MongoDB.');
    }
};

importAllData();