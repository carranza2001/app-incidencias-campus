// Respuesta y Seguimiento - Lógica específica

let mensajes = [];
let incidencias = [];
let currentConversacionId = null;
let currentPage = 1;
const rowsPerPage = 8;
let currentFilters = {
    estado: '',
    tipoIncidencia: '',
    usuario: '',
    search: ''
};

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    loadData();
    initializeEvents();
    renderStats();
    renderConversacionesList();
});

// Cargar datos
function loadData() {
    // Cargar incidencias
    const savedIncidencias = localStorage.getItem('usat_incidencias');
    if (savedIncidencias) {
        incidencias = JSON.parse(savedIncidencias);
    } else {
        incidencias = [
            { id: 1, titulo: 'Problema con servidor de correo', tipo: 'Red', urgencia: 'Alta', estado: 'En Proceso', usuario: 'jperez', email: 'jperez@usat.edu.pe', fecha: '2026-05-01' },
            { id: 2, titulo: 'Software de aula virtual no carga', tipo: 'Software', urgencia: 'Crítica', estado: 'Pendiente', usuario: 'mgonzalez', email: 'mgonzalez@usat.edu.pe', fecha: '2026-05-02' },
            { id: 3, titulo: 'Impresora no funciona', tipo: 'Hardware', urgencia: 'Media', estado: 'Resuelta', usuario: 'lramos', email: 'lramos@usat.edu.pe', fecha: '2026-04-28' }
        ];
        localStorage.setItem('usat_incidencias', JSON.stringify(incidencias));
    }
    
    // Cargar mensajes
    const savedMensajes = localStorage.getItem('usat_mensajes');
    if (savedMensajes) {
        mensajes = JSON.parse(savedMensajes);
    } else {
        mensajes = [
            {
                id: 1,
                incidenciaId: 1,
                remitente: 'admin',
                remitenteNombre: 'Administrador',
                destinatario: 'jperez',
                mensaje: 'Hemos recibido tu reporte. ¿Podrías proporcionar más detalles sobre el error que ves?',
                tipo: 'mensaje',
                adjunto: null,
                estado: 'respondido',
                fecha: '2026-05-01T09:00:00',
                leido: true
            },
            {
                id: 2,
                incidenciaId: 1,
                remitente: 'jperez',
                remitenteNombre: 'Juan Pérez',
                destinatario: 'admin',
                mensaje: 'El error muestra "Conexión rechazada" cuando intento acceder al correo',
                tipo: 'mensaje',
                adjunto: null,
                estado: 'respondido',
                fecha: '2026-05-01T10:30:00',
                leido: true
            },
            {
                id: 3,
                incidenciaId: 2,
                remitente: 'admin',
                remitenteNombre: 'Administrador',
                destinatario: 'mgonzalez',
                mensaje: '¿Podría adjuntar una captura de pantalla del error?',
                tipo: 'solicitud_info',
                adjunto: null,
                estado: 'pendiente',
                fecha: '2026-05-03T08:00:00',
                leido: false
            }
        ];
        localStorage.setItem('usat_mensajes', JSON.stringify(mensajes));
    }
}

// Inicializar eventos
function initializeEvents() {
    document.getElementById('filterEstadoMsj')?.addEventListener('change', () => applyFilters());
    document.getElementById('filterTipoIncidencia')?.addEventListener('change', () => applyFilters());
    document.getElementById('filterUsuario')?.addEventListener('keyup', () => applyFilters());
    document.getElementById('searchInput')?.addEventListener('keyup', () => applyFilters());
    document.getElementById('clearFilters')?.addEventListener('click', clearFilters);
    document.getElementById('btnPendientes')?.addEventListener('click', filterPendientes);
    document.getElementById('btnEnviarMensaje')?.addEventListener('click', enviarMensaje);
    document.getElementById('btnAdjuntar')?.addEventListener('click', () => document.getElementById('archivoAdjunto').click());
    document.getElementById('btnSolicitarInfo')?.addEventListener('click', solicitarInformacion);
    document.getElementById('btnCerrarCaso')?.addEventListener('click', cerrarCaso);
    document.getElementById('archivoAdjunto')?.addEventListener('change', prepararAdjunto);
}

