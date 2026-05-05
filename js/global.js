// Global JS - Menú Hamburguesa para todos los módulos

// Configuración de navegación
const modules = [
    { name: 'Gestión de Incidencias', icon: 'fas fa-tasks', path: 'gestionIncidencias.html', badge: '' },
    { name: 'Clasificación y Derivación', icon: 'fas fa-code-branch', path: 'clasificacionDerivacion.html', badge: '' },
    { name: 'Cambio de Estados', icon: 'fas fa-exchange-alt', path: 'cambioEstados.html', badge: '' },
    { name: 'Visualización de Evidencias', icon: 'fas fa-image', path: 'visualizacionEvidencias.html', badge: '' },
    { name: 'Gestión de Usuarios', icon: 'fas fa-users', path: 'gestionUsuarios.html', badge: '' },
    { name: 'Respuesta y Seguimiento', icon: 'fas fa-comments', path: 'respuestaSeguimiento.html', badge: '' },
    { name: 'Reporte Geográfico', icon: 'fas fa-map-marker-alt', path: 'reporteGeografico.html', badge: '' },
    { name: 'Reportes Administrativos', icon: 'fas fa-chart-line', path: 'reportesAdministrativos.html', badge: '' },
    { name: 'Panel Resumen', icon: 'fas fa-chart-pie', path: 'panelResumen.html', badge: '' }
];

// Inicializar menú cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    initializeGlobalMenu();
    checkAuth();
    markActiveModule();
    updateNotificationBadge();
});

// Inicializar menú global
function initializeGlobalMenu() {
    // Verificar si el sidebar ya existe
    if (document.getElementById('globalSidebar')) return;
    
    // Crear estructura del menú si no existe
    const sidebarHTML = `
        <aside class="sidebar" id="globalSidebar">
            <div class="sidebar-header">
                <div class="d-flex align-items-center justify-content-between w-100">
                    <div class="d-flex align-items-center">
                        <img src="../img/logo_usat.png" alt="USAT" style="height: 45px;" id="globalLogo">
                        <div class="ms-2 sidebar-brand-text">
                            <div class="sidebar-title">SISTEMA DE</div>
                            <div class="sidebar-subtitle">GESTIÓN DE INCIDENCIAS</div>
                        </div>
                    </div>
                    <div class="d-flex gap-2 align-items-center">
                        <button class="collapse-menu-btn" id="globalCollapseMenuBtn" title="Mostrar solo íconos">
                            <i class="fas fa-chevron-left"></i>
                        </button>
                        <button class="close-menu-btn" id="globalCloseMenuBtn" title="Cerrar menú">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </div>
            </div>

            <div class="user-info">
                <div class="user-avatar">
                    <i class="fas fa-user-tie fa-2x"></i>
                </div>
                <div class="user-details">
                    <h6 id="globalUserName">Administrador</h6>
                    <small>admin@usat.edu.pe</small>
                </div>
            </div>

            <nav class="sidebar-nav">
                <ul class="nav-list" id="globalNavList">
                    ${modules.map(module => `
                        <li class="nav-item" data-module="${module.path.replace('.html', '')}">
                            <a href="${module.path}" class="nav-link" title="${module.name}">
                                <i class="${module.icon}"></i>
                                <span>${module.name}</span>
                                ${module.badge ? `<span class="badge-modulo">${module.badge}</span>` : ''}
                            </a>
                        </li>
                    `).join('')}
                </ul>
            </nav>

            <div class="sidebar-footer">
                <button class="logout-btn" id="globalLogoutBtn">
                    <i class="fas fa-sign-out-alt"></i>
                    <span>Cerrar Sesión</span>
                </button>
            </div>
        </aside>

        <main class="main-content">
            <header class="top-header">
                <button class="menu-toggle" id="globalMenuToggle">
                    <i class="fas fa-bars"></i>
                </button>
                <div class="header-title">
                    <h4 id="globalPageTitle">Gestión de Incidencias</h4>
                    <p id="globalPageDescription">Sistema integrado de gestión de incidencias USAT</p>
                </div>
                <div class="header-actions">
                    <div class="notification-icon">
                        <i class="fas fa-bell"></i>
                        <span class="notification-badge" id="globalNotificationBadge">0</span>
                    </div>
                    <div class="user-menu">
                        <i class="fas fa-user-circle fa-2x"></i>
                        <i class="fas fa-chevron-down"></i>
                    </div>
                </div>
            </header>
            <div class="content-wrapper" id="globalContentWrapper">
                <!-- El contenido específico de cada módulo se cargará aquí -->
            </div>
        </main>
    `;
    
    // Insertar el menú al inicio del body
    document.body.insertAdjacentHTML('afterbegin', sidebarHTML);
    
    // Mover el contenido existente al content-wrapper
    const originalContent = document.querySelector('.modulo-container') || document.querySelector('.container-fluid') || document.body.children[0];
    const contentWrapper = document.getElementById('globalContentWrapper');
    
    if (originalContent && originalContent !== contentWrapper && !originalContent.classList.contains('sidebar') && !originalContent.classList.contains('main-content')) {
        contentWrapper.appendChild(originalContent);
    }
    
    // Inicializar eventos del menú
    initializeMenuEvents();
}

