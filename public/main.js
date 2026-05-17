// --- LOGIN LOGIC ---
const loginForm = document.getElementById('loginForm');

if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (response.ok) {
                // Save token to local storage so we know they are logged in
                localStorage.setItem('token', data.token);
                localStorage.setItem('role', data.role);
                
                if(data.role === 'teacher') {
                    window.location.href = '/dashboard.html';
                } else {
                    alert('Student dashboard coming soon!'); // Placeholder for student view
                }
            } else {
                alert(data.message || 'Login failed!');
            }
        } catch (error) {
            console.error('Login error:', error);
            alert('Something went wrong. Please try again.');
        }
    });
}

// --- DASHBOARD LOGIC ---
const attendanceForm = document.getElementById('attendanceForm');
const studentList = document.getElementById('studentList');
const logoutBtn = document.getElementById('logoutBtn');

if (attendanceForm) {
    // 1. Fetch and display students when page loads
    async function loadStudents() {
        const token = localStorage.getItem('token');
        if (!token) {
            window.location.href = '/index.html'; // Kick them out if not logged in
            return;
        }

        try {
            const response = await fetch('/api/students');
            const students = await response.json();
            
            studentList.innerHTML = ''; // Clear loading text
            
            students.forEach(student => {
                const div = document.createElement('div');
                div.className = 'student-item';
                div.innerHTML = `
                    <span>${student.fullName} (${student.username})</span>
                    <div class="status-radios">
                        <label>
                            <input type="radio" name="status-${student._id}" value="Present" checked> Present
                        </label>
                        <label>
                            <input type="radio" name="status-${student._id}" value="Absent"> Absent
                        </label>
                    </div>
                `;
                studentList.appendChild(div);
            });
        } catch (error) {
            console.error('Failed to load students:', error);
        }
    }

    loadStudents();

    // 2. Handle saving the attendance
    attendanceForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const date = document.getElementById('attendanceDate').value;
        const records = [];
        
        // Grab all the radio buttons to see who is present/absent
        const studentDivs = document.querySelectorAll('.student-item');
        studentDivs.forEach(div => {
            const radioGroup = div.querySelector('input[type="radio"]');
            // Extract the student ID from the name attribute (e.g., "status-12345")
            const studentId = radioGroup.name.split('-')[1];
            // Find which radio is actually checked
            const status = div.querySelector(`input[name="status-${studentId}"]:checked`).value;
            
            records.push({ studentId, status });
        });

        // Send to backend
        try {
            const response = await fetch('/api/attendance', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ records, date })
            });

            if (response.ok) {
                alert('Attendance saved successfully!');
            } else {
                alert('Failed to save attendance.');
            }
        } catch (error) {
            console.error('Error saving attendance:', error);
        }
    });

    // 3. Handle Logout
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        window.location.href = '/index.html';
    });
}