// Aplicar filtros
function applyFilters() {
    currentFilters = {
        estado: document.getElementById('filterEstadoMsj').value,
        tipoIncidencia: document.getElementById('filterTipoIncidencia').value,
        usuario: document.getElementById('filterUsuario').value.toLowerCase(),
        search: document.getElementById('searchInput').value.toLowerCase()
    };
    currentPage = 1;
    renderConversacionesList();
}

// Limpiar filtros
function clearFilters() {
    document.getElementById('filterEstadoMsj').value = '';
    document.getElementById('filterTipoIncidencia').value = '';
    document.getElementById('filterUsuario').value = '';
    document.getElementById('searchInput').value = '';
    applyFilters();
}

// Filtrar pendientes
function filterPendientes() {
    document.getElementById('filterEstadoMsj').value = 'pendiente';
    applyFilters();
}

// Renderizar estadísticas
function renderStats() {
    const total = mensajes.length;
    const pendientes = mensajes.filter(m => m.estado === 'pendiente' && m.remitente !== 'admin').length;
    const respondidos = mensajes.filter(m => m.estado === 'respondido').length;
    
    // Calcular tiempo promedio de respuesta (simulado)
    const tiempoPromedio = '2.5 horas';
    
    document.getElementById('totalMensajes').textContent = total;
    document.getElementById('pendientesRespuesta').textContent = pendientes;
    document.getElementById('respondidos').textContent = respondidos;
    document.getElementById('tiempoPromedioRespuesta').textContent = tiempoPromedio;
}

// Obtener última conversación por incidencia
function getUltimoMensaje(incidenciaId) {
    const msgs = mensajes.filter(m => m.incidenciaId === incidenciaId);
    if (msgs.length === 0) return null;
    return msgs.sort((a, b) => new Date(b.fecha) - new Date(a.fecha))[0];
}

// Obtener estado de conversación
function getEstadoConversacion(incidenciaId) {
    const ultimo = getUltimoMensaje(incidenciaId);
    if (!ultimo) return 'pendiente';
    
    // Si el último mensaje es del usuario y no ha sido respondido por admin
    if (ultimo.remitente !== 'admin' && ultimo.estado === 'pendiente') {
        return 'pendiente';
    }
    return ultimo.estado;
}

