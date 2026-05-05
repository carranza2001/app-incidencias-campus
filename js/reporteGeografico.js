// Reporte Geográfico - Lógica específica

let incidencias = [];
let map;
let markers = [];
let currentHeatLayer = null;
let currentClusterGroup = null;
let currentView = 'markers'; // markers, heat, clusters


// Coordenadas de las zonas del campus USAT (coordenadas reales de Google Maps)
const zonasCampus = {
    'Edificio Juan Pablo II': { lat: -6.760517, lng: -79.863500, incidencias: [], total: 0, criticas: 0 },
    'Edificio Antiguo': { lat: -6.760512, lng: -79.863349, incidencias: [], total: 0, criticas: 0 },
    'Edificio de Idiomas': { lat: -6.760464, lng: -79.862849, incidencias: [], total: 0, criticas: 0 },
    'Centro Especializado en Formación Odontológica': { lat: -6.760500, lng: -79.862500, incidencias: [], total: 0, criticas: 0 }
};

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    loadData();
    initializeMap();
    initializeEvents();
    renderStats();
    renderZonasList();
});

// Cargar datos
function loadData() {
    // Siempre cargar datos de prueba (comentar esta línea si quieres usar localStorage)
    localStorage.removeItem('usat_incidencias');
    
    const savedIncidencias = localStorage.getItem('usat_incidencias');
    if (savedIncidencias) {
        try {
            incidencias = JSON.parse(savedIncidencias);
        } catch (error) {
            console.error('Error al parsear localStorage:', error);
            incidencias = [];
        }
    }

    if (!Array.isArray(incidencias) || incidencias.length === 0) {
        incidencias = [
            { id: 1, titulo: 'Problema con servidor de correo', tipo: 'Red', urgencia: 'Alta', estado: 'En Proceso', usuario: 'jperez', zona: 'Edificio Juan Pablo II', fecha: '2026-05-01', descripcion: 'El servidor de correo no responde desde la mañana.' },
            { id: 2, titulo: 'Software de aula virtual no carga', tipo: 'Software', urgencia: 'Crítica', estado: 'Pendiente', usuario: 'mgonzalez', zona: 'Centro Especializado en Formación Odontológica', fecha: '2026-05-02', descripcion: 'Los estudiantes no pueden acceder a la plataforma de clases.' },
            { id: 3, titulo: 'Impresora no funciona', tipo: 'Hardware', urgencia: 'Media', estado: 'Resuelta', usuario: 'lramos', zona: 'Edificio Antiguo', fecha: '2026-04-28', descripcion: 'La impresora del laboratorio no imprime.' },
            { id: 4, titulo: 'Problemas de conectividad WiFi', tipo: 'Red', urgencia: 'Alta', estado: 'En Proceso', usuario: 'cflores', zona: 'Edificio de Idiomas', fecha: '2026-05-03', descripcion: 'La señal WiFi en la zona es intermitente.' },
            { id: 5, titulo: 'Error en sistema de notas', tipo: 'Software', urgencia: 'Crítica', estado: 'Pendiente', usuario: 'atorres', zona: 'Edificio Juan Pablo II', fecha: '2026-05-04', descripcion: 'La aplicación de notas no carga las calificaciones.' },
            { id: 6, titulo: 'Falla en aire acondicionado', tipo: 'Infraestructura', urgencia: 'Media', estado: 'Pendiente', usuario: 'mrojas', zona: 'Centro Especializado en Formación Odontológica', fecha: '2026-05-04', descripcion: 'La temperatura está muy alta.' },
            { id: 7, titulo: 'Problema de iluminación', tipo: 'Infraestructura', urgencia: 'Baja', estado: 'Resuelta', usuario: 'lcastro', zona: 'Edificio Antiguo', fecha: '2026-05-01', descripcion: 'Algunas lámparas están apagadas.' },
            { id: 8, titulo: 'Computadora no enciende', tipo: 'Hardware', urgencia: 'Alta', estado: 'Pendiente', usuario: 'pramirez', zona: 'Edificio de Idiomas', fecha: '2026-05-03', descripcion: 'Una PC no enciende.' },
            { id: 9, titulo: 'Filtro de agua dañado', tipo: 'Infraestructura', urgencia: 'Media', estado: 'Pendiente', usuario: 'jsanchez', zona: 'Centro Especializado en Formación Odontológica', fecha: '2026-05-05', descripcion: 'La fuente de agua presenta fugas.' },
            { id: 10, titulo: 'Proyector sin imagen', tipo: 'Hardware', urgencia: 'Alta', estado: 'Pendiente', usuario: 'dbautista', zona: 'Edificio Juan Pablo II', fecha: '2026-05-05', descripcion: 'El proyector no muestra imagen.' },
            { id: 11, titulo: 'Base de datos lenta', tipo: 'Software', urgencia: 'Alta', estado: 'En Proceso', usuario: 'mvelasquez', zona: 'Edificio Antiguo', fecha: '2026-05-05', descripcion: 'Las consultas al sistema tardan más de lo normal.' },
            { id: 12, titulo: 'Cambio de cerradura', tipo: 'Infraestructura', urgencia: 'Baja', estado: 'Pendiente', usuario: 'nrodriguez', zona: 'Edificio de Idiomas', fecha: '2026-05-04', descripcion: 'La puerta necesita nueva cerradura.' },
            { id: 13, titulo: 'Falla en ventilación', tipo: 'Infraestructura', urgencia: 'Media', estado: 'En Proceso', usuario: 'cjimenez', zona: 'Centro Especializado en Formación Odontológica', fecha: '2026-05-05', descripcion: 'El sistema de ventilación no está funcionando.' },
            { id: 14, titulo: 'Corte de electricidad', tipo: 'Red', urgencia: 'Crítica', estado: 'Pendiente', usuario: 'slopez', zona: 'Edificio Juan Pablo II', fecha: '2026-05-04', descripcion: 'Se ha perdido el suministro eléctrico.' }
        ];
        localStorage.setItem('usat_incidencias', JSON.stringify(incidencias));
    }
    
    console.log('Incidencias cargadas:', incidencias.length);
    console.log('Datos:', incidencias);
    
    // Asignar incidencias a zonas
    Object.keys(zonasCampus).forEach(zona => {
        zonasCampus[zona].incidencias = incidencias.filter(i => i.zona === zona);
        zonasCampus[zona].total = zonasCampus[zona].incidencias.length;
        zonasCampus[zona].criticas = zonasCampus[zona].incidencias.filter(i => i.urgencia === 'Crítica' || i.urgencia === 'Alta').length;
    });
    
    console.log('Zonas procesadas:', zonasCampus);
}

