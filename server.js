require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const path = require('path');

// Import our models
const User = require('./models/User');
const Attendance = require('./models/Attendance');

const app = express();

// Middleware to parse JSON and serve our static frontend files
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('✅ Connected to MongoDB successfully!'))
    .catch(err => console.error('❌ MongoDB connection error:', err));


// --- API ROUTES ---

// 1. Login Route
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        // Find the user
        const user = await User.findOne({ username });
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Check password (in a real app, use bcrypt.compare here. 
        // We're keeping it simple for the prototype if plain text, 
        // but let's assume we used bcrypt to hash it during signup)
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Give them a token so they stay logged in
        const token = jwt.sign(
            { id: user._id, role: user.role, name: user.fullName }, 
            process.env.JWT_SECRET, 
            { expiresIn: '1h' }
        );

        res.json({ token, role: user.role, name: user.fullName });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// 2. Get all students (for the teacher dashboard)
app.get('/api/students', async (req, res) => {
    try {
        const students = await User.find({ role: 'student' }).select('-password');
        res.json(students);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching students' });
    }
});

// 3. Mark Attendance
app.post('/api/attendance', async (req, res) => {
    try {
        const { records, date } = req.body; // records is an array of { studentId, status }
        
        // Loop through the submitted records and save them
        for (let record of records) {
            // Check if attendance already exists for this student on this date
            const startOfDay = new Date(date).setHours(0,0,0,0);
            const endOfDay = new Date(date).setHours(23,59,59,999);

            await Attendance.findOneAndUpdate(
                { 
                    studentId: record.studentId, 
                    date: { $gte: startOfDay, $lte: endOfDay } 
                },
                { status: record.status, date: new Date(date) },
                { upsert: true, new: true } // Upsert means "Update if exists, insert if it doesn't"
            );
        }

        res.json({ message: 'Attendance saved successfully!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Failed to save attendance' });
    }
});

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
});