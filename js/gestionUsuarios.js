// Gestión de Usuarios - Lógica específica

let usuarios = [];
let solicitudes = [];
let currentPage = 1;
const rowsPerPage = 10;
let currentFilters = {
    rol: '',
    estado: '',
    departamento: '',
    search: ''
};

// Usuario actual (admin)
const currentUser = sessionStorage.getItem('username') || 'admin';

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    loadData();
    initializeEvents();
    renderStats();
    renderUsuariosTable();
    renderSolicitudesTable();
});

// Cargar datos
function loadData() {
    // Cargar usuarios
    const savedUsuarios = localStorage.getItem('usat_usuarios');
    if (savedUsuarios) {
        usuarios = JSON.parse(savedUsuarios);
    } else {
        // Crear usuarios de ejemplo
        usuarios = [
            {
                id: 1,
                codigo: 'admin',
                password: btoa('admin123'),
                nombres: 'Administrador',
                apellidos: 'del Sistema',
                nombreCompleto: 'Administrador del Sistema',
                email: 'admin@usat.edu.pe',
                telefono: '044-123456',
                rol: 'admin',
                departamento: 'TI',
                estado: 'activo',
                fechaRegistro: '2026-01-01T00:00:00',
                ultimoAcceso: new Date().toISOString()
            },
            {
                id: 2,
                codigo: 'U20240001',
                password: btoa('123456'),
                nombres: 'Juan Carlos',
                apellidos: 'Pérez Gómez',
                nombreCompleto: 'Juan Carlos Pérez Gómez',
                email: 'jperez@usat.edu.pe',
                telefono: '987654321',
                rol: 'estudiante',
                departamento: 'Sistemas',
                estado: 'activo',
                fechaRegistro: '2026-02-15T10:30:00',
                ultimoAcceso: '2026-05-01T14:20:00'
            },
            {
                id: 3,
                codigo: 'D20240001',
                password: btoa('docente123'),
                nombres: 'María Eugenia',
                apellidos: 'González Torres',
                nombreCompleto: 'María Eugenia González Torres',
                email: 'mgonzalez@usat.edu.pe',
                telefono: '987654322',
                rol: 'docente',
                departamento: 'Académico',
                estado: 'activo',
                fechaRegistro: '2026-02-20T09:15:00',
                ultimoAcceso: '2026-05-02T11:30:00'
            },
            {
                id: 4,
                codigo: 'P20240001',
                password: btoa('personal123'),
                nombres: 'Carlos Andrés',
                apellidos: 'López Ramírez',
                nombreCompleto: 'Carlos Andrés López Ramírez',
                email: 'clopez@usat.edu.pe',
                telefono: '987654323',
                rol: 'personal',
                departamento: 'TI',
                estado: 'activo',
                fechaRegistro: '2026-03-01T08:00:00',
                ultimoAcceso: '2026-05-03T09:45:00'
            }
        ];
        localStorage.setItem('usat_usuarios', JSON.stringify(usuarios));
    }
    
    // Cargar solicitudes pendientes
    const savedSolicitudes = localStorage.getItem('usat_solicitudes');
    if (savedSolicitudes) {
        solicitudes = JSON.parse(savedSolicitudes);
    } else {
        solicitudes = [
            {
                id: 1,
                codigo: 'U20240002',
                nombres: 'Ana Lucía',
                apellidos: 'Flores Mendoza',
                email: 'aflores@usat.edu.pe',
                rolSolicitado: 'estudiante',
                departamento: 'Sistemas',
                fechaSolicitud: '2026-05-03T08:00:00',
                estado: 'pendiente'
            },
            {
                id: 2,
                codigo: 'D20240002',
                nombres: 'Roberto José',
                apellidos: 'Mendoza Silva',
                email: 'rmendoza@usat.edu.pe',
                rolSolicitado: 'docente',
                departamento: 'Académico',
                fechaSolicitud: '2026-05-02T14:30:00',
                estado: 'pendiente'
            }
        ];
        localStorage.setItem('usat_solicitudes', JSON.stringify(solicitudes));
    }
}

