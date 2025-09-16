// Versión local que funciona sin servidor (para pruebas)
let users = JSON.parse(localStorage.getItem('users')) || [];
let employees = JSON.parse(localStorage.getItem('employees')) || [];
let currentUser = null;

// Usuario administrador por defecto
if (users.length === 0) {
    users.push({
        id: 1,
        name: 'Administrador',
        username: 'admin',
        password: 'admin123',
        userType: 'administrador'
    });
    localStorage.setItem('users', JSON.stringify(users));
}

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    currentUser = JSON.parse(sessionStorage.getItem('currentUser'));
    
    if (window.location.pathname.includes('crud.html') && !currentUser) {
        window.location.href = 'index.html';
    }
    
    setupLoginForm();
    setupRegisterForm();
    setupEmployeeForm();
    
    if (window.location.pathname.includes('crud.html')) {
        loadEmployees();
    }
});

// Configurar formularios
function setupLoginForm() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleLogin();
        });
    }
}

function setupRegisterForm() {
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleRegister();
        });
    }
}

function setupEmployeeForm() {
    const employeeForm = document.getElementById('employeeForm');
    if (employeeForm) {
        employeeForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleEmployeeSubmit();
        });
    }
    
    const editForm = document.getElementById('editForm');
    if (editForm) {
        editForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleEmployeeEdit();
        });
    }
}

// Manejar login
function handleLogin() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
        sessionStorage.setItem('currentUser', JSON.stringify(user));
        currentUser = user;
        window.location.href = 'crud.html';
    } else {
        alert('Usuario o contraseña incorrectos');
    }
}

// Manejar registro
function handleRegister() {
    const name = document.getElementById('regName').value;
    const username = document.getElementById('regUsername').value;
    const password = document.getElementById('regPassword').value;
    const userType = document.getElementById('userType').value;
    
    if (users.find(u => u.username === username)) {
        alert('El nombre de usuario ya existe');
        return;
    }
    
    const newUser = {
        id: Date.now(),
        name: name,
        username: username,
        password: password,
        userType: userType
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    alert('Usuario registrado exitosamente');
    document.getElementById('registerForm').reset();
}

// Manejar registro de empleado
function handleEmployeeSubmit() {
    const firstName = document.getElementById('firstName').value;
    const lastName = document.getElementById('lastName').value;
    const phone = document.getElementById('phone').value;
    const email = document.getElementById('email').value;
    const address = document.getElementById('address').value;
    
    const newEmployee = {
        id: Date.now(),
        firstName: firstName,
        lastName: lastName,
        phone: phone,
        email: email,
        address: address,
        createdAt: new Date().toLocaleDateString()
    };
    
    employees.push(newEmployee);
    localStorage.setItem('employees', JSON.stringify(employees));
    
    document.getElementById('employeeForm').reset();
    loadEmployees();
    alert('Empleado registrado exitosamente');
}

// Manejar edición de empleado
function handleEmployeeEdit() {
    const id = parseInt(document.getElementById('editId').value);
    const firstName = document.getElementById('editFirstName').value;
    const lastName = document.getElementById('editLastName').value;
    const phone = document.getElementById('editPhone').value;
    const email = document.getElementById('editEmail').value;
    const address = document.getElementById('editAddress').value;
    
    const employeeIndex = employees.findIndex(emp => emp.id === id);
    if (employeeIndex !== -1) {
        employees[employeeIndex] = {
            ...employees[employeeIndex],
            firstName: firstName,
            lastName: lastName,
            phone: phone,
            email: email,
            address: address
        };
        
        localStorage.setItem('employees', JSON.stringify(employees));
        loadEmployees();
        closeEditModal();
        alert('Empleado actualizado exitosamente');
    }
}

// Cargar lista de empleados
function loadEmployees() {
    const employeesList = document.getElementById('employeesList');
    if (!employeesList) return;
    
    if (employees.length === 0) {
        employeesList.innerHTML = '<p class="no-data">No hay empleados registrados</p>';
        return;
    }
    
    employeesList.innerHTML = employees.map(employee => `
        <div class="employee-card">
            <div class="employee-info">
                <h3>${employee.firstName} ${employee.lastName}</h3>
                <p><strong>Teléfono:</strong> ${employee.phone}</p>
                <p><strong>Email:</strong> ${employee.email}</p>
                <p><strong>Dirección:</strong> ${employee.address}</p>
                <p><strong>Registrado:</strong> ${employee.createdAt}</p>
            </div>
            <div class="employee-actions">
                <button class="btn btn-sm btn-primary" onclick="editEmployee(${employee.id})">Editar</button>
                <button class="btn btn-sm btn-danger" onclick="deleteEmployee(${employee.id})">Eliminar</button>
            </div>
        </div>
    `).join('');
}

// Eliminar empleado
function deleteEmployee(id) {
    if (confirm('¿Estás seguro de que quieres eliminar este empleado?')) {
        employees = employees.filter(emp => emp.id !== id);
        localStorage.setItem('employees', JSON.stringify(employees));
        loadEmployees();
    }
}

// Cerrar sesión
function logout() {
    sessionStorage.removeItem('currentUser');
    currentUser = null;
    window.location.href = 'index.html';
}

// Editar empleado
function editEmployee(id) {
    const employee = employees.find(emp => emp.id === id);
    if (employee) {
        document.getElementById('editId').value = employee.id;
        document.getElementById('editFirstName').value = employee.firstName;
        document.getElementById('editLastName').value = employee.lastName;
        document.getElementById('editPhone').value = employee.phone;
        document.getElementById('editEmail').value = employee.email;
        document.getElementById('editAddress').value = employee.address;
        
        document.getElementById('editModal').style.display = 'block';
    }
}

// Cerrar modal de edición
function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
    document.getElementById('editForm').reset();
}

// Cancelar edición
function cancelEdit() {
    document.getElementById('employeeForm').reset();
    document.getElementById('submitBtn').textContent = 'Registrar Empleado';
    document.getElementById('cancelEditBtn').style.display = 'none';
}

// Cerrar modal al hacer clic fuera
window.onclick = function(event) {
    const modal = document.getElementById('editModal');
    if (event.target === modal) {
        closeEditModal();
    }
}