// Inicializar eventos del menú
function initializeMenuEvents() {
    // Menú toggle para móvil
    const menuToggle = document.getElementById('globalMenuToggle');
    const sidebar = document.getElementById('globalSidebar');
    const closeMenuBtn = document.getElementById('globalCloseMenuBtn');
    const collapseMenuBtn = document.getElementById('globalCollapseMenuBtn');
    const menuOverlay = document.getElementById('globalMenuOverlay');
    
    // Crear overlay si no existe
    let overlay = menuOverlay;
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'globalMenuOverlay';
        overlay.className = 'menu-overlay';
        document.body.appendChild(overlay);
    }
    
    function openMenu() {
        sidebar.classList.add('mobile-open');
        overlay.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
    
    function closeMenu() {
        sidebar.classList.remove('mobile-open');
        overlay.style.display = 'none';
        document.body.style.overflow = '';
    }
    
    if (menuToggle) menuToggle.addEventListener('click', openMenu);
    if (closeMenuBtn) closeMenuBtn.addEventListener('click', closeMenu);
    if (overlay) overlay.addEventListener('click', closeMenu);
    if (collapseMenuBtn) {
        collapseMenuBtn.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
            if (sidebar.classList.contains('collapsed')) {
                collapseMenuBtn.title = 'Mostrar texto del menú';
                collapseMenuBtn.querySelector('i').classList.replace('fa-chevron-left', 'fa-chevron-right');
            } else {
                collapseMenuBtn.title = 'Mostrar solo íconos';
                collapseMenuBtn.querySelector('i').classList.replace('fa-chevron-right', 'fa-chevron-left');
            }
        });
    }
    
    // Logout
    const logoutBtn = document.getElementById('globalLogoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
                sessionStorage.removeItem('isLoggedIn');
                sessionStorage.removeItem('username');
                window.location.href = '../index.html';
            }
        });
    }
    
    // Prevenir que los enlaces del menú recarguen la página de forma incorrecta
    document.querySelectorAll('#globalNavList .nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href && !href.startsWith('#')) {
                e.preventDefault();
                const currentPath = window.location.pathname;
                const modulePath = href;
                
                // Navegar al módulo
                window.location.href = modulePath;
            }
        });
    });
}

// Verificar autenticación
function checkAuth() {
    const isLoggedIn = sessionStorage.getItem('isLoggedIn');
    if (!isLoggedIn || isLoggedIn !== 'true') {
        window.location.href = '../index.html';
        return false;
    }
    
    const username = sessionStorage.getItem('username');
    const userNameDisplay = document.getElementById('globalUserName');
    if (userNameDisplay) {
        userNameDisplay.innerHTML = username === 'admin' ? 'Administrador' : username;
    }
    return true;
}

// Marcar el módulo activo en el menú
function markActiveModule() {
    const currentPage = window.location.pathname.split('/').pop();
    const navItems = document.querySelectorAll('#globalNavList .nav-item');
    
    navItems.forEach(item => {
        const modulePath = item.getAttribute('data-module');
        if (modulePath && currentPage.includes(modulePath)) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
    
    // Actualizar título de la página
    const activeModule = modules.find(m => currentPage.includes(m.path.replace('.html', '')));
    if (activeModule) {
        const titleElement = document.getElementById('globalPageTitle');
        if (titleElement) titleElement.textContent = activeModule.name;
    }
}

// Actualizar badge de notificaciones
function updateNotificationBadge() {
    const incidencias = JSON.parse(localStorage.getItem('usat_incidencias') || '[]');
    const pendientes = incidencias.filter(i => i.estado === 'Pendiente').length;
    const badge = document.getElementById('globalNotificationBadge');
    if (badge) {
        badge.textContent = pendientes;
        badge.style.display = pendientes > 0 ? 'inline-block' : 'none';
    }
}

// Función global para mostrar notificaciones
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

// Función para recargar el badge de notificaciones
function refreshNotificationBadge() {
    updateNotificationBadge();
}

// Exportar funciones globales
window.showNotification = showNotification;
window.formatDate = formatDate;
window.refreshNotificationBadge = refreshNotificationBadge;