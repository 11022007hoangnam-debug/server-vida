const express = require('express');
const mongoose = require('mongoose');
const http = require('http');
const { Server } = require("socket.io");
const cors = require('cors');
require('dotenv').config();

// Import models for seeding
const Student = require('./models/student.model');
const Transaction = require('./models/transaction.model');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*", 
        methods: ["GET", "POST", "PUT", "DELETE"]
    }
});

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use((req, res, next) => {
    req.io = io;
    next();
});

const studentRoutes = require('./routes/student.routes');
const transactionRoutes = require('./routes/transaction.routes.js');
app.use('/api/students', studentRoutes);
app.use('/api/transactions', transactionRoutes);

// (MỚI) Function to seed the database
const seedDatabase = async () => {
    try {
        const studentCount = await Student.countDocuments();
        if (studentCount > 0) {
            console.log('✅ Database đã có dữ liệu. Bỏ qua bước nạp dữ liệu.');
            return;
        }

        console.log('🌱 Database trống. Bắt đầu nạp dữ liệu ban đầu...');
        await Transaction.deleteMany({});
        await Student.deleteMany({});

        const schools = [
            "Liceu Eiffel de Caxito", "Colégio Elizângela Filomena (CEF)", "Instituto Médio Politécnico de Malanje",
            "Escola Primária Comandante Dangereux", "Complexo Escolar Privado Internacional (CEPI)"
        ];
        const studentsToCreate = [];
        let studentCounter = 1;

        for (const school of schools) {
            for (let i = 0; i < 90; i++) {
                const biNumber = `0123456789${String(studentCounter).padStart(3, '0')}BA`;
                studentsToCreate.push({
                    fullName: `Estudante ${studentCounter}`,
                    biNumber: biNumber,
                    phone: `9xx ${String(Math.floor(100 + Math.random() * 900))} ${String(Math.floor(100 + Math.random() * 900))}`,
                    school: school,
                    balance: 266666.67
                });
                studentCounter++;
            }
        }
        await Student.insertMany(studentsToCreate);
        console.log(`🎉 Nạp dữ liệu ban đầu cho ${studentsToCreate.length} học sinh thành công!`);

    } catch (error) {
        console.error('❌ Lỗi nghiêm trọng khi nạp dữ liệu:', error);
    }
};


mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('✅ Đã kết nối thành công đến MongoDB Atlas!');
        // Chạy hàm nạp dữ liệu ngay sau khi kết nối thành công
        seedDatabase();
    })
    .catch(err => {
        console.error('❌ Lỗi kết nối MongoDB:', err.message);
        process.exit(1);
    });

io.on('connection', (socket) => {
    console.log('✅ Một người quản lý đã kết nối real-time.');
    socket.on('disconnect', () => {
        console.log('❌ Một người quản lý đã ngắt kết nối real-time.');
    });
});

server.listen(PORT, () => {
    console.log(`🚀 Server đang chạy trên cổng ${PORT}`);
});