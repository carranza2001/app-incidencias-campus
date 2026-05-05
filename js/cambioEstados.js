// Cambio de Estados - Lógica específica con trazabilidad

let incidencias = [];
let historialCambios = [];
let currentPage = 1;
const rowsPerPage = 10;
let currentFilters = {
    estado: '',
    tipo: '',
    urgencia: ''
};

let currentIncidenciaId = null;
let selectedNewState = null;

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    loadData();
    initializeEvents();
    renderTable();
    updateStats();
    renderTimeline();
    initRatingStars();
});

// Cargar datos
function loadData() {
    // Cargar incidencias
    const savedIncidencias = localStorage.getItem('usat_incidencias');
    if (savedIncidencias) {
        incidencias = JSON.parse(savedIncidencias);
    } else {
        incidencias = [
            { id: 1, titulo: 'Problema con servidor de correo', descripcion: 'Servidor de correo institucional caído', tipo: 'Red', urgencia: 'Alta', estado: 'Pendiente', usuario: 'jperez', unidad: 'TI', asignado: 'No asignado', fecha: '2026-05-01', fechaResolucion: null, calificacion: null },
            { id: 2, titulo: 'Software de aula virtual no carga', descripcion: 'Los estudiantes no pueden acceder a las clases', tipo: 'Software', urgencia: 'Crítica', estado: 'Pendiente', usuario: 'mgonzalez', unidad: 'Sistemas', asignado: 'No asignado', fecha: '2026-05-02', fechaResolucion: null, calificacion: null },
            { id: 3, titulo: 'Impresora no funciona', descripcion: 'Impresora del laboratorio 101 no responde', tipo: 'Hardware', urgencia: 'Media', estado: 'En Proceso', usuario: 'lramos', unidad: 'Infraestructura', asignado: 'Técnico Rodríguez', fecha: '2026-04-28', fechaResolucion: null, calificacion: null },
            { id: 4, titulo: 'Problemas de conectividad WiFi', descripcion: 'Señal intermitente en el pabellón B', tipo: 'Red', urgencia: 'Alta', estado: 'En Proceso', usuario: 'cflores', unidad: 'TI', asignado: 'Técnico Pérez', fecha: '2026-05-03', fechaResolucion: null, calificacion: null },
            { id: 5, titulo: 'Error en sistema de notas', descripcion: 'Los promedios no se calculan correctamente', tipo: 'Software', urgencia: 'Crítica', estado: 'Resuelta', usuario: 'atorres', unidad: 'Sistemas', asignado: 'Analista Gómez', fecha: '2026-05-04', fechaResolucion: '2026-05-05', calificacion: 5 }
        ];
        localStorage.setItem('usat_incidencias', JSON.stringify(incidencias));
    }
    
    // Cargar historial de cambios
    const savedHistorial = localStorage.getItem('usat_historial_estados');
    if (savedHistorial) {
        historialCambios = JSON.parse(savedHistorial);
    } else {
        historialCambios = [];
        localStorage.setItem('usat_historial_estados', JSON.stringify(historialCambios));
    }
}

// Inicializar eventos
function initializeEvents() {
    document.getElementById('filterEstado')?.addEventListener('change', () => applyFilters());
    document.getElementById('filterTipo')?.addEventListener('change', () => applyFilters());
    document.getElementById('filterUrgencia')?.addEventListener('change', () => applyFilters());
    document.getElementById('searchInput')?.addEventListener('keyup', () => applyFilters());
    document.getElementById('clearFilters')?.addEventListener('click', clearFilters);
    document.getElementById('btnPendientes')?.addEventListener('click', () => filterByEstado('Pendiente'));
    document.getElementById('btnProceso')?.addEventListener('click', () => filterByEstado('En Proceso'));
    document.getElementById('btnResueltas')?.addEventListener('click', () => filterByEstado('Resuelta'));
    document.getElementById('confirmarCambio')?.addEventListener('click', confirmarCambioEstado);
    document.getElementById('clearHistorial')?.addEventListener('click', clearHistorial);
    
    // Eventos para botones de estado en modal
    document.querySelectorAll('.state-option').forEach(btn => {
        btn.addEventListener('click', () => selectNewState(btn.dataset.state));
    });
}