// Inicializar mapa
function initializeMap() {
    // Centro del campus USAT con las nuevas coordenadas
    map = L.map('map').setView([-6.760500, -79.862900], 19);
    
    // Capa de OpenStreetMap
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; CartoDB',
        subdomains: 'abcd',
        maxZoom: 19,
        minZoom: 15
    }).addTo(map);
    
    // Agregar marcadores
    addMarkersToMap();
}

// Agregar marcadores al mapa
function addMarkersToMap() {
    // Limpiar marcadores existentes y capa de calor si hay
    markers.forEach(marker => map.removeLayer(marker));
    markers = [];
    if (currentHeatLayer) {
        map.removeLayer(currentHeatLayer);
        currentHeatLayer = null;
    }
    
    // Filtrar incidencias según filtros
    let filteredIncidencias = filterIncidencias();
    
    // Agrupar por zona para crear marcadores con suma de incidencias
    const incidenciasPorZona = {};
    filteredIncidencias.forEach(inc => {
        if (!incidenciasPorZona[inc.zona]) {
            incidenciasPorZona[inc.zona] = [];
        }
        incidenciasPorZona[inc.zona].push(inc);
    });
    
    // Crear marcadores por zona
    Object.keys(zonasCampus).forEach(zona => {
        const coord = zonasCampus[zona];
        const incidenciasZona = incidenciasPorZona[zona] || [];
        const total = incidenciasZona.length;
        
        if (total > 0) {
            // Determinar color según urgencia máxima
            let maxUrgencia = 'Baja';
            incidenciasZona.forEach(inc => {
                const urgenciaValue = { 'Crítica': 4, 'Alta': 3, 'Media': 2, 'Baja': 1 };
                if (urgenciaValue[inc.urgencia] > urgenciaValue[maxUrgencia]) {
                    maxUrgencia = inc.urgencia;
                }
            });
            
            let color = getColorByUrgencia(maxUrgencia);
            
            // Crear marcador personalizado
            const marker = L.circleMarker([coord.lat, coord.lng], {
                radius: 12 + Math.min(total * 2, 20),
                fillColor: color,
                color: '#fff',
                weight: 2,
                opacity: 1,
                fillOpacity: 0.7
            }).addTo(map);
            
            // Tooltip
            marker.bindTooltip(`
                <div class="custom-tooltip">
                    <strong>${zona}</strong><br>
                    ${total} incidencia${total !== 1 ? 's' : ''}<br>
                    Urgencia máxima: ${maxUrgencia}
                </div>
            `, { sticky: true });
            
            // Popup con lista de incidencias
            const popupContent = `
                <div style="max-width: 300px;">
                    <h6><i class="fas fa-building"></i> ${zona}</h6>
                    <p class="mb-2"><strong>Total incidencias:</strong> ${total}</p>
                    <hr class="my-2">
                    <div style="max-height: 200px; overflow-y: auto;">
                        ${incidenciasZona.map(inc => `
                            <div class="mb-2 pb-2 border-bottom">
                                <div><strong>#${inc.id}</strong> - ${inc.titulo}</div>
                                <small class="text-muted">${inc.tipo} | ${inc.urgencia}</small>
                                <button onclick="verDetalleIncidencia(${inc.id})" class="btn btn-sm btn-primary mt-1">Ver más</button>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
            
            marker.bindPopup(popupContent);
            markers.push(marker);
        }
    });
    
    currentView = 'markers';
    
    // Si no hay incidencias, mostrar mensaje
    if (markers.length === 0) {
        map.bindPopup('<div class="text-center">No hay incidencias en las zonas seleccionadas</div>').openPopup();
    }
}

