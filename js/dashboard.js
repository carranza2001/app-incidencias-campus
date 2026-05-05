// Dashboard JS - Menú Hamburguesa
document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    loadStats();
    initializeEvents();
});

// Verificar autenticación
function checkAuth() {
    const isLoggedIn = sessionStorage.getItem('isLoggedIn');
    if (!isLoggedIn || isLoggedIn !== 'true') {
        window.location.href = '../index.html';
        return;
    }
    
    const username = sessionStorage.getItem('username');
    const userNameDisplay = document.getElementById('userNameDisplay');
    if (userNameDisplay) {
        userNameDisplay.innerHTML = username === 'admin' ? 'Administrador' : username;
    }
}

// Cargar estadísticas para el panel de bienvenida
function loadStats() {
    // Cargar datos desde localStorage
    const incidencias = JSON.parse(localStorage.getItem('usat_incidencias') || '[]');
    
    const total = incidencias.length;
    const resueltas = incidencias.filter(i => i.estado === 'Resuelta' || i.estado === 'Cerrada').length;
    const tasaResolucion = total > 0 ? Math.round((resueltas / total) * 100) : 0;
    
    // Calcular tiempo promedio
    const resueltasConFecha = incidencias.filter(i => i.fechaResolucion);
    let tiempoPromedio = 0;
    if (resueltasConFecha.length > 0) {
        const totalDias = resueltasConFecha.reduce((sum, i) => {
            const fechaInicio = new Date(i.fecha);
            const fechaFin = new Date(i.fechaResolucion);
            const diffTime = Math.abs(fechaFin - fechaInicio);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            return sum + diffDays;
        }, 0);
        tiempoPromedio = (totalDias / resueltasConFecha.length).toFixed(1);
    }
    
    document.getElementById('totalIncidenciasMini').textContent = total;
    document.getElementById('tiempoPromedioMini').textContent = `${tiempoPromedio}d`;
    document.getElementById('tasaResolucionMini').textContent = `${tasaResolucion}%`;
    
    const pendientes = incidencias.filter(i => i.estado === 'Pendiente').length;
    document.getElementById('notificationBadge').textContent = pendientes;
}

// Inicializar eventos
function initializeEvents() {
    // Menú toggle
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.getElementById('sidebar');
    const closeMenuBtn = document.getElementById('closeMenuBtn');
    const menuOverlay = document.getElementById('menuOverlay');
    
    function openMenu() {
        sidebar.classList.add('mobile-open');
        menuOverlay.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
    
    function closeMenu() {
        sidebar.classList.remove('mobile-open');
        menuOverlay.style.display = 'none';
        document.body.style.overflow = '';
    }
    
    if (menuToggle) menuToggle.addEventListener('click', openMenu);
    if (closeMenuBtn) closeMenuBtn.addEventListener('click', closeMenu);
    if (menuOverlay) menuOverlay.addEventListener('click', closeMenu);
    
    // Logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
                sessionStorage.removeItem('isLoggedIn');
                sessionStorage.removeItem('username');
                window.location.href = 'index.html';
            }
        });
    }
}