// Inicializar estrellas de calificación
function initRatingStars() {
    const stars = document.querySelectorAll('.rating-stars i');
    stars.forEach(star => {
        star.addEventListener('click', function() {
            const rating = parseInt(this.dataset.rating);
            document.getElementById('calificacion').value = rating;
            
            // Actualizar estrellas visualmente
            stars.forEach((s, index) => {
                if (index < rating) {
                    s.classList.remove('far');
                    s.classList.add('fas');
                    s.classList.add('active');
                } else {
                    s.classList.remove('fas');
                    s.classList.add('far');
                    s.classList.remove('active');
                }
            });
        });
    });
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

// Filtrar por estado específico
function filterByEstado(estado) {
    document.getElementById('filterEstado').value = estado;
    applyFilters();
}

// Actualizar estadísticas
function updateStats() {
    const pendientes = incidencias.filter(i => i.estado === 'Pendiente').length;
    const enProceso = incidencias.filter(i => i.estado === 'En Proceso').length;
    const resueltas = incidencias.filter(i => i.estado === 'Resuelta' || i.estado === 'Cerrada').length;
    
    // Calcular tiempo promedio de resolución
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
    
    document.getElementById('totalPendientes').textContent = pendientes;
    document.getElementById('totalProceso').textContent = enProceso;
    document.getElementById('totalResueltas').textContent = resueltas;
    document.getElementById('tiempoPromedio').textContent = `${tiempoPromedio} días`;
    document.getElementById('totalIncidencias').textContent = incidencias.length;
}

// Renderizar tabla
function renderTable() {
    let filtered = [...incidencias];
    
    if (currentFilters.estado) {
        filtered = filtered.filter(i => i.estado === currentFilters.estado);
    }
    if (currentFilters.tipo) {
        filtered = filtered.filter(i => i.tipo === currentFilters.tipo);
    }
    if (currentFilters.urgencia) {
        filtered = filtered.filter(i => i.urgencia === currentFilters.urgencia);
    }
    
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
    tbody.innerHTML = paginated.map(inc => `
        <tr>
            <td>${inc.id}</td>
            <td><strong>${inc.titulo}</strong></td>
            <td>${inc.tipo}</td>
            <td><span class="badge-urgencia ${inc.urgencia}">${inc.urgencia}</span></td>
            <td><span class="badge-estado ${inc.estado.replace(' ', '-')}">${inc.estado}</span></td>
            <td>${inc.asignado || 'No asignado'}</td>
            <td>${inc.usuario}</td>
            <td>${formatDate(inc.fecha)}</td>
            <td>${getUltimoCambio(inc.id)}</td>
            <td>
                <button class="btn-action btn-cambiar" onclick="abrirModalCambioEstado(${inc.id})">
                    <i class="fas fa-exchange-alt"></i> Cambiar
                </button>
                <button class="btn-action btn-historial" onclick="verHistorialCambios(${inc.id})">
                    <i class="fas fa-history"></i> Historial
                </button>
            </td>
        </tr>
    `).join('');
    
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

// Obtener último cambio de una incidencia
function getUltimoCambio(incidenciaId) {
    const cambios = historialCambios.filter(h => h.incidenciaId === incidenciaId);
    if (cambios.length === 0) return '-';
    const ultimo = cambios.sort((a, b) => new Date(b.fecha) - new Date(a.fecha))[0];
    return `${formatDate(ultimo.fecha)} - ${ultimo.nuevoEstado}`;
}

// Abrir modal para cambiar estado
function abrirModalCambioEstado(id) {
    currentIncidenciaId = id;
    selectedNewState = null;
    const incidencia = incidencias.find(i => i.id === id);
    
    if (incidencia) {
        const infoDiv = document.getElementById('incidenciaInfo');
        infoDiv.innerHTML = `
            <h6><i class="fas fa-info-circle me-2"></i>Información de la Incidencia</h6>
            <p><strong>ID:</strong> ${incidencia.id}</p>
            <p><strong>Título:</strong> ${incidencia.titulo}</p>
            <p><strong>Tipo:</strong> ${incidencia.tipo}</p>
            <p><strong>Urgencia:</strong> <span class="badge-urgencia ${incidencia.urgencia}">${incidencia.urgencia}</span></p>
            <p><strong>Asignado a:</strong> ${incidencia.asignado || 'No asignado'}</p>
        `;
        
        const currentStateDiv = document.getElementById('currentStateBadge');
        currentStateDiv.innerHTML = `<span class="badge-estado ${incidencia.estado.replace(' ', '-')}">${incidencia.estado}</span>`;
        
        // Resetear selección de estado
        document.querySelectorAll('.state-option').forEach(btn => {
            btn.classList.remove('selected');
        });
        
        // Resetear campos de resolución
        document.getElementById('resolucionFields').style.display = 'none';
        document.getElementById('cambioComentarios').value = '';
        
        // Resetear calificación
        document.getElementById('calificacion').value = '0';
        const stars = document.querySelectorAll('.rating-stars i');
        stars.forEach(star => {
            star.classList.remove('fas', 'active');
            star.classList.add('far');
        });
        
        // Cambiar color del modal según estado actual
        const modalHeader = document.getElementById('modalHeader');
        modalHeader.className = 'modal-header';
        if (incidencia.estado === 'Pendiente') modalHeader.classList.add('bg-warning');
        else if (incidencia.estado === 'En Proceso') modalHeader.classList.add('bg-info');
        else if (incidencia.estado === 'Resuelta') modalHeader.classList.add('bg-success');
        else modalHeader.classList.add('bg-secondary');
        modalHeader.classList.add('text-white');
    }
    
    const modal = new bootstrap.Modal(document.getElementById('cambioEstadoModal'));
    modal.show();
}

// Seleccionar nuevo estado
function selectNewState(state) {
    selectedNewState = state;
    
    // Actualizar visual de botones
    document.querySelectorAll('.state-option').forEach(btn => {
        if (btn.dataset.state === state) {
            btn.classList.add('selected');
        } else {
            btn.classList.remove('selected');
        }
    });
    
    // Mostrar campos de resolución si el nuevo estado es "Resuelta"
    const resolucionFields = document.getElementById('resolucionFields');
    if (state === 'Resuelta') {
        resolucionFields.style.display = 'block';
    } else {
        resolucionFields.style.display = 'none';
    }
}

// Confirmar cambio de estado
function confirmarCambioEstado() {
    if (!selectedNewState) {
        showNotification('Por favor seleccione un nuevo estado', 'error');
        return;
    }
    
    const incidencia = incidencias.find(i => i.id === currentIncidenciaId);
    const oldState = incidencia.estado;
    const comentarios = document.getElementById('cambioComentarios').value;
    const calificacion = parseInt(document.getElementById('calificacion').value) || 0;
    const username = sessionStorage.getItem('username') || 'admin';
    
    // Registrar cambio en historial
    const nuevoCambio = {
        id: historialCambios.length + 1,
        incidenciaId: currentIncidenciaId,
        incidenciaTitulo: incidencia.titulo,
        estadoAnterior: oldState,
        nuevoEstado: selectedNewState,
        comentarios: comentarios,
        usuario: username,
        fecha: new Date().toISOString(),
        calificacion: selectedNewState === 'Resuelta' ? calificacion : null
    };
    
    historialCambios.unshift(nuevoCambio);
    
    // Actualizar estado de la incidencia
    incidencia.estado = selectedNewState;
    if (selectedNewState === 'Resuelta') {
        incidencia.fechaResolucion = new Date().toISOString().split('T')[0];
        if (calificacion > 0) {
            incidencia.calificacion = calificacion;
        }
    }
    
    // Actualizar localStorage
    localStorage.setItem('usat_incidencias', JSON.stringify(incidencias));
    localStorage.setItem('usat_historial_estados', JSON.stringify(historialCambios));
    
    // Cerrar modal y actualizar vista
    bootstrap.Modal.getInstance(document.getElementById('cambioEstadoModal')).hide();
    
    renderTable();
    updateStats();
    renderTimeline();
    refreshNotificationBadge();
    
    showNotification(`Estado de incidencia #${currentIncidenciaId} cambiado de ${oldState} a ${selectedNewState}`, 'success');
}

// Ver historial de cambios de una incidencia
function verHistorialCambios(id) {
    const cambios = historialCambios.filter(h => h.incidenciaId === id);
    const incidencia = incidencias.find(i => i.id === id);
    
    const modalBody = document.getElementById('historialCambiosContent');
    
    if (cambios.length === 0) {
        modalBody.innerHTML = '<p class="text-muted text-center">No hay cambios de estado registrados para esta incidencia</p>';
    } else {
        modalBody.innerHTML = `
            <div class="mb-3">
                <h6>Incidencia: ${incidencia.titulo} (ID: ${id})</h6>
            </div>
            ${cambios.map(c => `
                <div class="historial-cambio-item">
                    <div class="historial-header">
                        <span><i class="fas fa-calendar-alt me-1"></i>${formatDateTime(c.fecha)}</span>
                        <span><i class="fas fa-user me-1"></i>${c.usuario}</span>
                    </div>
                    <div class="historial-cambio">
                        <span class="historial-old">${c.estadoAnterior}</span>
                        <i class="fas fa-arrow-right mx-2"></i>
                        <span class="historial-new">${c.nuevoEstado}</span>
                    </div>
                    ${c.comentarios ? `<div class="historial-comentarios"><i class="fas fa-comment me-2"></i>${c.comentarios}</div>` : ''}
                    ${c.calificacion ? `<div class="mt-2"><i class="fas fa-star text-warning me-2"></i>Calificación: ${c.calificacion}/5</div>` : ''}
                </div>
            `).join('')}
        `;
    }
    
    const modal = new bootstrap.Modal(document.getElementById('historialCambiosModal'));
    modal.show();
}

// Renderizar timeline de actividad reciente
function renderTimeline() {
    const timelineList = document.getElementById('timelineList');
    const timelineEmpty = document.getElementById('timelineEmpty');
    const ultimosCambios = historialCambios.slice(0, 20);
    
    if (ultimosCambios.length === 0) {
        timelineEmpty.style.display = 'block';
        timelineList.style.display = 'none';
        return;
    }
    
    timelineEmpty.style.display = 'none';
    timelineList.style.display = 'block';
    
    timelineList.innerHTML = ultimosCambios.map(cambio => `
        <div class="timeline-item">
            <div class="timeline-icon ${cambio.nuevoEstado.replace(' ', '-')}">
                <i class="fas ${cambio.nuevoEstado === 'Resuelta' ? 'fa-check-circle' : cambio.nuevoEstado === 'En Proceso' ? 'fa-spinner' : 'fa-clock'}"></i>
            </div>
            <div class="timeline-content">
                <div class="timeline-header">
                    <span class="timeline-title">Incidencia #${cambio.incidenciaId}: ${cambio.incidenciaTitulo}</span>
                    <span class="timeline-date">${formatDateTime(cambio.fecha)}</span>
                </div>
                <div class="timeline-details">
                    <strong>Usuario:</strong> ${cambio.usuario}
                </div>
                <div class="timeline-state-change">
                    Cambió de <span class="timeline-old-state">${cambio.estadoAnterior}</span> 
                    a <span class="timeline-new-state">${cambio.nuevoEstado}</span>
                </div>
                ${cambio.comentarios ? `<div class="timeline-details mt-2"><i class="fas fa-comment me-1"></i>${cambio.comentarios}</div>` : ''}
            </div>
        </div>
    `).join('');
}

// Limpiar historial (solo admin)
function clearHistorial() {
    if (confirm('¿Estás seguro de que deseas limpiar todo el historial de cambios? Esta acción no se puede deshacer.')) {
        historialCambios = [];
        localStorage.setItem('usat_historial_estados', JSON.stringify(historialCambios));
        renderTimeline();
        showNotification('Historial de cambios limpiado', 'success');
    }
}

// Formatear fecha y hora
function formatDateTime(date) {
    if (!date) return '-';
    const d = new Date(date);
    return d.toLocaleDateString('es-ES') + ' ' + d.toLocaleTimeString('es-ES');
}