// Obtener color según urgencia
function getColorByUrgencia(urgencia) {
    switch(urgencia) {
        case 'Crítica': return '#dc3545';
        case 'Alta': return '#fd7e14';
        case 'Media': return '#ffc107';
        case 'Baja': return '#28a745';
        default: return '#6c757d';
    }
}

// Filtrar incidencias según filtros actuales
function filterIncidencias() {
    let filtered = [...incidencias];
    
    const tipo = document.getElementById('filterTipo').value;
    const urgencia = document.getElementById('filterUrgencia').value;
    const fechaDesde = document.getElementById('filterFechaDesde').value;
    const fechaHasta = document.getElementById('filterFechaHasta').value;
    
    if (tipo) filtered = filtered.filter(i => i.tipo === tipo);
    if (urgencia) filtered = filtered.filter(i => i.urgencia === urgencia);
    if (fechaDesde) filtered = filtered.filter(i => i.fecha >= fechaDesde);
    if (fechaHasta) filtered = filtered.filter(i => i.fecha <= fechaHasta);
    
    return filtered;
}

// Aplicar filtros y actualizar
function applyFilters() {
    addMarkersToMap();
    renderStats();
    renderZonasList();
}

// Inicializar eventos
function initializeEvents() {
    document.getElementById('filterTipo')?.addEventListener('change', () => applyFilters());
    document.getElementById('filterUrgencia')?.addEventListener('change', () => applyFilters());
    document.getElementById('filterFechaDesde')?.addEventListener('change', () => applyFilters());
    document.getElementById('filterFechaHasta')?.addEventListener('change', () => applyFilters());
    document.getElementById('btnResetMapa')?.addEventListener('click', resetMapView);
    document.getElementById('btnCalor')?.addEventListener('click', toggleHeatMap);
    document.getElementById('btnClusters')?.addEventListener('click', toggleClusters);
    document.getElementById('btnExpandirZonas')?.addEventListener('click', expandZonasList);
    document.getElementById('btnVerConversacion')?.addEventListener('click', verConversacion);
    
    // Evento para mostrar coordenadas del cursor
    map.on('mousemove', function(e) {
        const coords = document.getElementById('coordenadasCursor');
        if (coords) {
            coords.innerHTML = `<i class="fas fa-crosshairs"></i> Lat: ${e.latlng.lat.toFixed(6)}, Lng: ${e.latlng.lng.toFixed(6)}`;
        }
    });
}

