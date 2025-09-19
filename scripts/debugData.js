// scripts/debugData.js
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');

// Hàm để phân tích một chuỗi, trả về độ dài và mã ký tự
const analyzeString = (str) => {
    const charCodes = [];
    for (let i = 0; i < str.length; i++) {
        charCodes.push(str.charCodeAt(i));
    }
    return {
        length: str.length,
        chars: str.split(''),
        codes: charCodes
    };
};

const debugData = async () => {
    try {
        console.log('--- Bắt đầu chẩn đoán dữ liệu ---');
        const studentsDataPath = path.resolve(__dirname, '../data.csv');
        const transactionsDataPath = path.resolve(__dirname, '../transactions.csv');

        // 1. Đọc tất cả tên từ file data.csv (file chuẩn) vào một Set
        const studentNames = new Set();
        const studentNameDetails = new Map();

        await new Promise((resolve, reject) => {
            fs.createReadStream(studentsDataPath)
                .pipe(csv())
                .on('data', (row) => {
                    if (row.fullName) {
                        const trimmedName = row.fullName.trim();
                        studentNames.add(trimmedName);
                        // Lưu lại tên gốc để so sánh
                        studentNameDetails.set(trimmedName.toLowerCase().replace(/\s/g, ''), { original: row.fullName });
                    }
                })
                .on('error', reject)
                .on('end', resolve);
        });

        console.log(`✅ Đã đọc ${studentNames.size} tên bệnh nhân từ file data.csv.`);

        // 2. Đọc file transactions.csv và tìm dòng đầu tiên không khớp
        let firstMismatchFound = false;
        await new Promise((resolve, reject) => {
            let rowCount = 1;
            fs.createReadStream(transactionsDataPath)
                .pipe(csv())
                .on('data', (row) => {
                    if (firstMismatchFound) return; // Dừng lại sau khi tìm thấy lỗi đầu tiên

                    if (row.student_fullName) {
                        const transactionName = row.student_fullName.trim();
                        
                        // Nếu tên trong file transaction không có trong danh sách tên chuẩn
                        if (!studentNames.has(transactionName)) {
                            firstMismatchFound = true;
                            console.log(`\n\n❌❌❌ PHÁT HIỆN DỮ LIỆU KHÔNG KHỚP ĐẦU TIÊN Ở DÒNG ${rowCount + 1} CỦA FILE transactions.csv ❌❌❌`);
                            
                            const transactionAnalysis = analyzeString(row.student_fullName); // Phân tích tên gốc
                            console.log('\n--- Dữ liệu từ transactions.csv ---');
                            console.log(`Tên: "${row.student_fullName}"`);
                            console.log('Độ dài:', transactionAnalysis.length);
                            console.log('Mã ký tự:', transactionAnalysis.codes.join(', '));

                            // Cố gắng tìm tên gần giống nhất trong file data.csv
                            const simplifiedTransactionName = transactionName.toLowerCase().replace(/\s/g, '');
                            const bestMatch = studentNameDetails.get(simplifiedTransactionName);

                            if (bestMatch) {
                                const studentAnalysis = analyzeString(bestMatch.original);
                                console.log('\n--- Dữ liệu gần giống nhất từ data.csv ---');
                                console.log(`Tên: "${bestMatch.original}"`);
                                console.log('Độ dài:', studentAnalysis.length);
                                console.log('Mã ký tự:', studentAnalysis.codes.join(', '));
                                console.log('\n>>> GỢI Ý: Hãy so sánh kỹ "Độ dài" và "Mã ký tự" của hai tên trên để tìm ra sự khác biệt.');
                            } else {
                                console.log('\n--- Không tìm thấy tên nào gần giống trong data.csv ---');
                            }
                        }
                    }
                    rowCount++;
                })
                .on('error', reject)
                .on('end', () => {
                    if (!firstMismatchFound) {
                        console.log('\n✅✅✅ Chúc mừng! Không tìm thấy sự khác biệt nào giữa hai file.');
                    }
                    resolve();
                });
        });

    } catch (error) {
        console.error('Đã có lỗi xảy ra khi đọc file:', error);
    }
};

debugData();