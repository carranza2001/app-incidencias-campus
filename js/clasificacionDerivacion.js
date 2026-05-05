// Clasificación y Derivación de Casos - Lógica específica

let incidencias = [];
let derivaciones = [];
let currentPage = 1;
const rowsPerPage = 10;
let currentFilters = {
    estadoDerivacion: '',
    tipo: '',
    area: ''
};

// Áreas disponibles
const areas = [
    { id: 'TI', nombre: 'Tecnologías de Información', color: 'primary' },
    { id: 'Sistemas', nombre: 'Sistemas', color: 'success' },
    { id: 'Infraestructura', nombre: 'Infraestructura', color: 'warning' },
    { id: 'Académico', nombre: 'Académico', color: 'info' },
    { id: 'Administrativo', nombre: 'Administrativo', color: 'secondary' }
];

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    loadData();
    initializeEvents();
    renderTable();
    updateStats();
});

// Cargar datos
function loadData() {
    // Cargar incidencias
    const savedIncidencias = localStorage.getItem('usat_incidencias');
    if (savedIncidencias) {
        incidencias = JSON.parse(savedIncidencias);
    } else {
        incidencias = [
            { id: 1, titulo: 'Problema con servidor de correo', descripcion: 'Servidor de correo institucional caído', tipo: 'Red', urgencia: 'Alta', estado: 'Pendiente', usuario: 'jperez', unidad: 'TI', fecha: '2026-05-01', fechaResolucion: null },
            { id: 2, titulo: 'Software de aula virtual no carga', descripcion: 'Los estudiantes no pueden acceder a las clases', tipo: 'Software', urgencia: 'Crítica', estado: 'Pendiente', usuario: 'mgonzalez', unidad: 'Sistemas', fecha: '2026-05-02', fechaResolucion: null },
            { id: 3, titulo: 'Impresora no funciona', descripcion: 'Impresora del laboratorio 101 no responde', tipo: 'Hardware', urgencia: 'Media', estado: 'Pendiente', usuario: 'lramos', unidad: 'Infraestructura', fecha: '2026-04-28', fechaResolucion: null },
            { id: 4, titulo: 'Problemas de conectividad WiFi', descripcion: 'Señal intermitente en el pabellón B', tipo: 'Red', urgencia: 'Alta', estado: 'En Proceso', usuario: 'cflores', unidad: 'TI', fecha: '2026-05-03', fechaResolucion: null },
            { id: 5, titulo: 'Error en sistema de notas', descripcion: 'Los promedios no se calculan correctamente', tipo: 'Software', urgencia: 'Crítica', estado: 'Pendiente', usuario: 'atorres', unidad: 'Sistemas', fecha: '2026-05-04', fechaResolucion: null }
        ];
        localStorage.setItem('usat_incidencias', JSON.stringify(incidencias));
    }
    
    // Cargar derivaciones
    const savedDerivaciones = localStorage.getItem('usat_derivaciones');
    if (savedDerivaciones) {
        derivaciones = JSON.parse(savedDerivaciones);
    } else {
        derivaciones = [];
        localStorage.setItem('usat_derivaciones', JSON.stringify(derivaciones));
    }
}

// Inicializar eventos
function initializeEvents() {
    document.getElementById('filterEstadoDerivacion')?.addEventListener('change', () => applyFilters());
    document.getElementById('filterTipo')?.addEventListener('change', () => applyFilters());
    document.getElementById('filterArea')?.addEventListener('change', () => applyFilters());
    document.getElementById('searchInput')?.addEventListener('keyup', () => applyFilters());
    document.getElementById('clearFilters')?.addEventListener('click', clearFilters);
    document.getElementById('btnPendientes')?.addEventListener('click', filterPendientes);
    document.getElementById('confirmarDerivar')?.addEventListener('click', confirmarDerivar);
}

// Aplicar filtros
function applyFilters() {
    currentFilters = {
        estadoDerivacion: document.getElementById('filterEstadoDerivacion').value,
        tipo: document.getElementById('filterTipo').value,
        area: document.getElementById('filterArea').value
    };
    currentPage = 1;
    renderTable();
}

// Limpiar filtros
function clearFilters() {
    document.getElementById('filterEstadoDerivacion').value = '';
    document.getElementById('filterTipo').value = '';
    document.getElementById('filterArea').value = '';
    document.getElementById('searchInput').value = '';
    applyFilters();
}

// Filtrar solo pendientes de derivar
function filterPendientes() {
    document.getElementById('filterEstadoDerivacion').value = 'pendiente';
    applyFilters();
}