// Resetear vista del mapa
function resetMapView() {
    map.setView([-6.760500, -79.862900], 19);
    showNotification('Vista del mapa restablecida', 'info');
}

// Alternar mapa de calor
function toggleHeatMap() {
    if (currentView === 'heat') {
        if (currentHeatLayer) {
            map.removeLayer(currentHeatLayer);
            currentHeatLayer = null;
        }
        addMarkersToMap();
        currentView = 'markers';
        showNotification('Vista de marcadores activada', 'info');
    } else {
        // Limpiar marcadores existentes y clusters
        markers.forEach(marker => map.removeLayer(marker));
        markers = [];
        if (currentClusterGroup) {
            map.removeLayer(currentClusterGroup);
            currentClusterGroup = null;
        }
        
        const heatData = [];
        const filteredIncidencias = filterIncidencias();
        filteredIncidencias.forEach(inc => {
            const coord = zonasCampus[inc.zona];
            if (!coord) return;
            const urgenciaValue = { 'Crítica': 4, 'Alta': 3, 'Media': 2, 'Baja': 1 };
            const peso = urgenciaValue[inc.urgencia] || 1;
            heatData.push([coord.lat, coord.lng, peso]);
        });
        
        if (currentHeatLayer) {
            map.removeLayer(currentHeatLayer);
        }
        
        currentHeatLayer = L.heatLayer(heatData, {
            radius: 40,
            blur: 30,
            maxZoom: 17,
            gradient: {
                0.2: '#2dc4ff',
                0.4: '#26a9ff',
                0.6: '#ffab00',
                0.8: '#ff4e00',
                1.0: '#d10000'
            }
        }).addTo(map);
        
        currentView = 'heat';
        showNotification('Mapa de calor activado - Las zonas más rojas indican más incidencias', 'success');
    }
}

// Alternar clusters
function toggleClusters() {
    if (currentView === 'clusters') {
        addMarkersToMap();
        currentView = 'markers';
        showNotification('Vista de marcadores activada', 'info');
    } else {
        if (currentHeatLayer) {
            map.removeLayer(currentHeatLayer);
            currentHeatLayer = null;
        }
        markers.forEach(marker => map.removeLayer(marker));
        markers = [];
        if (currentClusterGroup) {
            map.removeLayer(currentClusterGroup);
            currentClusterGroup = null;
        }
        
        const filteredIncidencias = filterIncidencias();
        const clusterData = {};
        filteredIncidencias.forEach(inc => {
            clusterData[inc.zona] = (clusterData[inc.zona] || 0) + 1;
        });
        
        currentClusterGroup = L.layerGroup();
        Object.keys(clusterData).forEach(zona => {
            const coord = zonasCampus[zona];
            const total = clusterData[zona];
            const radius = 20 + Math.min(total * 2, 30);
            
            const marker = L.circleMarker([coord.lat, coord.lng], {
                radius: radius,
                fillColor: '#0a58ca',
                color: '#fff',
                weight: 2,
                fillOpacity: 0.8
            }).bindTooltip(`${zona}: ${total} incidencias`);
            currentClusterGroup.addLayer(marker);
        });
        
        currentClusterGroup.addTo(map);
        currentView = 'clusters';
        showNotification('Vista de clusters activada - Círculos agrupados por zona', 'success');
    }
}