// Inicializar eventos
function initializeEvents() {
    document.getElementById('filterRol')?.addEventListener('change', () => applyFilters());
    document.getElementById('filterEstado')?.addEventListener('change', () => applyFilters());
    document.getElementById('filterDepartamento')?.addEventListener('change', () => applyFilters());
    document.getElementById('searchInput')?.addEventListener('keyup', () => applyFilters());
    document.getElementById('selectAll')?.addEventListener('change', selectAllUsers);
    document.getElementById('nuevoUsuarioForm')?.addEventListener('submit', registrarUsuario);
    document.getElementById('editarUsuarioForm')?.addEventListener('submit', actualizarUsuario);
    document.getElementById('btnExportar')?.addEventListener('click', exportarUsuarios);
    document.getElementById('validarTodas')?.addEventListener('click', validarTodasSolicitudes);
    document.getElementById('confirmarReset')?.addEventListener('click', confirmarResetPassword);
}

// Aplicar filtros
function applyFilters() {
    currentFilters = {
        rol: document.getElementById('filterRol').value,
        estado: document.getElementById('filterEstado').value,
        departamento: document.getElementById('filterDepartamento').value,
        search: document.getElementById('searchInput').value.toLowerCase()
    };
    currentPage = 1;
    renderUsuariosTable();
}

// Renderizar estadísticas
function renderStats() {
    const total = usuarios.length;
    const activos = usuarios.filter(u => u.estado === 'activo').length;
    const pendientes = usuarios.filter(u => u.estado === 'pendiente').length;
    const inactivos = usuarios.filter(u => u.estado === 'inactivo').length;
    
    document.getElementById('totalUsuarios').textContent = total;
    document.getElementById('usuariosActivos').textContent = activos;
    document.getElementById('usuariosPendientes').textContent = pendientes;
    document.getElementById('usuariosInactivos').textContent = inactivos;
}

// Renderizar tabla de usuarios
function renderUsuariosTable() {
    let filtered = [...usuarios];
    
    if (currentFilters.rol) {
        filtered = filtered.filter(u => u.rol === currentFilters.rol);
    }
    if (currentFilters.estado) {
        filtered = filtered.filter(u => u.estado === currentFilters.estado);
    }
    if (currentFilters.departamento) {
        filtered = filtered.filter(u => u.departamento === currentFilters.departamento);
    }
    if (currentFilters.search) {
        filtered = filtered.filter(u => 
            u.codigo.toLowerCase().includes(currentFilters.search) ||
            u.nombreCompleto.toLowerCase().includes(currentFilters.search) ||
            u.email.toLowerCase().includes(currentFilters.search)
        );
    }
    
    const totalPages = Math.ceil(filtered.length / rowsPerPage);
    const start = (currentPage - 1) * rowsPerPage;
    const paginated = filtered.slice(start, start + rowsPerPage);
    
    document.getElementById('totalUsuariosFiltrados').textContent = filtered.length;
    
    const tbody = document.getElementById('usuariosTable');
    tbody.innerHTML = paginated.map(user => {
        // Avatar iniciales
        const iniciales = user.nombres.charAt(0) + user.apellidos.charAt(0);
        
        return `
            <tr>
                <td><input type="checkbox" class="user-checkbox" data-id="${user.id}"></td>
                <td>${user.id}</td>
                <td>
                    <div class="d-flex align-items-center gap-2">
                        <div class="user-avatar-small">${iniciales}</div>
                        <span>${user.codigo}</span>
                    </div>
                 </td>
                <td>${user.nombreCompleto}</td>
                <td>${user.email}</td>
                <td><span class="badge-rol ${user.rol}">${getRolNombre(user.rol)}</span></td>
                <td>${user.departamento || '-'}</td>
                <td><span class="badge-estado-usuario ${user.estado}">${getEstadoNombre(user.estado)}</span></td>
                <td>${formatDate(user.ultimoAcceso)}</td>
                <td>
                    <button class="btn-action btn-editar" onclick="editarUsuario(${user.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-action btn-reset" onclick="resetPassword(${user.id})">
                        <i class="fas fa-key"></i>
                    </button>
                    <button class="btn-action btn-eliminar" onclick="eliminarUsuario(${user.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                 </td>
             </tr>
        `;
    }).join('');
    
    document.getElementById('paginationInfo').innerHTML = `Mostrando ${start + 1} - ${Math.min(start + rowsPerPage, filtered.length)} de ${filtered.length} usuarios`;
    
    let paginationHtml = `<li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
        <a class="page-link" onclick="changePage(${currentPage - 1})">Anterior</a>
    </li>`;
    for (let i = 1; i <= Math.min(totalPages, 5); i++) {
        paginationHtml += `<li class="page-item ${currentPage === i ? 'active' : ''}">
            <a class="page-link" onclick="changePage(${i})">${i}</a>
        </li>`;
    }
    if (totalPages > 5) {
        paginationHtml += `<li class="page-item disabled"><a class="page-link">...</a></li>`;
        paginationHtml += `<li class="page-item"><a class="page-link" onclick="changePage(${totalPages})">${totalPages}</a></li>`;
    }
    paginationHtml += `<li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
        <a class="page-link" onclick="changePage(${currentPage + 1})">Siguiente</a>
    </li>`;
    document.getElementById('pagination').innerHTML = paginationHtml;
}