// Actualizar estadísticas
function updateStats() {
    const pendientes = incidencias.filter(inc => !tieneDerivacionActiva(inc.id)).length;
    const totalDerivadas = derivaciones.length;
    const areasActivas = [...new Set(derivaciones.map(d => d.area))].length;
    const tasaDerivacion = incidencias.length > 0 ? Math.round((totalDerivadas / incidencias.length) * 100) : 0;
    
    document.getElementById('pendientesDerivar').textContent = pendientes;
    document.getElementById('totalDerivadas').textContent = totalDerivadas;
    document.getElementById('areasActivas').textContent = areasActivas;
    document.getElementById('tasaDerivacion').textContent = `${tasaDerivacion}%`;
    document.getElementById('totalIncidencias').textContent = incidencias.length;
}

// Verificar si una incidencia tiene derivación activa
function tieneDerivacionActiva(incidenciaId) {
    return derivaciones.some(d => d.incidenciaId === incidenciaId && d.estado !== 'rechazada');
}

// Obtener derivación de una incidencia
function getDerivacion(incidenciaId) {
    return derivaciones.find(d => d.incidenciaId === incidenciaId);
}

// Renderizar tabla
function renderTable() {
    let filtered = [...incidencias];
    
    // Filtrar por tipo
    if (currentFilters.tipo) {
        filtered = filtered.filter(i => i.tipo === currentFilters.tipo);
    }
    
    // Filtrar por estado de derivación
    if (currentFilters.estadoDerivacion) {
        if (currentFilters.estadoDerivacion === 'pendiente') {
            filtered = filtered.filter(i => !tieneDerivacionActiva(i.id));
        } else {
            filtered = filtered.filter(i => {
                const deriv = getDerivacion(i.id);
                return deriv && deriv.estado === currentFilters.estadoDerivacion;
            });
        }
    }
    
    // Filtrar por área derivada
    if (currentFilters.area) {
        filtered = filtered.filter(i => {
            const deriv = getDerivacion(i.id);
            return deriv && deriv.area === currentFilters.area;
        });
    }
    
    // Búsqueda
    const searchTerm = document.getElementById('searchInput')?.value.toLowerCase() || '';
    if (searchTerm) {
        filtered = filtered.filter(i => 
            i.id.toString().includes(searchTerm) ||
            i.titulo.toLowerCase().includes(searchTerm) ||
            i.usuario.toLowerCase().includes(searchTerm)
        );
    }
    
    const totalPages = Math.ceil(filtered.length / rowsPerPage);
    const start = (currentPage - 1) * rowsPerPage;
    const paginated = filtered.slice(start, start + rowsPerPage);
    
    const tbody = document.getElementById('incidenciasTable');
    tbody.innerHTML = paginated.map(inc => {
        const derivacion = getDerivacion(inc.id);
        const estadoDerivacion = derivacion ? derivacion.estado : 'pendiente';
        const areaDerivada = derivacion ? derivacion.areaNombre : '-';
        
        let estadoDerivacionBadge = '';
        switch(estadoDerivacion) {
            case 'pendiente':
                estadoDerivacionBadge = '<span class="badge-estado-derivacion pendiente">Pendiente de Derivar</span>';
                break;
            case 'derivada':
                estadoDerivacionBadge = '<span class="badge-estado-derivacion derivada">Derivada</span>';
                break;
            case 'atendida':
                estadoDerivacionBadge = '<span class="badge-estado-derivacion atendida">Atendida</span>';
                break;
            case 'rechazada':
                estadoDerivacionBadge = '<span class="badge-estado-derivacion rechazada">Rechazada</span>';
                break;
            default:
                estadoDerivacionBadge = '<span class="badge-estado-derivacion pendiente">Pendiente de Derivar</span>';
        }
        
        let acciones = '';
        if (estadoDerivacion === 'pendiente') {
            acciones = `<button class="btn-action btn-derivar" onclick="abrirModalDerivar(${inc.id})">
                            <i class="fas fa-code-branch"></i> Derivar
                        </button>`;
        } else {
            acciones = `
                <button class="btn-action btn-historial" onclick="verHistorial(${inc.id})">
                    <i class="fas fa-history"></i> Historial
                </button>
                <button class="btn-action btn-reasignar" onclick="abrirModalReasignar(${inc.id})">
                    <i class="fas fa-exchange-alt"></i> Reasignar
                </button>
            `;
        }
        
        return `
            <tr>
                <td>${inc.id}</td>
                <td>${inc.titulo}</td>
                <td>${inc.tipo}</td>
                <td><span class="badge-urgencia ${inc.urgencia}">${inc.urgencia}</span></td>
                <td><span class="badge-estado ${inc.estado.replace(' ', '-')}">${inc.estado}</span></td>
                <td>${inc.usuario}</td>
                <td>${formatDate(inc.fecha)}</td>
                <td>${estadoDerivacionBadge}</td>
                <td>${areaDerivada}</td>
                <td>${acciones}</td>
            </td>
        `;
    }).join('');
    
    document.getElementById('paginationInfo').innerHTML = `Mostrando ${start + 1} - ${Math.min(start + rowsPerPage, filtered.length)} de ${filtered.length} incidencias`;
    
    let paginationHtml = `<li class="page-item ${currentPage === 1 ? 'disabled' : ''}"><a class="page-link" onclick="changePage(${currentPage - 1})">Anterior</a></li>`;
    for (let i = 1; i <= Math.min(totalPages, 5); i++) {
        paginationHtml += `<li class="page-item ${currentPage === i ? 'active' : ''}"><a class="page-link" onclick="changePage(${i})">${i}</a></li>`;
    }
    if (totalPages > 5) {
        paginationHtml += `<li class="page-item disabled"><a class="page-link">...</a></li>`;
        paginationHtml += `<li class="page-item"><a class="page-link" onclick="changePage(${totalPages})">${totalPages}</a></li>`;
    }
    paginationHtml += `<li class="page-item ${currentPage === totalPages ? 'disabled' : ''}"><a class="page-link" onclick="changePage(${currentPage + 1})">Siguiente</a></li>`;
    document.getElementById('pagination').innerHTML = paginationHtml;
}