// Renderizar lista de conversaciones
function renderConversacionesList() {
    let filtered = [...incidencias];
    
    if (currentFilters.tipoIncidencia) {
        filtered = filtered.filter(i => i.tipo === currentFilters.tipoIncidencia);
    }
    if (currentFilters.usuario) {
        filtered = filtered.filter(i => i.usuario.toLowerCase().includes(currentFilters.usuario));
    }
    if (currentFilters.search) {
        filtered = filtered.filter(i => 
            i.id.toString().includes(currentFilters.search) ||
            i.titulo.toLowerCase().includes(currentFilters.search) ||
            i.usuario.toLowerCase().includes(currentFilters.search)
        );
    }
    
    // Filtrar por estado de conversación
    if (currentFilters.estado) {
        filtered = filtered.filter(i => getEstadoConversacion(i.id) === currentFilters.estado);
    }
    
    const totalPages = Math.ceil(filtered.length / rowsPerPage);
    const start = (currentPage - 1) * rowsPerPage;
    const paginated = filtered.slice(start, start + rowsPerPage);
    
    document.getElementById('totalConversaciones').textContent = filtered.length;
    
    const container = document.getElementById('conversacionesList');
    if (paginated.length === 0) {
        container.innerHTML = '<div class="text-center text-muted py-5">No hay conversaciones activas</div>';
        document.getElementById('conversacionesPagination').innerHTML = '';
        return;
    }
    
    container.innerHTML = paginated.map(inc => {
        const ultimoMsg = getUltimoMensaje(inc.id);
        const estadoConv = getEstadoConversacion(inc.id);
        const estadoClass = estadoConv === 'pendiente' ? 'pendiente' : 
                           estadoConv === 'respondido' ? 'respondido' : 'cerrado';
        
        return `
            <div class="conversacion-item ${estadoClass}" onclick="abrirConversacion(${inc.id})">
                <div class="conversacion-header">
                    <span class="conversacion-id">Incidencia #${inc.id}</span>
                    <span class="conversacion-estado estado-${estadoClass}">
                        ${estadoConv === 'pendiente' ? 'Pendiente de respuesta' : 
                          estadoConv === 'respondido' ? 'Respondido' : 'Cerrado'}
                    </span>
                </div>
                <div class="conversacion-titulo">${inc.titulo}</div>
                <div class="conversacion-meta">
                    <span><i class="fas fa-user"></i> ${inc.usuario}</span>
                    <span><i class="fas fa-tag"></i> ${inc.tipo}</span>
                    <span><i class="fas fa-calendar"></i> ${formatDate(inc.fecha)}</span>
                </div>
                ${ultimoMsg ? `
                    <div class="conversacion-ultimo-msg">
                        <i class="fas fa-reply me-1"></i>
                        <strong>${ultimoMsg.remitenteNombre}:</strong> 
                        ${ultimoMsg.mensaje.substring(0, 80)}${ultimoMsg.mensaje.length > 80 ? '...' : ''}
                    </div>
                ` : ''}
            </div>
        `;
    }).join('');
    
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
    document.getElementById('conversacionesPagination').innerHTML = paginationHtml;
}

function changePage(page) {
    currentPage = page;
    renderConversacionesList();
}

// Variables para adjunto temporal
let tempAdjunto = null;
let tempAdjuntoNombre = null;

// Preparar adjunto
function prepararAdjunto(e) {
    const file = e.target.files[0];
    if (file) {
        tempAdjunto = file;
        tempAdjuntoNombre = file.name;
        showNotification(`Archivo "${file.name}" listo para adjuntar`, 'success');
    }
}