// Renderizar estadísticas
function renderStats() {
    const filtered = filterIncidencias();
    const zonasConIncidencias = new Set(filtered.map(i => i.zona));
    const puntosCriticos = filtered.filter(i => i.urgencia === 'Crítica' || i.urgencia === 'Alta').length;
    const resueltas = filtered.filter(i => i.estado === 'Resuelta').length;
    const tasaResolucion = filtered.length > 0 ? Math.round((resueltas / filtered.length) * 100) : 0;
    
    document.getElementById('totalZonas').textContent = zonasConIncidencias.size;
    document.getElementById('totalIncidenciasMapa').textContent = filtered.length;
    document.getElementById('puntosCriticos').textContent = puntosCriticos;
    document.getElementById('tasaResolucionMapa').textContent = `${tasaResolucion}%`;
}

// Renderizar lista de zonas
function renderZonasList() {
    const filtered = filterIncidencias();
    const zonasContainer = document.getElementById('zonasList');
    
    // Contar incidencias por zona con filtros
    const zonasConteo = {};
    filtered.forEach(inc => {
        zonasConteo[inc.zona] = (zonasConteo[inc.zona] || 0) + 1;
    });
    
    // Determinar nivel crítico por zona
    const zonasCriticas = {};
    filtered.forEach(inc => {
        if (inc.urgencia === 'Crítica' || inc.urgencia === 'Alta') {
            zonasCriticas[inc.zona] = (zonasCriticas[inc.zona] || 0) + 1;
        }
    });
    
    const zonasOrdenadas = Object.keys(zonasCampus)
        .map(zona => ({ nombre: zona, total: zonasConteo[zona] || 0, criticas: zonasCriticas[zona] || 0 }))
        .filter(z => z.total > 0)
        .sort((a, b) => b.total - a.total);
    
    if (zonasOrdenadas.length === 0) {
        zonasContainer.innerHTML = '<div class="text-center text-muted py-4">No hay incidencias en las zonas seleccionadas</div>';
        return;
    }
    
    zonasContainer.innerHTML = zonasOrdenadas.map(zona => {
        let nivelClass = '';
        let nivelTexto = '';
        if (zona.criticas > 2) {
            nivelClass = 'critica';
            nivelTexto = 'Crítica';
        } else if (zona.criticas > 0) {
            nivelClass = 'alta';
            nivelTexto = 'Atención';
        } else {
            nivelClass = 'baja';
            nivelTexto = 'Normal';
        }
        
        return `
            <div class="zona-item" onclick="centrarEnZona('${zona.nombre}')">
                <div class="zona-nombre">
                    <i class="fas ${getIconoZona(zona.nombre)}"></i>
                    ${zona.nombre}
                </div>
                <div class="zona-stats">
                    <span class="zona-count">${zona.total}</span>
                    <span class="zona-badge ${nivelClass}">${nivelTexto}</span>
                </div>
            </div>
        `;
    }).join('');
}

// Centrar mapa en una zona específica
function centrarEnZona(zonaNombre) {
    const coord = zonasCampus[zonaNombre];
    if (coord) {
        map.setView([coord.lat, coord.lng], 18);
        showNotification(`Centrando en ${zonaNombre}`, 'info');
    }
}

// Ver detalle de incidencia
let currentIncidenciaDetalle = null;

