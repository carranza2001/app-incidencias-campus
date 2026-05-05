// Panel Resumen - Lógica específica

let incidencias = [];
let usuarios = [];
let evolucionChart = null;
let tiposFrecuentesChart = null;
let urgenciaDistribucionChart = null;
let estadoDistribucionChart = null;

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    loadData();
    initializeEvents();
    actualizarTodosLosIndicadores();
});

// Cargar datos
function loadData() {
    const savedIncidencias = localStorage.getItem('usat_incidencias');
    if (savedIncidencias) {
        incidencias = JSON.parse(savedIncidencias);
    } else {
        incidencias = [
            { id: 1, titulo: 'Problema con servidor de correo', tipo: 'Red', urgencia: 'Alta', estado: 'Resuelta', zona: 'Pabellón A', fecha: '2026-05-01', fechaResolucion: '2026-05-02', calificacion: 5 },
            { id: 2, titulo: 'Software de aula virtual no carga', tipo: 'Software', urgencia: 'Crítica', estado: 'Resuelta', zona: 'Laboratorio de Cómputo', fecha: '2026-05-02', fechaResolucion: '2026-05-04', calificacion: 4 },
            { id: 3, titulo: 'Impresora no funciona', tipo: 'Hardware', urgencia: 'Media', estado: 'Resuelta', zona: 'Pabellón B', fecha: '2026-04-28', fechaResolucion: '2026-05-01', calificacion: 3 },
            { id: 4, titulo: 'Problemas de conectividad WiFi', tipo: 'Red', urgencia: 'Alta', estado: 'En Proceso', zona: 'Biblioteca Central', fecha: '2026-05-03', fechaResolucion: null, calificacion: null },
            { id: 5, titulo: 'Error en sistema de notas', tipo: 'Software', urgencia: 'Crítica', estado: 'Pendiente', zona: 'Pabellón C', fecha: '2026-05-04', fechaResolucion: null, calificacion: null },
            { id: 6, titulo: 'Falla en aire acondicionado', tipo: 'Infraestructura', urgencia: 'Media', estado: 'Resuelta', zona: 'Auditorio Principal', fecha: '2026-04-25', fechaResolucion: '2026-04-28', calificacion: 5 },
            { id: 7, titulo: 'Problema de iluminación', tipo: 'Infraestructura', urgencia: 'Baja', estado: 'Resuelta', zona: 'Cafetería', fecha: '2026-04-20', fechaResolucion: '2026-04-22', calificacion: 4 }
        ];
        localStorage.setItem('usat_incidencias', JSON.stringify(incidencias));
    }
    
    const savedUsuarios = localStorage.getItem('usat_usuarios');
    if (savedUsuarios) {
        usuarios = JSON.parse(savedUsuarios);
    } else {
        usuarios = [
            { id: 1, estado: 'activo' },
            { id: 2, estado: 'activo' },
            { id: 3, estado: 'inactivo' },
            { id: 4, estado: 'activo' }
        ];
        localStorage.setItem('usat_usuarios', JSON.stringify(usuarios));
    }
}

// Inicializar eventos
function initializeEvents() {
    document.getElementById('periodoGrafico')?.addEventListener('change', () => actualizarGraficoEvolucion());
    document.getElementById('btnRefrescar')?.addEventListener('click', () => {
        actualizarTodosLosIndicadores();
        showNotification('Datos actualizados correctamente', 'success');
    });
}

// Actualizar todos los indicadores del panel
function actualizarTodosLosIndicadores() {
    actualizarKPIs();
    actualizarGraficoEvolucion();
    actualizarGraficoTiposFrecuentes();
    actualizarGraficoUrgencia();
    actualizarGraficoEstado();
    actualizarAlertas();
    actualizarUltimasIncidencias();
    actualizarRecomendaciones();
}