function changePage(page) {
    currentPage = page;
    renderTable();
}

// Variable para almacenar la incidencia actual a derivar
let currentIncidenciaId = null;

// Abrir modal para derivar
function abrirModalDerivar(id) {
    currentIncidenciaId = id;
    const incidencia = incidencias.find(i => i.id === id);
    
    if (incidencia) {
        const infoDiv = document.getElementById('incidenciaInfo');
        infoDiv.innerHTML = `
            <h6><i class="fas fa-info-circle me-2"></i>Incidencia a Derivar</h6>
            <p><strong>ID:</strong> ${incidencia.id}</p>
            <p><strong>Título:</strong> ${incidencia.titulo}</p>
            <p><strong>Tipo:</strong> ${incidencia.tipo}</p>
            <p><strong>Urgencia:</strong> <span class="badge-urgencia ${incidencia.urgencia}">${incidencia.urgencia}</span></p>
            <p><strong>Usuario Reporta:</strong> ${incidencia.usuario}</p>
            <p><strong>Descripción:</strong> ${incidencia.descripcion}</p>
        `;
    }
    
    // Limpiar formulario
    document.getElementById('derivarArea').value = '';
    document.getElementById('derivarAsignado').value = '';
    document.getElementById('derivarComentarios').value = '';
    document.getElementById('derivarFechaLimite').value = '';
    
    const modal = new bootstrap.Modal(document.getElementById('derivarModal'));
    modal.show();
}

// Confirmar derivación
function confirmarDerivar() {
    const area = document.getElementById('derivarArea').value;
    const asignado = document.getElementById('derivarAsignado').value;
    const comentarios = document.getElementById('derivarComentarios').value;
    const fechaLimite = document.getElementById('derivarFechaLimite').value;
    
    if (!area) {
        showNotification('Por favor seleccione un área responsable', 'error');
        return;
    }
    
    const incidencia = incidencias.find(i => i.id === currentIncidenciaId);
    const areaObj = areas.find(a => a.id === area);
    
    const nuevaDerivacion = {
        id: derivaciones.length + 1,
        incidenciaId: currentIncidenciaId,
        incidenciaTitulo: incidencia.titulo,
        area: area,
        areaNombre: areaObj ? areaObj.nombre : area,
        asignado: asignado || 'Responsable del área',
        comentarios: comentarios || 'Sin comentarios adicionales',
        fechaLimite: fechaLimite || null,
        estado: 'derivada',
        fechaDerivacion: new Date().toISOString(),
        historial: [{
            fecha: new Date().toISOString(),
            accion: 'derivada',
            area: area,
            comentarios: comentarios,
            usuario: sessionStorage.getItem('username') || 'admin'
        }]
    };
    
    derivaciones.push(nuevaDerivacion);
    localStorage.setItem('usat_derivaciones', JSON.stringify(derivaciones));
    
    // Actualizar estado de la incidencia
    incidencia.estado = 'En Proceso';
    localStorage.setItem('usat_incidencias', JSON.stringify(incidencias));
    
    bootstrap.Modal.getInstance(document.getElementById('derivarModal')).hide();
    renderTable();
    updateStats();
    refreshNotificationBadge();
    showNotification(`Incidencia #${currentIncidenciaId} derivada a ${areaObj ? areaObj.nombre : area}`, 'success');
}