// Abrir conversación
function abrirConversacion(incidenciaId) {
    currentConversacionId = incidenciaId;
    const incidencia = incidencias.find(i => i.id === incidenciaId);
    const mensajesIncidencia = mensajes.filter(m => m.incidenciaId === incidenciaId)
        .sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
    
    // Actualizar sidebar
    const sidebar = document.getElementById('incidenciaSidebar');
    sidebar.innerHTML = `
        <h6><i class="fas fa-info-circle me-2"></i>Información de Incidencia</h6>
        <div class="info-row">
            <span class="info-label">ID</span>
            <span class="info-value">#${incidencia.id}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Título</span>
            <span class="info-value">${incidencia.titulo}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Tipo</span>
            <span class="info-value">${incidencia.tipo}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Urgencia</span>
            <span class="info-value">${incidencia.urgencia}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Fecha reporte</span>
            <span class="info-value">${formatDate(incidencia.fecha)}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Descripción</span>
            <span class="info-value">${incidencia.descripcion || 'Sin descripción adicional'}</span>
        </div>
    `;
    
    // Actualizar chat header
    document.getElementById('modalIncidenciaId').textContent = incidencia.id;
    document.getElementById('chatUserName').textContent = incidencia.usuario;
    document.getElementById('chatUserEmail').textContent = `${incidencia.usuario}@usat.edu.pe`;
    
    const estadoClass = incidencia.estado === 'Pendiente' ? 'Pendiente' : 
                        incidencia.estado === 'En Proceso' ? 'En-Proceso' : 'Resuelta';
    document.getElementById('chatIncidenciaEstado').textContent = incidencia.estado;
    document.getElementById('chatIncidenciaEstado').className = `badge-estado-incidencia ${estadoClass}`;
    
    // Renderizar mensajes
    const chatMessages = document.getElementById('chatMessages');
    if (mensajesIncidencia.length === 0) {
        chatMessages.innerHTML = '<div class="text-center text-muted py-5">No hay mensajes aún. Inicia la conversación.</div>';
    } else {
        chatMessages.innerHTML = mensajesIncidencia.map(msg => {
            const isAdmin = msg.remitente === 'admin';
            const bubbleClass = isAdmin ? 'message-outgoing' : 'message-incoming';
            const senderName = isAdmin ? 'Administrador' : msg.remitenteNombre;
            
            let attachmentHtml = '';
            if (msg.adjunto) {
                attachmentHtml = `
                    <div class="message-attachment" onclick="verAdjunto(${msg.id})">
                        <i class="fas ${msg.adjunto.tipo === 'image' ? 'fa-image' : 'fa-paperclip'}"></i>
                        ${msg.adjunto.nombre}
                    </div>
                `;
            }
            
            let solicitudHtml = '';
            if (msg.tipo === 'solicitud_info') {
                solicitudHtml = `
                    <div class="solicitud-info">
                        <i class="fas fa-question-circle"></i>
                        <strong>Solicitud de información:</strong> Se requiere información adicional
                    </div>
                `;
            }
            
            return `
                <div class="message-bubble ${bubbleClass}">
                    <div class="message-header">
                        <span class="message-sender">${senderName}</span>
                        <span class="message-time">${formatTime(msg.fecha)}</span>
                    </div>
                    ${solicitudHtml}
                    <div class="message-content">${msg.mensaje}</div>
                    ${attachmentHtml}
                </div>
            `;
        }).join('');
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
    
    // Limpiar input
    document.getElementById('nuevoMensaje').value = '';
    tempAdjunto = null;
    tempAdjuntoNombre = null;
    
    // Marcar mensajes como leídos
    mensajes.filter(m => m.incidenciaId === incidenciaId && m.remitente !== 'admin')
        .forEach(m => m.leido = true);
    localStorage.setItem('usat_mensajes', JSON.stringify(mensajes));
    
    const modal = new bootstrap.Modal(document.getElementById('conversacionModal'));
    modal.show();
}

// Enviar mensaje
function enviarMensaje() {
    const mensaje = document.getElementById('nuevoMensaje').value.trim();
    if (!mensaje && !tempAdjunto) {
        showNotification('Escribe un mensaje o adjunta un archivo', 'error');
        return;
    }
    
    const incidencia = incidencias.find(i => i.id === currentConversacionId);
    
    const nuevoMensaje = {
        id: mensajes.length + 1,
        incidenciaId: currentConversacionId,
        remitente: 'admin',
        remitenteNombre: 'Administrador',
        destinatario: incidencia.usuario,
        mensaje: mensaje || (tempAdjunto ? 'Archivo adjunto' : ''),
        tipo: 'mensaje',
        adjunto: tempAdjunto ? {
            nombre: tempAdjuntoNombre,
            tipo: tempAdjunto.type.startsWith('image/') ? 'image' : 'document',
            data: await leerArchivoComoBase64(tempAdjunto)
        } : null,
        estado: 'respondido',
        fecha: new Date().toISOString(),
        leido: false
    };
    
    mensajes.push(nuevoMensaje);
    localStorage.setItem('usat_mensajes', JSON.stringify(mensajes));
    
    // Actualizar incidencia a "En Proceso" si estaba pendiente
    if (incidencia.estado === 'Pendiente') {
        incidencia.estado = 'En Proceso';
        localStorage.setItem('usat_incidencias', JSON.stringify(incidencias));
    }
    
    // Limpiar y cerrar
    document.getElementById('nuevoMensaje').value = '';
    tempAdjunto = null;
    tempAdjuntoNombre = null;
    document.getElementById('archivoAdjunto').value = '';
    
    // Recargar conversación
    abrirConversacion(currentConversacionId);
    renderConversacionesList();
    renderStats();
    
    showNotification('Mensaje enviado correctamente', 'success');
}

// Leer archivo como base64
function leerArchivoComoBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// Solicitar información adicional
function solicitarInformacion() {
    const mensaje = document.getElementById('nuevoMensaje').value.trim();
    if (!mensaje) {
        showNotification('Escribe la información que necesitas', 'error');
        return;
    }
    
    const incidencia = incidencias.find(i => i.id === currentConversacionId);
    
    const solicitud = {
        id: mensajes.length + 1,
        incidenciaId: currentConversacionId,
        remitente: 'admin',
        remitenteNombre: 'Administrador',
        destinatario: incidencia.usuario,
        mensaje: mensaje,
        tipo: 'solicitud_info',
        adjunto: null,
        estado: 'pendiente',
        fecha: new Date().toISOString(),
        leido: false
    };
    
    mensajes.push(solicitud);
    localStorage.setItem('usat_mensajes', JSON.stringify(mensajes));
    
    document.getElementById('nuevoMensaje').value = '';
    abrirConversacion(currentConversacionId);
    renderConversacionesList();
    renderStats();
    
    showNotification('Solicitud de información enviada al usuario', 'success');
}

// Cerrar caso (marcar como resuelto)
function cerrarCaso() {
    if (confirm('¿Marcar esta incidencia como resuelta? Se enviará una notificación al usuario.')) {
        const incidencia = incidencias.find(i => i.id === currentConversacionId);
        incidencia.estado = 'Resuelta';
        incidencia.fechaResolucion = new Date().toISOString().split('T')[0];
        localStorage.setItem('usat_incidencias', JSON.stringify(incidencias));
        
        const mensajeCierre = {
            id: mensajes.length + 1,
            incidenciaId: currentConversacionId,
            remitente: 'admin',
            remitenteNombre: 'Administrador',
            destinatario: incidencia.usuario,
            mensaje: 'La incidencia ha sido marcada como resuelta. Si persiste el problema, por favor abra un nuevo caso.',
            tipo: 'mensaje',
            adjunto: null,
            estado: 'cerrado',
            fecha: new Date().toISOString(),
            leido: false
        };
        
        mensajes.push(mensajeCierre);
        localStorage.setItem('usat_mensajes', JSON.stringify(mensajes));
        
        bootstrap.Modal.getInstance(document.getElementById('conversacionModal')).hide();
        renderConversacionesList();
        renderStats();
        
        showNotification('Incidencia marcada como resuelta', 'success');
    }
}

// Ver adjunto
let currentAdjuntoUrl = null;

function verAdjunto(mensajeId) {
    const mensaje = mensajes.find(m => m.id === mensajeId);
    if (mensaje && mensaje.adjunto) {
        const modalBody = document.getElementById('adjuntoContent');
        
        if (mensaje.adjunto.tipo === 'image') {
            modalBody.innerHTML = `<img src="${mensaje.adjunto.data}" class="img-fluid" alt="Adjunto">`;
        } else {
            modalBody.innerHTML = `
                <div class="file-preview">
                    <i class="fas fa-file-alt fa-4x mb-3"></i>
                    <p>${mensaje.adjunto.nombre}</p>
                    <p class="text-muted small">Haga clic en descargar para ver el archivo</p>
                </div>
            `;
        }
        
        currentAdjuntoUrl = mensaje.adjunto.data;
        document.getElementById('btnDescargarAdjunto').onclick = () => descargarAdjunto(currentAdjuntoUrl, mensaje.adjunto.nombre);
        
        const modal = new bootstrap.Modal(document.getElementById('verAdjuntoModal'));
        modal.show();
    }
}

function descargarAdjunto(url, nombre) {
    const link = document.createElement('a');
    link.href = url;
    link.download = nombre;
    link.click();
}

// Formatear hora
function formatTime(date) {
    const d = new Date(date);
    return d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
}