function verDetalleIncidencia(id) {
    const incidencia = incidencias.find(i => i.id === id);
    if (!incidencia) return;
    
    currentIncidenciaDetalle = incidencia;
    
    let headerColor = '';
    let urgenciaColor = '';
    switch(incidencia.urgencia) {
        case 'Crítica': headerColor = '#dc3545'; urgenciaColor = 'bg-danger'; break;
        case 'Alta': headerColor = '#fd7e14'; urgenciaColor = 'bg-warning'; break;
        case 'Media': headerColor = '#ffc107'; urgenciaColor = 'bg-warning text-dark'; break;
        default: headerColor = '#28a745'; urgenciaColor = 'bg-success';
    }
    
    document.getElementById('modalHeaderColor').style.backgroundColor = headerColor;
    
    const modalBody = document.getElementById('detalleIncidenciaBody');
    modalBody.innerHTML = `
        <div class="incidencia-detalle">
            <div class="detalle-row">
                <div class="detalle-label">ID Incidencia:</div>
                <div class="detalle-value"><strong>#${incidencia.id}</strong></div>
            </div>
            <div class="detalle-row">
                <div class="detalle-label">Título:</div>
                <div class="detalle-value">${incidencia.titulo}</div>
            </div>
            <div class="detalle-row">
                <div class="detalle-label">Tipo:</div>
                <div class="detalle-value">${incidencia.tipo}</div>
            </div>
            <div class="detalle-row">
                <div class="detalle-label">Urgencia:</div>
                <div class="detalle-value">
                    <span class="incidencia-urgencia ${urgenciaColor}">${incidencia.urgencia}</span>
                </div>
            </div>
            <div class="detalle-row">
                <div class="detalle-label">Estado:</div>
                <div class="detalle-value">
                    <span class="badge-estado ${incidencia.estado.replace(' ', '-')}">${incidencia.estado}</span>
                </div>
            </div>
            <div class="detalle-row">
                <div class="detalle-label">Zona:</div>
                <div class="detalle-value"><i class="fas fa-map-marker-alt"></i> ${incidencia.zona}</div>
            </div>
            <div class="detalle-row">
                <div class="detalle-label">Usuario Reporta:</div>
                <div class="detalle-value">${incidencia.usuario}</div>
            </div>
            <div class="detalle-row">
                <div class="detalle-label">Fecha Reporte:</div>
                <div class="detalle-value">${formatDate(incidencia.fecha)}</div>
            </div>
            <div class="detalle-row">
                <div class="detalle-label">Descripción:</div>
                <div class="detalle-value">${incidencia.descripcion || 'Sin descripción adicional'}</div>
            </div>
        </div>
    `;
    
    const modal = new bootstrap.Modal(document.getElementById('detalleIncidenciaModal'));
    modal.show();
}

// Ver conversación de la incidencia
function verConversacion() {
    if (currentIncidenciaDetalle) {
        bootstrap.Modal.getInstance(document.getElementById('detalleIncidenciaModal')).hide();
        window.location.href = `respuestaSeguimiento.html?incidencia=${currentIncidenciaDetalle.id}`;
    }
}

// Expandir lista de zonas
function expandZonasList() {
    const modal = new bootstrap.Modal(document.getElementById('detalleIncidenciaModal'));
    const modalBody = document.getElementById('detalleIncidenciaBody');
    
    const filtered = filterIncidencias();
    const zonasConteo = {};
    filtered.forEach(inc => {
        zonasConteo[inc.zona] = (zonasConteo[inc.zona] || 0) + 1;
    });
    
    modalBody.innerHTML = `
        <h6>Todas las zonas con incidencias</h6>
        <div class="list-group">
            ${Object.keys(zonasConteo).map(zona => `
                <div class="list-group-item d-flex justify-content-between align-items-center">
                    ${zona}
                    <span class="badge bg-primary rounded-pill">${zonasConteo[zona]}</span>
                </div>
            `).join('')}
        </div>
    `;
    
    document.getElementById('modalHeaderColor').style.backgroundColor = '#0a58ca';
    modal.show();
}

// Obtener icono según zona
function getIconoZona(zona) {
    const iconos = {
        'Pabellón A': 'fa-building',
        'Pabellón B': 'fa-building',
        'Pabellón C': 'fa-building',
        'Biblioteca Central': 'fa-book',
        'Auditorio Principal': 'fa-chalkboard',
        'Laboratorio de Cómputo': 'fa-laptop-code',
        'Área Administrativa': 'fa-file-alt',
        'Cafetería': 'fa-utensils',
        // 👇 NUEVAS ZONAS - Agrega iconos apropiados:
        'Estacionamiento Norte': 'fa-parking',
        'Gimnasio USAT': 'fa-dumbbell',
        'Capilla Universitaria': 'fa-church'
    };
    return iconos[zona] || 'fa-map-marker-alt';
}