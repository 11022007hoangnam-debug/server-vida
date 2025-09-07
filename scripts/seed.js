const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Student = require('../models/student.model');
const Transaction = require('../models/transaction.model');

// Sửa lỗi: Chỉ định đường dẫn chính xác đến file .env ở thư mục gốc
dotenv.config({ path: path.resolve(__dirname, '../.env') });


const SCHOOLS = [
    "Liceu Eiffel de Caxito",
    "Colégio Elizângela Filomena (CEF)",
    "Instituto Médio Politécnico de Malanje",
    "Escola Primária Comandante Dangereux",
    "Complexo Escolar Privado Internacional (CEPI)"
];

const INITIAL_BALANCE = 266666.67;
const TOTAL_STUDENTS = 450;
const STUDENTS_PER_SCHOOL = TOTAL_STUDENTS / SCHOOLS.length;

const connectDB = async () => {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error('Biến MONGODB_URI không được tìm thấy trong file .env. Vui lòng kiểm tra lại file .env.');
        }
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Kết nối MongoDB thành công để nạp dữ liệu.');
    } catch (err) {
        console.error('❌ Lỗi kết nối MongoDB:', err.message);
        process.exit(1);
    }
};

const seedDatabase = async () => {
    await connectDB();

    try {
        console.log('🔥 Đang xóa dữ liệu học sinh và giao dịch cũ...');
        await Student.deleteMany({});
        await Transaction.deleteMany({});
        console.log('🧹 Dữ liệu cũ đã được dọn dẹp.');

        console.log('🌱 Bắt đầu gieo mầm dữ liệu mới...');
        const students = [];
        const baseBiNumber = 12345678910; 

        for (let i = 1; i <= TOTAL_STUDENTS; i++) {
            const schoolIndex = Math.floor((i - 1) / STUDENTS_PER_SCHOOL);
            const school = SCHOOLS[schoolIndex];
            
            const student = new Student({
                fullName: `Estudante ${i}`,
                biNumber: `0${baseBiNumber + i}BA`,
                phone: `9${String(Math.floor(10000000 + Math.random() * 90000000))}`,
                school: school,
                balance: INITIAL_BALANCE
            });
            students.push(student);
        }

        await Student.insertMany(students);

        SCHOOLS.forEach(school => {
            console.log(`-> Đã nạp ${STUDENTS_PER_SCHOOL} học sinh cho trường: ${school}`);
        });

        console.log('✅ Nạp dữ liệu thành công!');

    } catch (error) {
        console.error('❌ Lỗi trong quá trình nạp dữ liệu:', error.message);
    } finally {
        await mongoose.disconnect();
        console.log('🔌 Đã ngắt kết nối MongoDB.');
    }
};

seedDatabase();