function changePage(page) {
    currentPage = page;
    renderUsuariosTable();
}

// Renderizar solicitudes pendientes
function renderSolicitudesTable() {
    const pendientes = solicitudes.filter(s => s.estado === 'pendiente');
    const tbody = document.getElementById('solicitudesTable');
    
    if (pendientes.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">No hay solicitudes pendientes de validación</td></tr>';
        return;
    }
    
    tbody.innerHTML = pendientes.map(sol => `
        <tr>
            <td>${sol.id}</td>
            <td>${sol.codigo}</td>
            <td>${sol.nombres} ${sol.apellidos}</td>
            <td>${sol.email}</td>
            <td><span class="badge-rol ${sol.rolSolicitado}">${getRolNombre(sol.rolSolicitado)}</span></td>
            <td>${formatDate(sol.fechaSolicitud)}</td>
            <td>
                <button class="btn-action btn-validar" onclick="validarSolicitud(${sol.id})">
                    <i class="fas fa-check"></i> Aprobar
                </button>
                <button class="btn-action btn-rechazar" onclick="rechazarSolicitud(${sol.id})">
                    <i class="fas fa-times"></i> Rechazar
                </button>
              </td>
        </tr>
    `).join('');
}

// Seleccionar todos los usuarios
function selectAllUsers() {
    const selectAll = document.getElementById('selectAll');
    const checkboxes = document.querySelectorAll('.user-checkbox');
    checkboxes.forEach(cb => cb.checked = selectAll.checked);
}

// Registrar nuevo usuario
function registrarUsuario(e) {
    e.preventDefault();
    
    const nuevoUsuario = {
        id: usuarios.length + 1,
        codigo: document.getElementById('userCodigo').value,
        password: btoa(document.getElementById('userPassword').value),
        nombres: document.getElementById('userNombres').value,
        apellidos: document.getElementById('userApellidos').value,
        nombreCompleto: `${document.getElementById('userNombres').value} ${document.getElementById('userApellidos').value}`,
        email: document.getElementById('userEmail').value,
        telefono: document.getElementById('userTelefono').value,
        rol: document.getElementById('userRol').value,
        departamento: document.getElementById('userDepartamento').value,
        estado: document.getElementById('userEstado').value,
        fechaRegistro: new Date().toISOString(),
        ultimoAcceso: null
    };
    
    usuarios.push(nuevoUsuario);
    localStorage.setItem('usat_usuarios', JSON.stringify(usuarios));
    
    bootstrap.Modal.getInstance(document.getElementById('nuevoUsuarioModal')).hide();
    document.getElementById('nuevoUsuarioForm').reset();
    
    renderStats();
    renderUsuariosTable();
    showNotification(`Usuario ${nuevoUsuario.codigo} registrado correctamente`, 'success');
}

