// Gestión de Incidencias - Lógica específica
let incidencias = [];
let currentPage = 1;
const rowsPerPage = 10;
let currentFilters = { estado: '', tipo: '', urgencia: '' };

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    loadData();
    initializeEvents();
    renderTable();
    refreshNotificationBadge(); // Actualizar badge del menú
});

// Cargar datos
function loadData() {
    const saved = localStorage.getItem('usat_incidencias');
    if (saved) {
        incidencias = JSON.parse(saved);
    } else {
        // Datos de ejemplo
        incidencias = [
            { id: 1, titulo: 'Problema con servidor de correo', descripcion: 'Servidor de correo institucional caído', tipo: 'Red', urgencia: 'Alta', estado: 'Pendiente', usuario: 'jperez', unidad: 'TI', fecha: '2026-05-01', fechaResolucion: null },
            { id: 2, titulo: 'Software de aula virtual no carga', descripcion: 'Los estudiantes no pueden acceder a las clases', tipo: 'Software', urgencia: 'Crítica', estado: 'En Proceso', usuario: 'mgonzalez', unidad: 'Sistemas', fecha: '2026-05-02', fechaResolucion: null },
            { id: 3, titulo: 'Impresora no funciona', descripcion: 'Impresora del laboratorio 101 no responde', tipo: 'Hardware', urgencia: 'Media', estado: 'Resuelta', usuario: 'lramos', unidad: 'Infraestructura', fecha: '2026-04-28', fechaResolucion: '2026-04-29' }
        ];
        localStorage.setItem('usat_incidencias', JSON.stringify(incidencias));
    }
}

// Inicializar eventos
function initializeEvents() {
    document.getElementById('filterEstado')?.addEventListener('change', () => applyFilters());
    document.getElementById('filterTipo')?.addEventListener('change', () => applyFilters());
    document.getElementById('filterUrgencia')?.addEventListener('change', () => applyFilters());
    document.getElementById('searchInput')?.addEventListener('keyup', () => applyFilters());
    document.getElementById('clearFilters')?.addEventListener('click', clearFilters);
    document.getElementById('nuevaIncidenciaForm')?.addEventListener('submit', registrarIncidencia);
}

// Aplicar filtros
function applyFilters() {
    currentFilters = {
        estado: document.getElementById('filterEstado').value,
        tipo: document.getElementById('filterTipo').value,
        urgencia: document.getElementById('filterUrgencia').value
    };
    currentPage = 1;
    renderTable();
}

// Limpiar filtros
function clearFilters() {
    document.getElementById('filterEstado').value = '';
    document.getElementById('filterTipo').value = '';
    document.getElementById('filterUrgencia').value = '';
    document.getElementById('searchInput').value = '';
    applyFilters();
}

// Renderizar tabla
function renderTable() {
    let filtered = [...incidencias];
    
    if (currentFilters.estado) filtered = filtered.filter(i => i.estado === currentFilters.estado);
    if (currentFilters.tipo) filtered = filtered.filter(i => i.tipo === currentFilters.tipo);
    if (currentFilters.urgencia) filtered = filtered.filter(i => i.urgencia === currentFilters.urgencia);
    
    const searchTerm = document.getElementById('searchInput')?.value.toLowerCase() || '';
    if (searchTerm) {
        filtered = filtered.filter(i => i.titulo.toLowerCase().includes(searchTerm) || i.usuario.toLowerCase().includes(searchTerm));
    }
    
    const totalPages = Math.ceil(filtered.length / rowsPerPage);
    const start = (currentPage - 1) * rowsPerPage;
    const paginated = filtered.slice(start, start + rowsPerPage);
    
    const tbody = document.getElementById('incidenciasTable');
    tbody.innerHTML = paginated.map(inc => `
        <tr>
            <td>${inc.id}</td>
            <td>${inc.titulo}</td>
            <td>${inc.tipo}</td>
            <td><span class="badge-urgencia ${inc.urgencia}">${inc.urgencia}</span></td>
            <td><span class="badge-estado ${inc.estado.replace(' ', '-')}">${inc.estado}</span></td>
            <td>${inc.usuario}</td>
            <td>${inc.unidad}</td>
            <td>${formatDate(inc.fecha)}</td>
            <td>
                <button class="btn-action btn-primary-custom" onclick="verIncidencia(${inc.id})"><i class="fas fa-eye"></i></button>
                <button class="btn-action btn-warning-custom" onclick="editarIncidencia(${inc.id})"><i class="fas fa-edit"></i></button>
                <button class="btn-action btn-danger-custom" onclick="eliminarIncidencia(${inc.id})"><i class="fas fa-trash"></i></button>
             </td>
        </tr>
    `).join('');
    
    document.getElementById('paginationInfo').innerHTML = `Mostrando ${start + 1} - ${Math.min(start + rowsPerPage, filtered.length)} de ${filtered.length} incidencias`;
    
    let paginationHtml = `<li class="page-item ${currentPage === 1 ? 'disabled' : ''}"><a class="page-link" onclick="changePage(${currentPage - 1})">Anterior</a></li>`;
    for (let i = 1; i <= Math.min(totalPages, 5); i++) {
        paginationHtml += `<li class="page-item ${currentPage === i ? 'active' : ''}"><a class="page-link" onclick="changePage(${i})">${i}</a></li>`;
    }
    paginationHtml += `<li class="page-item ${currentPage === totalPages ? 'disabled' : ''}"><a class="page-link" onclick="changePage(${currentPage + 1})">Siguiente</a></li>`;
    document.getElementById('pagination').innerHTML = paginationHtml;
}

function changePage(page) { 
    currentPage = page; 
    renderTable(); 
}

function verIncidencia(id) {
    const inc = incidencias.find(i => i.id === id);
    if (inc) {
        showNotification(`Incidencia #${id}: ${inc.titulo}`, 'info');
    }
}

function editarIncidencia(id) {
    showNotification(`Función de edición para incidencia #${id} - Próximamente`, 'info');
}

function eliminarIncidencia(id) {
    if (confirm('¿Estás seguro de eliminar esta incidencia?')) {
        incidencias = incidencias.filter(i => i.id !== id);
        localStorage.setItem('usat_incidencias', JSON.stringify(incidencias));
        renderTable();
        refreshNotificationBadge();
        showNotification('Incidencia eliminada correctamente', 'success');
    }
}

function registrarIncidencia(e) {
    e.preventDefault();
    
    const nuevaIncidencia = {
        id: incidencias.length > 0 ? Math.max(...incidencias.map(i => i.id)) + 1 : 1,
        titulo: document.getElementById('titulo').value,
        descripcion: document.getElementById('descripcion').value,
        tipo: document.getElementById('tipo').value,
        urgencia: document.getElementById('urgencia').value,
        estado: 'Pendiente',
        usuario: document.getElementById('usuario').value,
        unidad: document.getElementById('unidad').value,
        fecha: new Date().toISOString().split('T')[0],
        fechaResolucion: null
    };
    
    incidencias.unshift(nuevaIncidencia);
    localStorage.setItem('usat_incidencias', JSON.stringify(incidencias));
    
    // Cerrar modal y limpiar formulario
    const modal = bootstrap.Modal.getInstance(document.getElementById('nuevaIncidenciaModal'));
    modal.hide();
    document.getElementById('nuevaIncidenciaForm').reset();
    
    renderTable();
    refreshNotificationBadge();
    showNotification('Incidencia registrada correctamente', 'success');
}