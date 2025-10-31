// DOM Elements
const addStudentForm = document.getElementById('addStudentForm');
const editStudentForm = document.getElementById('editStudentForm');
const studentsTable = document.getElementById('studentsTable');
const editModal = document.getElementById('editModal');

// Load students when page loads
document.addEventListener('DOMContentLoaded', loadStudents);

// Add student form submission
addStudentForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('name').value,
        course: document.getElementById('course').value,
        age: parseInt(document.getElementById('age').value)
    };

    try {
        const response = await fetch('/student', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        if (response.ok) {
            addStudentForm.reset();
            loadStudents();
        } else {
            const error = await response.json();
            alert('Error: ' + error.message);
        }
    } catch (error) {
        alert('Error adding student: ' + error.message);
    }
});

// Load all students
async function loadStudents() {
    try {
        const response = await fetch('/student');
        const students = await response.json();
        
        const tbody = studentsTable.querySelector('tbody');
        tbody.innerHTML = '';
        
        students.forEach(student => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${student.id}</td>
                <td>${student.name}</td>
                <td>${student.course}</td>
                <td>${student.age}</td>
                <td>
                    <button class="edit-btn" data-id="${student.id}">Edit</button>
                    <button class="delete-btn" onclick="deleteStudent(${student.id})">Delete</button>
                </td>
            `;
            // Store student data in row for easy access
            row.dataset.student = JSON.stringify(student);
            tbody.appendChild(row);
        });

        // Add event listeners for edit buttons (event delegation)
        tbody.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', function(e) {
                const tr = e.target.closest('tr');
                const student = JSON.parse(tr.dataset.student);
                openEditModal(student);
            });
        });
    } catch (error) {
        alert('Error loading students: ' + error.message);
    }
}

// Open edit modal
function openEditModal(student) {
    document.getElementById('editId').value = student.id;
    document.getElementById('editName').value = student.name;
    document.getElementById('editCourse').value = student.course;
    document.getElementById('editAge').value = student.age;
    editModal.style.display = 'block';
}

// Close edit modal
function closeModal() {
    editModal.style.display = 'none';
}

// Edit student form submission
editStudentForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const studentId = document.getElementById('editId').value;
    const formData = {
        name: document.getElementById('editName').value,
        course: document.getElementById('editCourse').value,
        age: parseInt(document.getElementById('editAge').value)
    };

    try {
        const response = await fetch(`/student/${studentId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        if (response.ok) {
            closeModal();
            loadStudents();
        } else {
            const error = await response.json();
            alert('Error: ' + error.message);
        }
    } catch (error) {
        alert('Error updating student: ' + error.message);
    }
});

// Delete student
async function deleteStudent(id) {
    if (!confirm('Are you sure you want to delete this student?')) {
        return;
    }

    try {
        const response = await fetch(`/student/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            loadStudents();
        } else {
            const error = await response.json();
            alert('Error: ' + error.message);
        }
    } catch (error) {
        alert('Error deleting student: ' + error.message);
    }
}