// Editar usuario
function editarUsuario(id) {
    const user = usuarios.find(u => u.id === id);
    if (!user) return;
    
    document.getElementById('editUserId').value = user.id;
    document.getElementById('editCodigo').value = user.codigo;
    document.getElementById('editNombres').value = user.nombres;
    document.getElementById('editApellidos').value = user.apellidos;
    document.getElementById('editEmail').value = user.email;
    document.getElementById('editTelefono').value = user.telefono || '';
    document.getElementById('editRol').value = user.rol;
    document.getElementById('editDepartamento').value = user.departamento || '';
    document.getElementById('editEstado').value = user.estado;
    document.getElementById('editPassword').value = '';
    
    const modal = new bootstrap.Modal(document.getElementById('editarUsuarioModal'));
    modal.show();
}

// Actualizar usuario
function actualizarUsuario(e) {
    e.preventDefault();
    
    const id = parseInt(document.getElementById('editUserId').value);
    const userIndex = usuarios.findIndex(u => u.id === id);
    
    if (userIndex !== -1) {
        usuarios[userIndex].nombres = document.getElementById('editNombres').value;
        usuarios[userIndex].apellidos = document.getElementById('editApellidos').value;
        usuarios[userIndex].nombreCompleto = `${usuarios[userIndex].nombres} ${usuarios[userIndex].apellidos}`;
        usuarios[userIndex].email = document.getElementById('editEmail').value;
        usuarios[userIndex].telefono = document.getElementById('editTelefono').value;
        usuarios[userIndex].rol = document.getElementById('editRol').value;
        usuarios[userIndex].departamento = document.getElementById('editDepartamento').value;
        usuarios[userIndex].estado = document.getElementById('editEstado').value;
        
        const newPassword = document.getElementById('editPassword').value;
        if (newPassword) {
            usuarios[userIndex].password = btoa(newPassword);
        }
        
        localStorage.setItem('usat_usuarios', JSON.stringify(usuarios));
        
        bootstrap.Modal.getInstance(document.getElementById('editarUsuarioModal')).hide();
        renderStats();
        renderUsuariosTable();
        showNotification(`Usuario actualizado correctamente`, 'success');
    }
}

// Resetear contraseña
let resetUserId = null;
function resetPassword(id) {
    const user = usuarios.find(u => u.id === id);
    if (user) {
        resetUserId = id;
        document.getElementById('resetUserName').textContent = user.codigo;
        const modal = new bootstrap.Modal(document.getElementById('resetPasswordModal'));
        modal.show();
    }
}

function confirmarResetPassword() {
    if (resetUserId) {
        const userIndex = usuarios.findIndex(u => u.id === resetUserId);
        if (userIndex !== -1) {
            // Generar contraseña temporal
            const tempPassword = Math.random().toString(36).substring(2, 10);
            usuarios[userIndex].password = btoa(tempPassword);
            localStorage.setItem('usat_usuarios', JSON.stringify(usuarios));
            
            showNotification(`Se ha enviado un correo a ${usuarios[userIndex].email} con la nueva contraseña temporal`, 'success');
            bootstrap.Modal.getInstance(document.getElementById('resetPasswordModal')).hide();
            resetUserId = null;
        }
    }
}

// Eliminar usuario
function eliminarUsuario(id) {
    if (confirm('¿Está seguro de eliminar este usuario? Esta acción no se puede deshacer.')) {
        usuarios = usuarios.filter(u => u.id !== id);
        localStorage.setItem('usat_usuarios', JSON.stringify(usuarios));
        renderStats();
        renderUsuariosTable();
        showNotification('Usuario eliminado correctamente', 'success');
    }
}

