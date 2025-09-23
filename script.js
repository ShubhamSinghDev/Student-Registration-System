/**
 * Student Registration System
 * JavaScript functionality for managing student records
 * Features: Add, Edit, Delete, Search, and Local Storage persistence
 */

// Student Management Class
class StudentManager {
    constructor() {
        this.students = this.loadStudents();
        this.currentEditId = null;
        this.initializeEventListeners();
        this.renderStudents();
        this.addDynamicScrollbar();
    }

    // Load students from localStorage
    loadStudents() {
        const stored = localStorage.getItem('students');
        return stored ? JSON.parse(stored) : [];
    }

    // Save students to localStorage
    saveStudents() {
        localStorage.setItem('students', JSON.stringify(this.students));
    }

    // Initialize all event listeners
    initializeEventListeners() {
        const form = document.getElementById('studentForm');
        const searchInput = document.getElementById('searchInput');

        form.addEventListener('submit', (e) => this.handleFormSubmit(e));
        searchInput.addEventListener('input', (e) => this.handleSearch(e));
        
        // Cancel button event listener
        document.getElementById('cancelBtn').addEventListener('click', () => this.cancelEdit());
    }

    // Handle form submission
    handleFormSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const studentData = {
            name: formData.get('studentName').trim(),
            id: formData.get('studentID').trim(),
            email: formData.get('email').trim(),
            contact: formData.get('contactNumber').trim(),
            className: formData.get('className').trim(),
            address: formData.get('address').trim()
        };

        // Validate form data
        if (!this.validateForm(studentData)) {
            return;
        }

        if (this.currentEditId) {
            this.updateStudent(this.currentEditId, studentData);
        } else {
            this.addStudent(studentData);
        }

