require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('./models/User');

mongoose.connect(process.env.MONGODB_URI)
    .then(async () => {
        console.log('Connected to Database. Creating users...');

        // Hash the password so it's secure
        const hashedPassword = await bcrypt.hash('password123', 10);

        // Create a Teacher
        await User.create({
            username: 'mr_poddar',
            password: hashedPassword,
            role: 'teacher',
            fullName: 'Aritra Poddar'
        });

        // Create a couple of Students
        await User.create({
            username: 'arka',
            password: hashedPassword,
            role: 'student',
            fullName: 'Arka De'
        });
        
        await User.create({
            username: 'ahili',
            password: hashedPassword,
            role: 'student',
            fullName: 'Ahili Roy'
        });

        await User.create({
            username: 'sohini',
            password: hashedPassword,
            role: 'student',
            fullName: 'Sohini Dey'
        });

        console.log('Users created successfully!');
        process.exit();
    })
    .catch(err => console.error(err));