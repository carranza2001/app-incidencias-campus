// Visualización de Evidencias - Lógica específica

let evidencias = [];
let incidencias = [];
let currentPage = 1;
const itemsPerPage = 12;
let currentFilter = {
    tipoEvidencia: '',
    tipoIncidencia: '',
    search: ''
};

let currentEvidenciaId = null;

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    loadData();
    initializeEvents();
    renderStats();
    renderGallery();
    renderIncidenciasTable();
    populateIncidenciaSelect();
    initFilePreview();
});

// Cargar datos
function loadData() {
    // Cargar incidencias
    const savedIncidencias = localStorage.getItem('usat_incidencias');
    if (savedIncidencias) {
        incidencias = JSON.parse(savedIncidencias);
    } else {
        incidencias = [
            { id: 1, titulo: 'Problema con servidor de correo', tipo: 'Red', urgencia: 'Alta', estado: 'Pendiente', usuario: 'jperez', fecha: '2026-05-01' },
            { id: 2, titulo: 'Software de aula virtual no carga', tipo: 'Software', urgencia: 'Crítica', estado: 'En Proceso', usuario: 'mgonzalez', fecha: '2026-05-02' },
            { id: 3, titulo: 'Impresora no funciona', tipo: 'Hardware', urgencia: 'Media', estado: 'Resuelta', usuario: 'lramos', fecha: '2026-04-28' }
        ];
        localStorage.setItem('usat_incidencias', JSON.stringify(incidencias));
    }
    
    // Cargar evidencias
    const savedEvidencias = localStorage.getItem('usat_evidencias');
    if (savedEvidencias) {
        evidencias = JSON.parse(savedEvidencias);
    } else {
        // Crear evidencias de ejemplo
        evidencias = [
            {
                id: 1,
                incidenciaId: 1,
                incidenciaTitulo: 'Problema con servidor de correo',
                titulo: 'Captura de error del servidor',
                descripcion: 'Pantalla de error al intentar acceder al correo',
                tipo: 'imagen',
                url: 'https://via.placeholder.com/300x200/0a58ca/white?text=Error+Servidor',
                size: '245 KB',
                fecha: '2026-05-01T10:30:00',
                usuario: 'jperez'
            },
            {
                id: 2,
                incidenciaId: 2,
                incidenciaTitulo: 'Software de aula virtual no carga',
                titulo: 'Log de errores',
                descripcion: 'Archivo de log con los errores detectados',
                tipo: 'documento',
                url: '#',
                size: '1.2 MB',
                fecha: '2026-05-02T14:15:00',
                usuario: 'mgonzalez'
            },
            {
                id: 3,
                incidenciaId: 2,
                incidenciaTitulo: 'Software de aula virtual no carga',
                titulo: 'Captura de pantalla del problema',
                descripcion: 'Pantalla de carga infinita',
                tipo: 'imagen',
                url: 'https://via.placeholder.com/300x200/28a745/white?text=Carga+Infinita',
                size: '512 KB',
                fecha: '2026-05-02T15:00:00',
                usuario: 'mgonzalez'
            }
        ];
        localStorage.setItem('usat_evidencias', JSON.stringify(evidencias));
    }
}

// Inicializar eventos
function initializeEvents() {
    document.getElementById('filterTipoEvidencia')?.addEventListener('change', () => applyFilters());
    document.getElementById('filterTipoIncidencia')?.addEventListener('change', () => applyFilters());
    document.getElementById('searchInput')?.addEventListener('keyup', () => applyFilters());
    document.getElementById('clearFilters')?.addEventListener('click', clearFilters);
    document.getElementById('btnTodas')?.addEventListener('click', () => filterByTipo(''));
    document.getElementById('btnImagenes')?.addEventListener('click', () => filterByTipo('imagen'));
    document.getElementById('btnDocumentos')?.addEventListener('click', () => filterByTipo('documento'));
    document.getElementById('subirEvidenciaForm')?.addEventListener('submit', subirEvidencia);
    document.getElementById('btnEliminarEvidencia')?.addEventListener('click', eliminarEvidencia);
    document.getElementById('btnDescargarEvidencia')?.addEventListener('click', descargarEvidencia);
}

