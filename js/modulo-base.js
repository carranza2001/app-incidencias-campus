// Funciones base para todos los módulos

// Verificar autenticación
function checkAuth() {
    const isLoggedIn = sessionStorage.getItem('isLoggedIn');
    if (!isLoggedIn || isLoggedIn !== 'true') {
        window.location.href = '../index.html';
        return false;
    }
    return true;
}

// Mostrar notificación
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification-toast ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }, 100);
}

// Formatear fecha
function formatDate(date) {
    if (!date) return '-';
    const d = new Date(date);
    return d.toLocaleDateString('es-ES');
}

// Formatear fecha y hora
function formatDateTime(date) {
    if (!date) return '-';
    const d = new Date(date);
    return d.toLocaleDateString('es-ES') + ' ' + d.toLocaleTimeString('es-ES');
}

// Cargar incidencias
function loadIncidencias() {
    const saved = localStorage.getItem('usat_incidencias');
    return saved ? JSON.parse(saved) : [];
}

// Guardar incidencias
function saveIncidencias(incidencias) {
    localStorage.setItem('usat_incidencias', JSON.stringify(incidencias));
}

// Cargar usuarios
function loadUsers() {
    const saved = localStorage.getItem('usat_usuarios');
    return saved ? JSON.parse(saved) : [];
}

// Guardar usuarios
function saveUsers(users) {
    localStorage.setItem('usat_usuarios', JSON.stringify(users));
}

// Volver al dashboard
function goToDashboard() {
    window.location.href = '../dashboard.html';
}