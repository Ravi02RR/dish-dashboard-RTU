const mongoose = require('mongoose');

async function connectDB() {
    try {
        await mongoose.connect('mongodb://root:example@localhost:27017/dishDashboard?authSource=admin');
        console.log("Database connected successfully");
    } catch (error) {
        console.error("Database connection error:", error);
        process.exit(1);
    }
}

module.exports = connectDB;