// Inicializar previsualización de archivo
function initFilePreview() {
    const fileInput = document.getElementById('evidenciaArchivo');
    if (fileInput) {
        fileInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            const previewContainer = document.getElementById('previewContainer');
            const imagePreview = document.getElementById('imagePreview');
            
            if (file && file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    imagePreview.innerHTML = `<img src="${event.target.result}" alt="Vista previa">`;
                    previewContainer.style.display = 'block';
                };
                reader.readAsDataURL(file);
            } else if (file) {
                imagePreview.innerHTML = `<div class="file-preview"><i class="fas fa-file-alt fa-3x"></i><p>${file.name}</p></div>`;
                previewContainer.style.display = 'block';
            } else {
                previewContainer.style.display = 'none';
                imagePreview.innerHTML = '';
            }
        });
    }
}

// Aplicar filtros
function applyFilters() {
    currentFilter = {
        tipoEvidencia: document.getElementById('filterTipoEvidencia').value,
        tipoIncidencia: document.getElementById('filterTipoIncidencia').value,
        search: document.getElementById('searchInput').value.toLowerCase()
    };
    currentPage = 1;
    renderGallery();
}

// Limpiar filtros
function clearFilters() {
    document.getElementById('filterTipoEvidencia').value = '';
    document.getElementById('filterTipoIncidencia').value = '';
    document.getElementById('searchInput').value = '';
    applyFilters();
}

// Filtrar por tipo
function filterByTipo(tipo) {
    document.getElementById('filterTipoEvidencia').value = tipo;
    applyFilters();
}

// Renderizar estadísticas
function renderStats() {
    const total = evidencias.length;
    const imagenes = evidencias.filter(e => e.tipo === 'imagen').length;
    const documentos = evidencias.filter(e => e.tipo === 'documento').length;
    
    // Calcular tamaño total (simulado)
    let totalSize = 0;
    evidencias.forEach(e => {
        const sizeStr = e.size.replace(' KB', '').replace(' MB', '');
        if (e.size.includes('MB')) {
            totalSize += parseFloat(sizeStr) * 1024;
        } else {
            totalSize += parseFloat(sizeStr);
        }
    });
    
    let sizeDisplay = '';
    if (totalSize > 1024) {
        sizeDisplay = (totalSize / 1024).toFixed(1) + ' MB';
    } else {
        sizeDisplay = totalSize.toFixed(0) + ' KB';
    }
    
    document.getElementById('totalEvidencias').textContent = total;
    document.getElementById('totalImagenes').textContent = imagenes;
    document.getElementById('totalDocumentos').textContent = documentos;
    document.getElementById('totalSize').textContent = sizeDisplay;
}