// Ver historial de derivaciones
function verHistorial(id) {
    const derivacionesIncidencia = derivaciones.filter(d => d.incidenciaId === id);
    
    const modalBody = document.getElementById('historialContent');
    if (derivacionesIncidencia.length === 0) {
        modalBody.innerHTML = '<p class="text-muted text-center">No hay historial de derivaciones para esta incidencia</p>';
    } else {
        modalBody.innerHTML = derivacionesIncidencia.map(d => `
            <div class="historial-item">
                <div class="historial-header">
                    <span><i class="fas fa-calendar-alt me-1"></i>${formatDateTime(d.fechaDerivacion)}</span>
                    <span class="historial-area"><i class="fas fa-building me-1"></i>${d.areaNombre}</span>
                </div>
                <div><strong>Asignado a:</strong> ${d.asignado}</div>
                ${d.fechaLimite ? `<div><strong>Fecha límite:</strong> ${formatDate(d.fechaLimite)}</div>` : ''}
                <div class="historial-comentarios">
                    <strong><i class="fas fa-comment me-1"></i>Comentarios:</strong><br>
                    ${d.comentarios}
                </div>
                ${d.historial && d.historial.length > 1 ? `
                    <div class="mt-2">
                        <small class="text-muted">Historial de cambios:</small>
                        ${d.historial.slice(1).map(h => `
                            <div class="small text-muted mt-1">
                                • ${formatDateTime(h.fecha)} - ${h.accion} por ${h.usuario}
                            </div>
                        `).join('')}
                    </div>
                ` : ''}
            </div>
        `).join('');
    }
    
    const modal = new bootstrap.Modal(document.getElementById('historialModal'));
    modal.show();
}

// Reasignar incidencia
function abrirModalReasignar(id) {
    currentIncidenciaId = id;
    const derivacion = getDerivacion(id);
    
    if (derivacion) {
        document.getElementById('derivarArea').value = derivacion.area;
        document.getElementById('derivarAsignado').value = derivacion.asignado;
        document.getElementById('derivarComentarios').value = '';
        document.getElementById('derivarFechaLimite').value = derivacion.fechaLimite || '';
        
        const incidencia = incidencias.find(i => i.id === id);
        const infoDiv = document.getElementById('incidenciaInfo');
        infoDiv.innerHTML = `
            <h6><i class="fas fa-exchange-alt me-2"></i>Reasignar Incidencia</h6>
            <p><strong>ID:</strong> ${incidencia.id}</p>
            <p><strong>Título:</strong> ${incidencia.titulo}</p>
            <p><strong>Área actual:</strong> ${derivacion.areaNombre}</p>
            <p><strong>Asignado actual:</strong> ${derivacion.asignado}</p>
        `;
    }
    
    const modal = new bootstrap.Modal(document.getElementById('derivarModal'));
    modal.show();
    
    // Cambiar el texto del botón para reasignación
    const confirmarBtn = document.getElementById('confirmarDerivar');
    confirmarBtn.innerHTML = '<i class="fas fa-exchange-alt me-2"></i>Reasignar Caso';
    confirmarBtn.onclick = () => confirmarReasignar();
}

// Confirmar reasignación
function confirmarReasignar() {
    const area = document.getElementById('derivarArea').value;
    const asignado = document.getElementById('derivarAsignado').value;
    const comentarios = document.getElementById('derivarComentarios').value;
    const fechaLimite = document.getElementById('derivarFechaLimite').value;
    
    if (!area) {
        showNotification('Por favor seleccione un área responsable', 'error');
        return;
    }
    
    const derivacionExistente = getDerivacion(currentIncidenciaId);
    const areaObj = areas.find(a => a.id === area);
    
    if (derivacionExistente) {
        // Agregar al historial
        derivacionExistente.historial.push({
            fecha: new Date().toISOString(),
            accion: 'reasignada',
            area: area,
            comentarios: comentarios,
            usuario: sessionStorage.getItem('username') || 'admin'
        });
        
        // Actualizar datos
        derivacionExistente.area = area;
        derivacionExistente.areaNombre = areaObj ? areaObj.nombre : area;
        derivacionExistente.asignado = asignado || 'Responsable del área';
        derivacionExistente.fechaLimite = fechaLimite || derivacionExistente.fechaLimite;
        derivacionExistente.comentarios = comentarios || derivacionExistente.comentarios;
        
        localStorage.setItem('usat_derivaciones', JSON.stringify(derivaciones));
        
        bootstrap.Modal.getInstance(document.getElementById('derivarModal')).hide();
        
        // Restaurar botón
        const confirmarBtn = document.getElementById('confirmarDerivar');
        confirmarBtn.innerHTML = '<i class="fas fa-paper-plane me-2"></i>Derivar Caso';
        confirmarBtn.onclick = confirmarDerivar;
        
        renderTable();
        updateStats();
        showNotification(`Incidencia #${currentIncidenciaId} reasignada a ${areaObj ? areaObj.nombre : area}`, 'success');
    }
}

// Formatear fecha y hora
function formatDateTime(date) {
    if (!date) return '-';
    const d = new Date(date);
    return d.toLocaleDateString('es-ES') + ' ' + d.toLocaleTimeString('es-ES');
}