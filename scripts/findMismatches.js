// scripts/findMismatches.js
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');

// Hàm chuẩn hóa tên (giống hệt trong script import)
const normalizeName = (name) => {
    if (!name || typeof name !== 'string') return '';
    return name.toLowerCase().replace(/\s/g, '');
};

const findMismatches = async () => {
    try {
        console.log('--- Bắt đầu quét 2 file để tìm dữ liệu không khớp ---');
        const studentsDataPath = path.resolve(__dirname, '../data.csv');
        const transactionsDataPath = path.resolve(__dirname, '../transactions.csv');

        // 1. Đọc tất cả tên từ file data.csv (file chuẩn) và chuẩn hóa chúng
        const normalizedStudentNames = new Set();
        await new Promise((resolve, reject) => {
            fs.createReadStream(studentsDataPath)
                .pipe(csv())
                .on('data', (row) => {
                    if (row.fullName) {
                        normalizedStudentNames.add(normalizeName(row.fullName));
                    }
                })
                .on('error', reject)
                .on('end', resolve);
        });

        console.log(`✅ Đã đọc và chuẩn hóa ${normalizedStudentNames.size} tên từ data.csv.`);

        // 2. Đọc file transactions.csv, chuẩn hóa và tìm những tên không có trong danh sách chuẩn
        const mismatchedNames = new Set();
        await new Promise((resolve, reject) => {
            fs.createReadStream(transactionsDataPath)
                .pipe(csv())
                .on('data', (row) => {
                    if (row.student_fullName) {
                        const normalizedTransactionName = normalizeName(row.student_fullName);
                        if (!normalizedStudentNames.has(normalizedTransactionName)) {
                            // Chỉ thêm tên gốc, chưa qua xử lý để bạn dễ nhận biết
                            mismatchedNames.add(row.student_fullName);
                        }
                    }
                })
                .on('error', reject)
                .on('end', resolve);
        });

        // 3. In ra kết quả cuối cùng
        if (mismatchedNames.size > 0) {
            console.log(`\n❌❌❌ Đã tìm thấy ${mismatchedNames.size} tên duy nhất trong file "transactions.csv" không khớp với file "data.csv":`);
            console.log('--------------------------------------------------');
            mismatchedNames.forEach(name => {
                // In ra tên lỗi trong dấu ngoặc kép để dễ thấy ký tự xuống dòng
                console.log(`- "${name}"`);
            });
            console.log('--------------------------------------------------');
            console.log('>>> GỢI Ý: Hãy sửa lại chính xác những cái tên này trong file transactions.csv của bạn.');
        } else {
            console.log('\n✅✅✅ Chúc mừng! Toàn bộ tên trong transactions.csv đều khớp với data.csv.');
        }

    } catch (error) {
        console.error('Đã có lỗi xảy ra khi đọc file:', error);
    }
};

findMismatches();