// Actualizar tarjetas KPI
function actualizarKPIs() {
    const total = incidencias.length;
    const casosCriticos = incidencias.filter(i => i.urgencia === 'Crítica' || i.urgencia === 'Alta').length;
    const cerrados = incidencias.filter(i => i.estado === 'Resuelta' || i.estado === 'Cerrada').length;
    const porcentajeCerrados = total > 0 ? Math.round((cerrados / total) * 100) : 0;
    
    // Calcular tiempo promedio de respuesta (días)
    const resueltas = incidencias.filter(i => i.fechaResolucion);
    let tiempoPromedio = 0;
    if (resueltas.length > 0) {
        const totalDias = resueltas.reduce((sum, i) => {
            const fechaInicio = new Date(i.fecha);
            const fechaFin = new Date(i.fechaResolucion);
            const diffTime = Math.abs(fechaFin - fechaInicio);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            return sum + diffDays;
        }, 0);
        tiempoPromedio = (totalDias / resueltas.length).toFixed(1);
    }
    
    // Zonas afectadas
    const zonasUnicas = [...new Set(incidencias.map(i => i.zona))];
    
    // Usuarios activos
    const usuariosActivos = usuarios.filter(u => u.estado === 'activo').length;
    
    // Satisfacción promedio
    const conCalificacion = incidencias.filter(i => i.calificacion && i.calificacion > 0);
    const satisfaccion = conCalificacion.length > 0 
        ? (conCalificacion.reduce((sum, i) => sum + i.calificacion, 0) / conCalificacion.length).toFixed(1)
        : 0;
    
    // Incidencias de esta semana
    const hoy = new Date();
    const inicioSemana = new Date(hoy);
    inicioSemana.setDate(hoy.getDate() - hoy.getDay());
    const incidenciasSemana = incidencias.filter(i => new Date(i.fecha) >= inicioSemana).length;
    
    document.getElementById('totalIncidenciasKPI').textContent = total;
    document.getElementById('casosCriticosKPI').textContent = casosCriticos;
    document.getElementById('tiempoRespuestaKPI').textContent = `${tiempoPromedio} días`;
    document.getElementById('porcentajeCerradosKPI').textContent = `${porcentajeCerrados}%`;
    document.getElementById('zonasAfectadas').textContent = zonasUnicas.length;
    document.getElementById('usuariosActivosKPI').textContent = usuariosActivos;
    document.getElementById('satisfaccionKPI').textContent = `${satisfaccion}/5`;
    document.getElementById('incidenciasSemana').textContent = incidenciasSemana;
}