        this.resetForm();
    }

    // Validate form data
    validateForm(data) {
        let isValid = true;

        // Clear previous errors
        this.clearErrors();

        // Name validation (only letters and spaces)
        const nameRegex = /^[A-Za-z\s]+$/;
        if (!data.name || !nameRegex.test(data.name)) {
            this.showError('nameError', 'Please enter a valid name (letters and spaces only)');
            isValid = false;
        }

        // Student ID validation (numbers only)
        const idRegex = /^\d+$/;
        if (!data.id || !idRegex.test(data.id)) {
            this.showError('idError', 'Student ID must contain numbers only');
            isValid = false;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!data.email || !emailRegex.test(data.email)) {
            this.showError('emailError', 'Please enter a valid email address');
            isValid = false;
        }

        // Contact number validation (at least 10 digits)
        const contactRegex = /^\d{10,}$/;
        if (!data.contact || !contactRegex.test(data.contact)) {
            this.showError('contactError', 'Contact number must be at least 10 digits');
            isValid = false;
        }

        // Class validation
        if (!data.className) {
            this.showError('classError', 'Class name is required');
            isValid = false;
        }

        return isValid;
    }

    // Show error message
    showError(elementId, message) {
        const errorElement = document.getElementById(elementId);
        errorElement.textContent = message;
    }

    // Clear all error messages
    clearErrors() {
        const errorElements = document.querySelectorAll('.error-message');
        errorElements.forEach(element => {
            element.textContent = '';
        });
    }

    // Add new student
    addStudent(studentData) {
        // Check if student ID already exists
        if (this.students.some(student => student.id === studentData.id)) {
            this.showError('idError', 'Student ID already exists');
            return;
        }

        this.students.push({
            ...studentData,
            timestamp: new Date().toISOString()
        });

        this.saveStudents();
        this.renderStudents();
        this.showNotification('Student added successfully!', 'success');
    }

    // Update existing student
    updateStudent(studentId, studentData) {
        const index = this.students.findIndex(student => student.id === studentId);
        if (index !== -1) {
            // Check if new ID conflicts with other students
            if (studentId !== studentData.id && this.students.some(student => student.id === studentData.id)) {
                this.showError('idError', 'Student ID already exists');
                return;
            }

            this.students[index] = { ...studentData, timestamp: this.students[index].timestamp };
            this.saveStudents();
            this.renderStudents();
            this.showNotification('Student updated successfully!', 'success');
        }
    }

    // Delete student
    deleteStudent(studentId) {
        if (confirm('Are you sure you want to delete this student record?')) {
            this.students = this.students.filter(student => student.id !== studentId);
            this.saveStudents();
            this.renderStudents();
            this.showNotification('Student deleted successfully!', 'success');
        }
    }

    // Edit student
    editStudent(studentId) {
        const student = this.students.find(s => s.id === studentId);
        if (student) {
            document.getElementById('studentName').value = student.name;
            document.getElementById('studentID').value = student.id;
            document.getElementById('email').value = student.email;
            document.getElementById('contactNumber').value = student.contact;
            document.getElementById('className').value = student.className;
            document.getElementById('address').value = student.address;

            this.currentEditId = studentId;
            this.toggleFormButtons(true);
            
            // Scroll to form
            document.getElementById('studentForm').scrollIntoView({ behavior: 'smooth' });
        }
    }

    // Cancel edit mode
    cancelEdit() {
        this.resetForm();
        this.toggleFormButtons(false);
    }

    // Reset form
    resetForm() {
        document.getElementById('studentForm').reset();
        this.clearErrors();
        this.currentEditId = null;
        this.toggleFormButtons(false);
    }

    // Toggle form buttons between add and edit mode
    toggleFormButtons(isEditMode) {
        document.getElementById('submitBtn').style.display = isEditMode ? 'none' : 'block';
        document.getElementById('updateBtn').style.display = isEditMode ? 'block' : 'none';
        document.getElementById('cancelBtn').style.display = isEditMode ? 'block' : 'none';
    }

    // Handle search functionality
    handleSearch(e) {
        const searchTerm = e.target.value.toLowerCase();
        const filteredStudents = this.students.filter(student =>
            student.name.toLowerCase().includes(searchTerm) ||
            student.id.toLowerCase().includes(searchTerm) ||
            student.email.toLowerCase().includes(searchTerm) ||
            student.className.toLowerCase().includes(searchTerm)
        );
        this.renderStudents(filteredStudents);
    }

    // Render students to the table
    renderStudents(studentsArray = this.students) {
        const tableBody = document.getElementById('studentsTableBody');
        const noRecords = document.getElementById('noRecords');
        const tableContainer = document.getElementById('tableContainer');

        if (studentsArray.length === 0) {
            tableBody.innerHTML = '';
            noRecords.style.display = 'block';
            tableContainer.style.display = 'none';
            return;
        }

        noRecords.style.display = 'none';
        tableContainer.style.display = 'block';

        tableBody.innerHTML = studentsArray.map(student => `
            <tr>
                <td>${this.escapeHtml(student.id)}</td>
                <td>${this.escapeHtml(student.name)}</td>
                <td>${this.escapeHtml(student.email)}</td>
                <td>${this.escapeHtml(student.contact)}</td>
                <td>${this.escapeHtml(student.className)}</td>
                <td>${this.escapeHtml(student.address || '-')}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-edit" onclick="studentManager.editStudent('${this.escapeHtml(student.id)}')">
                            Edit
                        </button>
                        <button class="btn btn-danger" onclick="studentManager.deleteStudent('${this.escapeHtml(student.id)}')">
                            Delete
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');

        this.addDynamicScrollbar();
    }

    // Add dynamic scrollbar to table container
    addDynamicScrollbar() {
        const tableContainer = document.getElementById('tableContainer');
        const table = document.getElementById('studentsTable');
        
        if (table.offsetHeight > 400) {
            tableContainer.style.maxHeight = '400px';
            tableContainer.style.overflowY = 'auto';
        } else {
            tableContainer.style.maxHeight = 'none';
            tableContainer.style.overflowY = 'visible';
        }
    }

    // Escape HTML to prevent XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Show notification
    showNotification(message, type) {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            background: ${type === 'success' ? '#27ae60' : '#e74c3c'};
            color: white;
            border-radius: 5px;
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;

        document.body.appendChild(notification);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// Initialize the Student Manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.studentManager = new StudentManager();
    
    // Add update button event listener
    document.getElementById('updateBtn').addEventListener('click', (e) => {
        e.preventDefault();
        const form = document.getElementById('studentForm');
        const submitEvent = new Event('submit', { cancelable: true });
        form.dispatchEvent(submitEvent);
    });
});

// Add CSS for notification animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);