// Renderizar galería
function renderGallery() {
    let filtered = [...evidencias];
    
    if (currentFilter.tipoEvidencia) {
        filtered = filtered.filter(e => e.tipo === currentFilter.tipoEvidencia);
    }
    
    if (currentFilter.tipoIncidencia) {
        filtered = filtered.filter(e => {
            const incidencia = incidencias.find(i => i.id === e.incidenciaId);
            return incidencia && incidencia.tipo === currentFilter.tipoIncidencia;
        });
    }
    
    if (currentFilter.search) {
        filtered = filtered.filter(e => 
            e.titulo.toLowerCase().includes(currentFilter.search) ||
            e.descripcion.toLowerCase().includes(currentFilter.search) ||
            e.incidenciaTitulo.toLowerCase().includes(currentFilter.search)
        );
    }
    
    const totalPages = Math.ceil(filtered.length / itemsPerPage);
    const start = (currentPage - 1) * itemsPerPage;
    const paginated = filtered.slice(start, start + itemsPerPage);
    
    const galleryGrid = document.getElementById('galleryGrid');
    const galleryEmpty = document.getElementById('galleryEmpty');
    
    if (paginated.length === 0) {
        galleryEmpty.style.display = 'block';
        galleryGrid.style.display = 'none';
        document.getElementById('galleryPagination').innerHTML = '';
        return;
    }
    
    galleryEmpty.style.display = 'none';
    galleryGrid.style.display = 'grid';
    
    galleryGrid.innerHTML = paginated.map(ev => `
        <div class="gallery-item" onclick="verEvidencia(${ev.id})">
            ${ev.tipo === 'imagen' ? 
                `<img src="${ev.url}" alt="${ev.titulo}" class="gallery-image">` :
                `<div class="gallery-icon">
                    <i class="fas ${ev.tipo === 'documento' ? 'fa-file-alt' : 'fa-video'}"></i>
                 </div>`
            }
            <div class="gallery-info">
                <div class="gallery-title">${ev.titulo}</div>
                <div class="gallery-meta">
                    <span><i class="fas fa-folder me-1"></i>${ev.incidenciaTitulo}</span>
                    <span class="gallery-badge ${ev.tipo === 'imagen' ? 'badge-imagen' : 'badge-documento'}">
                        ${ev.tipo === 'imagen' ? 'Imagen' : 'Documento'}
                    </span>
                </div>
                <div class="gallery-meta">
                    <span><i class="fas fa-user me-1"></i>${ev.usuario}</span>
                    <span><i class="fas fa-calendar me-1"></i>${formatDate(ev.fecha)}</span>
                </div>
            </div>
        </div>
    `).join('');
    
    // Paginación
    let paginationHtml = `<ul class="pagination">`;
    paginationHtml += `<li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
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
    paginationHtml += `</ul>`;
    document.getElementById('galleryPagination').innerHTML = paginationHtml;
}

function changePage(page) {
    currentPage = page;
    renderGallery();
}

// Renderizar tabla de incidencias
function renderIncidenciasTable() {
    const incidenciasConEvidencias = incidencias.filter(i => 
        evidencias.some(e => e.incidenciaId === i.id)
    );
    
    document.getElementById('totalIncidenciasConEvidencias').textContent = incidenciasConEvidencias.length;
    
    const tbody = document.getElementById('incidenciasTable');
    tbody.innerHTML = incidenciasConEvidencias.map(inc => {
        const evidenciasCount = evidencias.filter(e => e.incidenciaId === inc.id).length;
        return `
            <tr>
                <td>${inc.id}</td>
                <td><strong>${inc.titulo}</strong></td>
                <td>${inc.tipo}</td>
                <td><span class="badge-urgencia ${inc.urgencia}">${inc.urgencia}</span></td>
                <td><span class="badge-estado ${inc.estado.replace(' ', '-')}">${inc.estado}</span></td>
                <td>${inc.usuario}</td>
                <td>${formatDate(inc.fecha)}</td>
                <td><span class="badge bg-primary">${evidenciasCount}</span> evidencias</span></td>
                <td>
                    <button class="btn-action btn-ver" onclick="verIncidenciaCompleta(${inc.id})">
                        <i class="fas fa-info-circle"></i> Ver
                    </button>
                    <button class="btn-action btn-evidencias" onclick="verEvidenciasIncidencia(${inc.id})">
                        <i class="fas fa-images"></i> Evidencias
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

// Poblar select de incidencias
function populateIncidenciaSelect() {
    const select = document.getElementById('evidenciaIncidencia');
    if (select) {
        select.innerHTML = '<option value="">Seleccionar incidencia...</option>' + 
            incidencias.map(inc => `<option value="${inc.id}">#${inc.id} - ${inc.titulo}</option>`).join('');
    }
}

// Subir evidencia
function subirEvidencia(e) {
    e.preventDefault();
    
    const incidenciaId = parseInt(document.getElementById('evidenciaIncidencia').value);
    const titulo = document.getElementById('evidenciaTitulo').value;
    const descripcion = document.getElementById('evidenciaDescripcion').value;
    const archivo = document.getElementById('evidenciaArchivo').files[0];
    
    if (!incidenciaId || !titulo || !archivo) {
        showNotification('Por favor complete todos los campos obligatorios', 'error');
        return;
    }
    
    const incidencia = incidencias.find(i => i.id === incidenciaId);
    const tipo = archivo.type.startsWith('image/') ? 'imagen' : 'documento';
    const sizeKB = (archivo.size / 1024).toFixed(1);
    const sizeDisplay = sizeKB > 1024 ? (sizeKB / 1024).toFixed(1) + ' MB' : sizeKB + ' KB';
    
    // Crear URL temporal para vista previa (simulada)
    let url = '#';
    if (tipo === 'imagen') {
        const reader = new FileReader();
        reader.onload = function(event) {
            url = event.target.result;
        };
        reader.readAsDataURL(archivo);
        url = URL.createObjectURL(archivo);
    }
    
    const nuevaEvidencia = {
        id: evidencias.length + 1,
        incidenciaId: incidenciaId,
        incidenciaTitulo: incidencia.titulo,
        titulo: titulo,
        descripcion: descripcion,
        tipo: tipo,
        url: url || '#',
        size: sizeDisplay,
        fecha: new Date().toISOString(),
        usuario: sessionStorage.getItem('username') || 'admin'
    };
    
    evidencias.unshift(nuevaEvidencia);
    localStorage.setItem('usat_evidencias', JSON.stringify(evidencias));
    
    // Cerrar modal y limpiar formulario
    bootstrap.Modal.getInstance(document.getElementById('subirEvidenciaModal')).hide();
    document.getElementById('subirEvidenciaForm').reset();
    document.getElementById('previewContainer').style.display = 'none';
    
    renderStats();
    renderGallery();
    renderIncidenciasTable();
    showNotification('Evidencia subida correctamente', 'success');
}

// Ver evidencia
function verEvidencia(id) {
    currentEvidenciaId = id;
    const evidencia = evidencias.find(e => e.id === id);
    const incidencia = incidencias.find(i => i.id === evidencia.incidenciaId);
    
    const modalBody = document.getElementById('evidenciaDetailContent');
    modalBody.innerHTML = `
        <div class="evidencia-completa">
            <div class="evidencia-visual">
                ${evidencia.tipo === 'imagen' ? 
                    `<img src="${evidencia.url}" alt="${evidencia.titulo}" class="img-fluid" id="evidenciaImg">` :
                    `<div class="file-icon">
                        <i class="fas ${evidencia.tipo === 'documento' ? 'fa-file-alt' : 'fa-video'} fa-4x"></i>
                        <p class="mt-2">${evidencia.titulo}</p>
                     </div>`
                }
            </div>
            <div class="evidencia-info-completa">
                <h6><i class="fas fa-info-circle me-2"></i>Información de la Evidencia</h6>
                <p><strong>Título:</strong> ${evidencia.titulo}</p>
                <p><strong>Descripción:</strong> ${evidencia.descripcion || 'Sin descripción'}</p>
                <p><strong>Incidencia asociada:</strong> #${incidencia.id} - ${incidencia.titulo}</p>
                <p><strong>Tipo:</strong> ${evidencia.tipo === 'imagen' ? 'Imagen' : 'Documento'}</p>
                <p><strong>Tamaño:</strong> ${evidencia.size}</p>
                <p><strong>Subido por:</strong> ${evidencia.usuario}</p>
                <p><strong>Fecha:</strong> ${formatDateTime(evidencia.fecha)}</p>
            </div>
        </div>
    `;
    
    const modal = new bootstrap.Modal(document.getElementById('verEvidenciaModal'));
    modal.show();
}

// Eliminar evidencia
function eliminarEvidencia() {
    if (confirm('¿Estás seguro de eliminar esta evidencia?')) {
        evidencias = evidencias.filter(e => e.id !== currentEvidenciaId);
        localStorage.setItem('usat_evidencias', JSON.stringify(evidencias));
        
        bootstrap.Modal.getInstance(document.getElementById('verEvidenciaModal')).hide();
        renderStats();
        renderGallery();
        renderIncidenciasTable();
        showNotification('Evidencia eliminada correctamente', 'success');
    }
}

// Descargar evidencia
function descargarEvidencia() {
    const evidencia = evidencias.find(e => e.id === currentEvidenciaId);
    if (evidencia && evidencia.url !== '#') {
        const link = document.createElement('a');
        link.href = evidencia.url;
        link.download = evidencia.titulo;
        link.click();
        showNotification('Descargando archivo...', 'info');
    } else {
        showNotification('No se puede descargar este archivo', 'error');
    }
}

// Ver incidencia completa
function verIncidenciaCompleta(id) {
    const incidencia = incidencias.find(i => i.id === id);
    const evidenciasIncidencia = evidencias.filter(e => e.incidenciaId === id);
    
    const modalBody = document.getElementById('incidenciaCompletaContent');
    modalBody.innerHTML = `
        <div class="incidencia-seccion">
            <h6><i class="fas fa-info-circle me-2"></i>Información General</h6>
            <div class="incidencia-grid">
                <div><strong>ID:</strong> ${incidencia.id}</div>
                <div><strong>Título:</strong> ${incidencia.titulo}</div>
                <div><strong>Tipo:</strong> ${incidencia.tipo}</div>
                <div><strong>Urgencia:</strong> <span class="badge-urgencia ${incidencia.urgencia}">${incidencia.urgencia}</span></div>
                <div><strong>Estado:</strong> <span class="badge-estado ${incidencia.estado.replace(' ', '-')}">${incidencia.estado}</span></div>
                <div><strong>Usuario reporta:</strong> ${incidencia.usuario}</div>
                <div><strong>Fecha reporte:</strong> ${formatDate(incidencia.fecha)}</div>
                <div><strong>Total evidencias:</strong> ${evidenciasIncidencia.length}</div>
            </div>
        </div>
        <div class="incidencia-seccion">
            <h6><i class="fas fa-images me-2"></i>Evidencias Asociadas (${evidenciasIncidencia.length})</h6>
            <div class="row">
                ${evidenciasIncidencia.map(ev => `
                    <div class="col-md-4 mb-3">
                        <div class="card h-100" style="cursor: pointer;" onclick="verEvidencia(${ev.id})">
                            ${ev.tipo === 'imagen' ? 
                                `<img src="${ev.url}" class="card-img-top" style="height: 150px; object-fit: cover;">` :
                                `<div class="text-center p-4 bg-light">
                                    <i class="fas fa-file-alt fa-3x text-secondary"></i>
                                 </div>`
                            }
                            <div class="card-body p-2">
                                <small class="fw-bold">${ev.titulo}</small>
                                <small class="d-block text-muted">${formatDate(ev.fecha)}</small>
                            </div>
                        </div>
                    </div>
                `).join('')}
                ${evidenciasIncidencia.length === 0 ? '<p class="text-muted">No hay evidencias asociadas a esta incidencia</p>' : ''}
            </div>
        </div>
    `;
    
    const modal = new bootstrap.Modal(document.getElementById('verIncidenciaCompletaModal'));
    modal.show();
}

// Ver evidencias de una incidencia específica
function verEvidenciasIncidencia(id) {
    const incidencia = incidencias.find(i => i.id === id);
    currentFilter = {
        tipoEvidencia: '',
        tipoIncidencia: '',
        search: incidencia.titulo
    };
    document.getElementById('searchInput').value = incidencia.titulo;
    applyFilters();
    
    // Scroll a la galería
    document.querySelector('.gallery-container').scrollIntoView({ behavior: 'smooth' });
    showNotification(`Mostrando evidencias de: ${incidencia.titulo}`, 'info');
}

// Formatear fecha y hora
function formatDateTime(date) {
    if (!date) return '-';
    const d = new Date(date);
    return d.toLocaleDateString('es-ES') + ' ' + d.toLocaleTimeString('es-ES');
}