// Actualizar gráfico de evolución
function actualizarGraficoEvolucion() {
    const periodo = document.getElementById('periodoGrafico').value;
    let fechas = [];
    let datos = [];
    
    const hoy = new Date();
    
    if (periodo === 'semana') {
        // Últimos 7 días
        for (let i = 6; i >= 0; i--) {
            const fecha = new Date(hoy);
            fecha.setDate(hoy.getDate() - i);
            const fechaStr = fecha.toISOString().split('T')[0];
            fechas.push(fecha.toLocaleDateString('es-ES', { weekday: 'short' }));
            const count = incidencias.filter(inc => inc.fecha === fechaStr).length;
            datos.push(count);
        }
    } else if (periodo === 'mes') {
        // Últimos 30 días (agrupados por semana)
        const semanas = ['Semana 1', 'Semana 2', 'Semana 3', 'Semana 4'];
        for (let i = 0; i < 4; i++) {
            const inicio = new Date(hoy);
            inicio.setDate(hoy.getDate() - (28 - i * 7));
            const fin = new Date(inicio);
            fin.setDate(inicio.getDate() + 6);
            
            const count = incidencias.filter(inc => {
                const fechaInc = new Date(inc.fecha);
                return fechaInc >= inicio && fechaInc <= fin;
            }).length;
            
            fechas.push(semanas[i]);
            datos.push(count);
        }
    } else {
        // Último trimestre (agrupado por mes)
        const meses = ['Hace 3 meses', 'Hace 2 meses', 'Último mes'];
        for (let i = 2; i >= 0; i--) {
            const inicio = new Date(hoy);
            inicio.setMonth(hoy.getMonth() - i);
            inicio.setDate(1);
            const fin = new Date(inicio);
            fin.setMonth(inicio.getMonth() + 1);
            fin.setDate(0);
            
            const count = incidencias.filter(inc => {
                const fechaInc = new Date(inc.fecha);
                return fechaInc >= inicio && fechaInc <= fin;
            }).length;
            
            fechas.push(meses[2 - i]);
            datos.push(count);
        }
    }
    
    const ctx = document.getElementById('evolucionChart').getContext('2d');
    
    if (evolucionChart) evolucionChart.destroy();
    
    evolucionChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: fechas,
            datasets: [{
                label: 'Incidencias',
                data: datos,
                borderColor: '#0a58ca',
                backgroundColor: 'rgba(10, 88, 202, 0.1)',
                fill: true,
                tension: 0.3,
                pointBackgroundColor: '#0a58ca',
                pointBorderColor: '#fff',
                pointRadius: 5,
                pointHoverRadius: 7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.raw} incidencias`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: { display: true, text: 'Cantidad de incidencias' },
                    ticks: { stepSize: 1 }
                }
            }
        }
    });
}

// Actualizar gráfico de tipos frecuentes
function actualizarGraficoTiposFrecuentes() {
    const tipos = {};
    incidencias.forEach(inc => {
        tipos[inc.tipo] = (tipos[inc.tipo] || 0) + 1;
    });
    
    const tiposOrdenados = Object.keys(tipos).sort((a, b) => tipos[b] - tipos[a]);
    const valores = tiposOrdenados.map(t => tipos[t]);
    const colores = ['#0a58ca', '#28a745', '#ffc107', '#dc3545', '#17a2b8', '#6f42c1', '#fd7e14'];
    
    const ctx = document.getElementById('tiposFrecuentesChart').getContext('2d');
    
    if (tiposFrecuentesChart) tiposFrecuentesChart.destroy();
    
    tiposFrecuentesChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: tiposOrdenados,
            datasets: [{
                label: 'Cantidad de incidencias',
                data: valores,
                backgroundColor: colores.slice(0, tiposOrdenados.length),
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { position: 'top' },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const total = incidencias.length;
                            const porcentaje = total > 0 ? ((context.raw / total) * 100).toFixed(1) : 0;
                            return `${context.raw} incidencias (${porcentaje}%)`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: { display: true, text: 'Cantidad' },
                    ticks: { stepSize: 1 }
                }
            }
        }
    });
}

// Actualizar gráfico de distribución por urgencia
function actualizarGraficoUrgencia() {
    const urgencias = { 'Crítica': 0, 'Alta': 0, 'Media': 0, 'Baja': 0 };
    incidencias.forEach(inc => {
        urgencias[inc.urgencia]++;
    });
    
    const ctx = document.getElementById('urgenciaDistribucionChart').getContext('2d');
    const colores = { 'Crítica': '#dc3545', 'Alta': '#fd7e14', 'Media': '#ffc107', 'Baja': '#28a745' };
    
    if (urgenciaDistribucionChart) urgenciaDistribucionChart.destroy();
    
    urgenciaDistribucionChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['Crítica', 'Alta', 'Media', 'Baja'],
            datasets: [{
                data: [urgencias['Crítica'], urgencias['Alta'], urgencias['Media'], urgencias['Baja']],
                backgroundColor: ['#dc3545', '#fd7e14', '#ffc107', '#28a745'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { position: 'bottom' },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const total = incidencias.length;
                            const porcentaje = total > 0 ? ((context.raw / total) * 100).toFixed(1) : 0;
                            return `${context.label}: ${context.raw} (${porcentaje}%)`;
                        }
                    }
                }
            }
        }
    });
}

// Actualizar gráfico de distribución por estado
function actualizarGraficoEstado() {
    const estados = { 'Pendiente': 0, 'En Proceso': 0, 'Resuelta': 0, 'Cerrada': 0 };
    incidencias.forEach(inc => {
        estados[inc.estado]++;
    });
    
    const ctx = document.getElementById('estadoDistribucionChart').getContext('2d');
    
    if (estadoDistribucionChart) estadoDistribucionChart.destroy();
    
    estadoDistribucionChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Pendiente', 'En Proceso', 'Resuelta', 'Cerrada'],
            datasets: [{
                data: [estados['Pendiente'], estados['En Proceso'], estados['Resuelta'], estados['Cerrada']],
                backgroundColor: ['#ffc107', '#17a2b8', '#28a745', '#6c757d'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { position: 'bottom' },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const total = incidencias.length;
                            const porcentaje = total > 0 ? ((context.raw / total) * 100).toFixed(1) : 0;
                            return `${context.label}: ${context.raw} (${porcentaje}%)`;
                        }
                    }
                }
            }
        }
    });
}

// Actualizar alertas
function actualizarAlertas() {
    const alertas = [];
    
    // Casos críticos sin resolver
    const casosCriticosNoResueltos = incidencias.filter(i => 
        (i.urgencia === 'Crítica' || i.urgencia === 'Alta') && 
        i.estado !== 'Resuelta' && i.estado !== 'Cerrada'
    );
    
    casosCriticosNoResueltos.forEach(inc => {
        alertas.push({
            tipo: 'critica',
            titulo: `⚠️ Caso crítico sin resolver - #${inc.id}`,
            descripcion: inc.titulo,
            fecha: inc.fecha
        });
    });
    
    // Incidencias antiguas sin resolver (más de 5 días)
    const hoy = new Date();
    const incidenciasAntiguas = incidencias.filter(inc => {
        if (inc.estado === 'Resuelta' || inc.estado === 'Cerrada') return false;
        const fechaInc = new Date(inc.fecha);
        const diffDays = Math.floor((hoy - fechaInc) / (1000 * 60 * 60 * 24));
        return diffDays > 5;
    });
    
    incidenciasAntiguas.forEach(inc => {
        alertas.push({
            tipo: 'alta',
            titulo: `⏰ Incidencia pendiente por más de 5 días - #${inc.id}`,
            descripcion: inc.titulo,
            fecha: inc.fecha
        });
    });
    
    // Alta concentración de incidencias por zona
    const zonasConteo = {};
    incidencias.forEach(inc => {
        zonasConteo[inc.zona] = (zonasConteo[inc.zona] || 0) + 1;
    });
    
    Object.keys(zonasConteo).forEach(zona => {
        if (zonasConteo[zona] >= 3) {
            alertas.push({
                tipo: 'media',
                titulo: `📊 Alta concentración de incidencias en ${zona}`,
                descripcion: `${zonasConteo[zona]} incidencias registradas en esta zona`,
                fecha: new Date().toISOString()
            });
        }
    });
    
    // Satisfacción baja
    const conCalificacion = incidencias.filter(i => i.calificacion && i.calificacion > 0);
    const calificacionesBajas = conCalificacion.filter(i => i.calificacion <= 2);
    if (calificacionesBajas.length > 0) {
        alertas.push({
            tipo: 'media',
            titulo: `⭐ Calificaciones bajas detectadas`,
            descripcion: `${calificacionesBajas.length} usuarios calificaron el servicio con 2 estrellas o menos`,
            fecha: new Date().toISOString()
        });
    }
    
    const alertasContainer = document.getElementById('alertasContainer');
    
    if (alertas.length === 0) {
        alertasContainer.innerHTML = '<div class="text-center text-muted py-4"><i class="fas fa-check-circle fa-2x mb-2 d-block"></i>No hay alertas pendientes. Todo está en orden.</div>';
    } else {
        alertasContainer.innerHTML = alertas.map(alerta => `
            <div class="alerta-item ${alerta.tipo}">
                <div class="alerta-icon ${alerta.tipo}">
                    <i class="fas ${alerta.tipo === 'critica' ? 'fa-exclamation-triangle' : alerta.tipo === 'alta' ? 'fa-clock' : 'fa-chart-line'}"></i>
                </div>
                <div class="alerta-content">
                    <div class="alerta-titulo">${alerta.titulo}</div>
                    <div class="alerta-descripcion">${alerta.descripcion}</div>
                    <div class="alerta-fecha">${formatDate(alerta.fecha)}</div>
                </div>
            </div>
        `).join('');
    }
}

