// Configuración de la API
const API_BASE_URL = 'http://localhost:3000/api';
let currentUser = null;
let authToken = null;

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    // Verificar si hay un usuario logueado
    currentUser = JSON.parse(sessionStorage.getItem('currentUser'));
    authToken = sessionStorage.getItem('authToken');
    
    // Si estamos en crud.html y no hay usuario logueado, redirigir al login
    if (window.location.pathname.includes('crud.html') && !currentUser) {
        window.location.href = 'index.html';
    }
    
    // Configurar formularios
    setupLoginForm();
    setupRegisterForm();
    setupEmployeeForm();
    
    // Cargar empleados solo si estamos en la página CRUD
    if (window.location.pathname.includes('crud.html')) {
        loadEmployees();
    }
});

// Configurar formulario de login
function setupLoginForm() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleLogin();
        });
    }
}

// Configurar formulario de registro
function setupRegisterForm() {
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleRegister();
        });
    }
}

// Configurar formulario de empleados
function setupEmployeeForm() {
    const employeeForm = document.getElementById('employeeForm');
    if (employeeForm) {
        employeeForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleEmployeeSubmit();
        });
    }
    
    // Configurar formulario de edición
    const editForm = document.getElementById('editForm');
    if (editForm) {
        editForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleEmployeeEdit();
        });
    }
}

// Manejar login
async function handleLogin() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Guardar token y usuario en sesión
            sessionStorage.setItem('authToken', data.token);
            sessionStorage.setItem('currentUser', JSON.stringify(data.user));
            currentUser = data.user;
            authToken = data.token;
            
            // Redirigir al CRUD
            window.location.href = 'crud.html';
        } else {
            alert(data.message || 'Error en el login');
        }
    } catch (error) {
        console.error('Error en login:', error);
        alert('Error de conexión. Verifica que el servidor esté ejecutándose.');
    }
}

// Manejar registro
async function handleRegister() {
    const name = document.getElementById('regName').value;
    const username = document.getElementById('regUsername').value;
    const password = document.getElementById('regPassword').value;
    const userType = document.getElementById('userType').value;
    
    try {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, username, password, userType })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('Usuario registrado exitosamente');
            document.getElementById('registerForm').reset();
        } else {
            if (data.errors) {
                alert(data.errors.map(err => err.msg).join('\n'));
            } else {
                alert(data.message || 'Error en el registro');
            }
        }
    } catch (error) {
        console.error('Error en registro:', error);
        alert('Error de conexión. Verifica que el servidor esté ejecutándose.');
    }
}

// Manejar registro de empleado
async function handleEmployeeSubmit() {
    const firstName = document.getElementById('firstName').value;
    const lastName = document.getElementById('lastName').value;
    const phone = document.getElementById('phone').value;
    const email = document.getElementById('email').value;
    const address = document.getElementById('address').value;
    
    try {
        const response = await fetch(`${API_BASE_URL}/employees`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ firstName, lastName, phone, email, address })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Limpiar formulario
            document.getElementById('employeeForm').reset();
            
            // Recargar lista
            await loadEmployees();
            
            alert('Empleado registrado exitosamente');
        } else {
            if (data.errors) {
                alert(data.errors.map(err => err.msg).join('\n'));
            } else {
                alert(data.message || 'Error al registrar empleado');
            }
        }
    } catch (error) {
        console.error('Error al registrar empleado:', error);
        alert('Error de conexión. Verifica que el servidor esté ejecutándose.');
    }
}

// Manejar edición de empleado
async function handleEmployeeEdit() {
    const id = parseInt(document.getElementById('editId').value);
    const firstName = document.getElementById('editFirstName').value;
    const lastName = document.getElementById('editLastName').value;
    const phone = document.getElementById('editPhone').value;
    const email = document.getElementById('editEmail').value;
    const address = document.getElementById('editAddress').value;
    
    try {
        const response = await fetch(`${API_BASE_URL}/employees/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ firstName, lastName, phone, email, address })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            await loadEmployees();
            closeEditModal();
            alert('Empleado actualizado exitosamente');
        } else {
            if (data.errors) {
                alert(data.errors.map(err => err.msg).join('\n'));
            } else {
                alert(data.message || 'Error al actualizar empleado');
            }
        }
    } catch (error) {
        console.error('Error al actualizar empleado:', error);
        alert('Error de conexión. Verifica que el servidor esté ejecutándose.');
    }
}

// Cargar lista de empleados
async function loadEmployees() {
    const employeesList = document.getElementById('employeesList');
    if (!employeesList) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/employees`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        if (response.ok) {
            const employees = await response.json();
            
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
        } else {
            employeesList.innerHTML = '<p class="no-data">Error al cargar empleados</p>';
        }
    } catch (error) {
        console.error('Error al cargar empleados:', error);
        employeesList.innerHTML = '<p class="no-data">Error de conexión</p>';
    }
}

// Eliminar empleado
async function deleteEmployee(id) {
    if (confirm('¿Estás seguro de que quieres eliminar este empleado?')) {
        try {
            const response = await fetch(`${API_BASE_URL}/employees/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${authToken}`
                }
            });
            
            if (response.ok) {
                await loadEmployees();
                alert('Empleado eliminado exitosamente');
            } else {
                const data = await response.json();
                alert(data.message || 'Error al eliminar empleado');
            }
        } catch (error) {
            console.error('Error al eliminar empleado:', error);
            alert('Error de conexión. Verifica que el servidor esté ejecutándose.');
        }
    }
}

// Cerrar sesión
function logout() {
    sessionStorage.removeItem('currentUser');
    sessionStorage.removeItem('authToken');
    currentUser = null;
    authToken = null;
    window.location.href = 'index.html';
}

// Editar empleado
async function editEmployee(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/employees`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        if (response.ok) {
            const employees = await response.json();
            const employee = employees.find(emp => emp.id === id);
            
            if (employee) {
                // Llenar el modal con los datos del empleado
                document.getElementById('editId').value = employee.id;
                document.getElementById('editFirstName').value = employee.firstName;
                document.getElementById('editLastName').value = employee.lastName;
                document.getElementById('editPhone').value = employee.phone;
                document.getElementById('editEmail').value = employee.email;
                document.getElementById('editAddress').value = employee.address;
                
                // Mostrar el modal
                document.getElementById('editModal').style.display = 'block';
            } else {
                alert('Empleado no encontrado');
            }
        } else {
            alert('Error al cargar datos del empleado');
        }
    } catch (error) {
        console.error('Error al cargar empleado:', error);
        alert('Error de conexión');
    }
}

// Cerrar modal de edición
function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
    document.getElementById('editForm').reset();
}

// Cancelar edición en el formulario principal
function cancelEdit() {
    document.getElementById('employeeForm').reset();
    document.getElementById('submitBtn').textContent = 'Registrar Empleado';
    document.getElementById('cancelEditBtn').style.display = 'none';
}

// Cerrar modal al hacer clic fuera de él
window.onclick = function(event) {
    const modal = document.getElementById('editModal');
    if (event.target === modal) {
        closeEditModal();
    }
}