// Validar solicitud
function validarSolicitud(id) {
    const solicitud = solicitudes.find(s => s.id === id);
    if (solicitud) {
        // Crear usuario a partir de la solicitud
        const nuevoUsuario = {
            id: usuarios.length + 1,
            codigo: solicitud.codigo,
            password: btoa(solicitud.codigo + '123'),
            nombres: solicitud.nombres,
            apellidos: solicitud.apellidos,
            nombreCompleto: `${solicitud.nombres} ${solicitud.apellidos}`,
            email: solicitud.email,
            telefono: '',
            rol: solicitud.rolSolicitado,
            departamento: solicitud.departamento,
            estado: 'activo',
            fechaRegistro: new Date().toISOString(),
            ultimoAcceso: null
        };
        
        usuarios.push(nuevoUsuario);
        localStorage.setItem('usat_usuarios', JSON.stringify(usuarios));
        
        // Eliminar solicitud
        solicitudes = solicitudes.filter(s => s.id !== id);
        localStorage.setItem('usat_solicitudes', JSON.stringify(solicitudes));
        
        renderStats();
        renderUsuariosTable();
        renderSolicitudesTable();
        showNotification(`Usuario ${solicitud.codigo} ha sido validado y activado`, 'success');
    }
}

// Rechazar solicitud
function rechazarSolicitud(id) {
    if (confirm('¿Está seguro de rechazar esta solicitud?')) {
        solicitudes = solicitudes.filter(s => s.id !== id);
        localStorage.setItem('usat_solicitudes', JSON.stringify(solicitudes));
        renderSolicitudesTable();
        showNotification('Solicitud rechazada', 'info');
    }
}

// Validar todas las solicitudes
function validarTodasSolicitudes() {
    if (solicitudes.length === 0) {
        showNotification('No hay solicitudes pendientes', 'info');
        return;
    }
    
    if (confirm(`¿Validar todas las ${solicitudes.length} solicitudes pendientes?`)) {
        solicitudes.forEach(sol => {
            const nuevoUsuario = {
                id: usuarios.length + 1,
                codigo: sol.codigo,
                password: btoa(sol.codigo + '123'),
                nombres: sol.nombres,
                apellidos: sol.apellidos,
                nombreCompleto: `${sol.nombres} ${sol.apellidos}`,
                email: sol.email,
                telefono: '',
                rol: sol.rolSolicitado,
                departamento: sol.departamento,
                estado: 'activo',
                fechaRegistro: new Date().toISOString(),
                ultimoAcceso: null
            };
            usuarios.push(nuevoUsuario);
        });
        
        localStorage.setItem('usat_usuarios', JSON.stringify(usuarios));
        solicitudes = [];
        localStorage.setItem('usat_solicitudes', JSON.stringify(solicitudes));
        
        renderStats();
        renderUsuariosTable();
        renderSolicitudesTable();
        showNotification('Todas las solicitudes han sido validadas', 'success');
    }
}

// Exportar usuarios
function exportarUsuarios() {
    const data = usuarios.map(u => ({
        ID: u.id,
        Código: u.codigo,
        Nombres: u.nombres,
        Apellidos: u.apellidos,
        Email: u.email,
        Teléfono: u.telefono,
        Rol: getRolNombre(u.rol),
        Departamento: u.departamento,
        Estado: getEstadoNombre(u.estado),
        FechaRegistro: formatDateTime(u.fechaRegistro),
        ÚltimoAcceso: u.ultimoAcceso ? formatDateTime(u.ultimoAcceso) : 'Nunca'
    }));
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const link = document.createElement('a');
    link.setAttribute('href', dataUri);
    link.setAttribute('download', `usuarios_${new Date().toISOString().split('T')[0]}.json`);
    link.click();
    showNotification('Exportación completada', 'success');
}

// Utilidades
function getRolNombre(rol) {
    const roles = {
        'admin': 'Administrador',
        'personal': 'Personal',
        'docente': 'Docente',
        'estudiante': 'Estudiante'
    };
    return roles[rol] || rol;
}

function getEstadoNombre(estado) {
    const estados = {
        'activo': 'Activo',
        'inactivo': 'Inactivo',
        'pendiente': 'Pendiente'
    };
    return estados[estado] || estado;
}

function formatDateTime(date) {
    if (!date) return '-';
    const d = new Date(date);
    return d.toLocaleDateString('es-ES') + ' ' + d.toLocaleTimeString('es-ES');
}