// Actualizar últimas incidencias
function actualizarUltimasIncidencias() {
    const ultimas = [...incidencias]
        .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
        .slice(0, 10);
    
    const tbody = document.getElementById('ultimasIncidenciasTable');
    tbody.innerHTML = ultimas.map(inc => `
        <tr>
            <td>${inc.id}</td>
            <td><strong>${inc.titulo}</strong></td>
            <td>${inc.tipo}</td>
            <td><span class="badge-urgencia ${inc.urgencia}">${inc.urgencia}</span></td>
            <td><span class="badge-estado ${inc.estado.replace(' ', '-')}">${inc.estado}</span></td>
            <td>${inc.zona || '-'}</td>
            <td>${formatDate(inc.fecha)}</td>
        </tr>
    `).join('');
}

// Actualizar recomendaciones
function actualizarRecomendaciones() {
    const recomendaciones = [];
    
    // Calcular estadísticas para recomendaciones
    const total = incidencias.length;
    const pendientes = incidencias.filter(i => i.estado === 'Pendiente').length;
    const enProceso = incidencias.filter(i => i.estado === 'En Proceso').length;
    const porcentajePendientes = total > 0 ? Math.round((pendientes / total) * 100) : 0;
    
    // Tipos más frecuentes
    const tipos = {};
    incidencias.forEach(inc => {
        tipos[inc.tipo] = (tipos[inc.tipo] || 0) + 1;
    });
    const tipoMasFrecuente = Object.keys(tipos).sort((a, b) => tipos[b] - tipos[a])[0];
    
    // Zona con más incidencias
    const zonas = {};
    incidencias.forEach(inc => {
        if (inc.zona) zonas[inc.zona] = (zonas[inc.zona] || 0) + 1;
    });
    const zonaMasAfectada = Object.keys(zonas).sort((a, b) => zonas[b] - zonas[a])[0];
    
    // Calificación promedio
    const conCalificacion = incidencias.filter(i => i.calificacion && i.calificacion > 0);
    const promedioCalif = conCalificacion.length > 0 
        ? (conCalificacion.reduce((sum, i) => sum + i.calificacion, 0) / conCalificacion.length).toFixed(1)
        : 0;
    
    if (porcentajePendientes > 30) {
        recomendaciones.push({
            icono: 'fas fa-clock',
            titulo: 'Alto volumen de casos pendientes',
            descripcion: `El ${porcentajePendientes}% de las incidencias están pendientes de atención.`,
            accion: 'Revisar incidencias pendientes',
            link: 'gestionIncidencias.html'
        });
    }
    
    if (tipoMasFrecuente) {
        recomendaciones.push({
            icono: 'fas fa-chart-line',
            titulo: 'Tipo de incidencia más frecuente',
            descripcion: `${tipoMasFrecuente} es el tipo que más se reporta (${tipos[tipoMasFrecuente]} casos).`,
            accion: 'Analizar causas raíz',
            link: 'reportesAdministrativos.html'
        });
    }
    
    if (zonaMasAfectada) {
        recomendaciones.push({
            icono: 'fas fa-map-marker-alt',
            titulo: 'Zona con mayor incidencia',
            descripcion: `${zonaMasAfectada} concentra ${zonas[zonaMasAfectada]} incidencias.`,
            accion: 'Inspeccionar zona',
            link: 'reporteGeografico.html'
        });
    }
    
    if (promedioCalif < 3.5 && promedioCalif > 0) {
        recomendaciones.push({
            icono: 'fas fa-star-half-alt',
            titulo: 'Satisfacción del usuario por debajo del objetivo',
            descripcion: `Calificación promedio: ${promedioCalif}/5. El objetivo es 4.0.`,
            accion: 'Mejorar tiempos de respuesta',
            link: 'respuestaSeguimiento.html'
        });
    }
    
    if (enProceso > pendientes && pendientes > 0) {
        recomendaciones.push({
            icono: 'fas fa-tasks',
            titulo: 'Capacidad de atención adecuada',
            descripcion: `Hay ${enProceso} casos en proceso, buen flujo de trabajo.`,
            accion: 'Mantener ritmo',
            link: 'cambioEstados.html'
        });
    }
    
    const recomendacionesList = document.getElementById('recomendacionesList');
    
    if (recomendaciones.length === 0) {
        recomendacionesList.innerHTML = '<div class="text-center text-muted py-4"><i class="fas fa-check-circle fa-2x mb-2 d-block"></i>Todo está funcionando correctamente. ¡Sigue así!</div>';
    } else {
        recomendacionesList.innerHTML = recomendaciones.map(rec => `
            <div class="recomendacion-item">
                <div class="recomendacion-icon">
                    <i class="${rec.icono}"></i>
                </div>
                <div class="recomendacion-content">
                    <div class="recomendacion-titulo">${rec.titulo}</div>
                    <div class="recomendacion-descripcion">${rec.descripcion}</div>
                    <a href="${rec.link}" class="recomendacion-accion">${rec.accion} →</a>
                </div>
            </div>
        `).join('');
    }
}