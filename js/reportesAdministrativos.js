// Reportes Administrativos - Lógica específica

let incidencias = [];
let currentPage = 1;
const rowsPerPage = 10;

// Gráficos
let tipoChart = null;
let urgenciaChart = null;
let tiemposChart = null;
let calificacionesChart = null;

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    loadData();
    initializeEvents();
    generarReportes();
});

// Cargar datos
function loadData() {
    const savedIncidencias = localStorage.getItem('usat_incidencias');
    if (savedIncidencias) {
        incidencias = JSON.parse(savedIncidencias);
    } else {
        incidencias = [
            { id: 1, titulo: 'Problema con servidor de correo', tipo: 'Red', urgencia: 'Alta', estado: 'Resuelta', usuario: 'jperez', zona: 'Pabellón A', fecha: '2026-05-01', fechaResolucion: '2026-05-02', calificacion: 5, comentario: 'Excelente atención, muy rápido' },
            { id: 2, titulo: 'Software de aula virtual no carga', tipo: 'Software', urgencia: 'Crítica', estado: 'Resuelta', usuario: 'mgonzalez', zona: 'Laboratorio de Cómputo', fecha: '2026-05-02', fechaResolucion: '2026-05-04', calificacion: 4, comentario: 'Buen soporte técnico' },
            { id: 3, titulo: 'Impresora no funciona', tipo: 'Hardware', urgencia: 'Media', estado: 'Resuelta', usuario: 'lramos', zona: 'Pabellón B', fecha: '2026-04-28', fechaResolucion: '2026-05-01', calificacion: 3, comentario: 'Demoraron un poco pero solucionaron' },
            { id: 4, titulo: 'Problemas de conectividad WiFi', tipo: 'Red', urgencia: 'Alta', estado: 'En Proceso', usuario: 'cflores', zona: 'Biblioteca Central', fecha: '2026-05-03', fechaResolucion: null, calificacion: null, comentario: null },
            { id: 5, titulo: 'Error en sistema de notas', tipo: 'Software', urgencia: 'Crítica', estado: 'Pendiente', usuario: 'atorres', zona: 'Pabellón C', fecha: '2026-05-04', fechaResolucion: null, calificacion: null, comentario: null },
            { id: 6, titulo: 'Falla en aire acondicionado', tipo: 'Infraestructura', urgencia: 'Media', estado: 'Resuelta', usuario: 'mrojas', zona: 'Auditorio Principal', fecha: '2026-04-25', fechaResolucion: '2026-04-28', calificacion: 5, comentario: 'Muy profesionales, gracias' },
            { id: 7, titulo: 'Problema de iluminación', tipo: 'Infraestructura', urgencia: 'Baja', estado: 'Resuelta', usuario: 'lcastro', zona: 'Cafetería', fecha: '2026-04-20', fechaResolucion: '2026-04-22', calificacion: 4, comentario: 'Solucionado rápidamente' },
            { id: 8, titulo: 'Computadora no enciende', tipo: 'Hardware', urgencia: 'Alta', estado: 'Resuelta', usuario: 'pramirez', zona: 'Laboratorio de Cómputo', fecha: '2026-04-29', fechaResolucion: '2026-05-01', calificacion: 5, comentario: 'Excelente servicio técnico' },
            { id: 9, titulo: 'Problema de acceso a plataforma', tipo: 'Acceso', urgencia: 'Alta', estado: 'Resuelta', usuario: 'dcastro', zona: 'Pabellón A', fecha: '2026-04-27', fechaResolucion: '2026-04-28', calificacion: 4, comentario: 'Respuesta rápida' },
            { id: 10, titulo: 'Virus en computadora', tipo: 'Software', urgencia: 'Crítica', estado: 'Resuelta', usuario: 'mfernandez', zona: 'Biblioteca Central', fecha: '2026-04-26', fechaResolucion: '2026-04-27', calificacion: 5, comentario: 'Solucionaron todo perfectamente' }
        ];
        localStorage.setItem('usat_incidencias', JSON.stringify(incidencias));
    }
    
    // Establecer fechas por defecto (últimos 30 días)
    const today = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(today.getDate() - 30);
    
    document.getElementById('fechaDesde').value = thirtyDaysAgo.toISOString().split('T')[0];
    document.getElementById('fechaHasta').value = today.toISOString().split('T')[0];
}

// Inicializar eventos
function initializeEvents() {
    document.getElementById('btnGenerarReporte')?.addEventListener('click', generarReportes);
    document.getElementById('btnExportarPDF')?.addEventListener('click', exportarPDF);
    document.getElementById('btnExportarExcel')?.addEventListener('click', exportarExcel);
    document.getElementById('agruparPor')?.addEventListener('change', generarReportes);
    document.getElementById('tipoGrafico')?.addEventListener('change', generarReportes);
}

// Obtener incidencias filtradas por fecha
function getIncidenciasFiltradas() {
    const fechaDesde = document.getElementById('fechaDesde').value;
    const fechaHasta = document.getElementById('fechaHasta').value;
    
    let filtradas = [...incidencias];
    
    if (fechaDesde) {
        filtradas = filtradas.filter(i => i.fecha >= fechaDesde);
    }
    if (fechaHasta) {
        filtradas = filtradas.filter(i => i.fecha <= fechaHasta);
    }
    
    return filtradas;
}

// Generar todos los reportes
function generarReportes() {
    const incidenciasFiltradas = getIncidenciasFiltradas();
    const fechaDesde = document.getElementById('fechaDesde').value;
    const fechaHasta = document.getElementById('fechaHasta').value;
    
    document.getElementById('periodoReporte').textContent = `${fechaDesde || 'Inicio'} - ${fechaHasta || 'Actual'}`;
    document.getElementById('totalIncidenciasReporte').textContent = incidenciasFiltradas.length;
    
    generarReportePorTipo(incidenciasFiltradas);
    generarReportePorUrgencia(incidenciasFiltradas);
    generarReporteTiemposAtencion(incidenciasFiltradas);
    generarReporteCalificaciones(incidenciasFiltradas);
    generarTablaDetalle(incidenciasFiltradas);
    
    // Calcular tiempo promedio general
    const resueltas = incidenciasFiltradas.filter(i => i.fechaResolucion);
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
    document.getElementById('tiempoPromedioReporte').textContent = `${tiempoPromedio} días`;
    
    // Calcular calificación promedio
    const conCalificacion = incidenciasFiltradas.filter(i => i.calificacion && i.calificacion > 0);
    const calificacionPromedio = conCalificacion.length > 0 
        ? (conCalificacion.reduce((sum, i) => sum + i.calificacion, 0) / conCalificacion.length).toFixed(1)
        : 0;
    document.getElementById('calificacionPromedio').textContent = `${calificacionPromedio}/5`;
}

// Generar reporte por tipo de incidencia
function generarReportePorTipo(incidenciasFiltradas) {
    const tipos = {};
    incidenciasFiltradas.forEach(inc => {
        tipos[inc.tipo] = (tipos[inc.tipo] || 0) + 1;
    });
    
    const tiposOrdenados = Object.keys(tipos).sort();
    const valores = tiposOrdenados.map(t => tipos[t]);
    const total = valores.reduce((a, b) => a + b, 0);
    
    document.getElementById('totalPorTipo').textContent = total;
    
    // Tabla
    const tbody = document.getElementById('tipoTable');
    tbody.innerHTML = tiposOrdenados.map(tipo => {
        const porcentaje = total > 0 ? ((tipos[tipo] / total) * 100).toFixed(1) : 0;
        return `
            <tr>
                <td>${tipo}</td>
                <td><strong>${tipos[tipo]}</strong></td>
                <td>${porcentaje}%</td>
            </tr>
        `;
    }).join('');
    
    // Gráfico
    const tipoGrafico = document.getElementById('tipoGrafico').value;
    const ctx = document.getElementById('tipoChart').getContext('2d');
    
    if (tipoChart) tipoChart.destroy();
    
    let chartConfig = {
        type: tipoGrafico === 'pie' || tipoGrafico === 'doughnut' ? tipoGrafico : 'bar',
        data: {
            labels: tiposOrdenados,
            datasets: [{
                label: 'Incidencias por Tipo',
                data: valores,
                backgroundColor: ['#0a58ca', '#28a745', '#ffc107', '#dc3545', '#17a2b8', '#6f42c1', '#fd7e14', '#20c997'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { position: tipoGrafico === 'pie' || tipoGrafico === 'doughnut' ? 'right' : 'top' },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const value = context.raw;
                            const porcentaje = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
                            return `${context.label}: ${value} (${porcentaje}%)`;
                        }
                    }
                }
            }
        }
    };
    
    if (tipoGrafico === 'line') {
        chartConfig.type = 'line';
        chartConfig.data.datasets[0].fill = true;
        chartConfig.data.datasets[0].tension = 0.3;
    }
    
    tipoChart = new Chart(ctx, chartConfig);
}

// Generar reporte por urgencia
function generarReportePorUrgencia(incidenciasFiltradas) {
    const urgencias = { 'Crítica': 0, 'Alta': 0, 'Media': 0, 'Baja': 0 };
    incidenciasFiltradas.forEach(inc => {
        if (urgencias[inc.urgencia] !== undefined) {
            urgencias[inc.urgencia]++;
        }
    });
    
    const urgenciasOrdenadas = ['Crítica', 'Alta', 'Media', 'Baja'];
    const valores = urgenciasOrdenadas.map(u => urgencias[u]);
    const total = valores.reduce((a, b) => a + b, 0);
    const colores = { 'Crítica': '#dc3545', 'Alta': '#fd7e14', 'Media': '#ffc107', 'Baja': '#28a745' };
    
    document.getElementById('totalPorUrgencia').textContent = total;
    
    // Tabla
    const tbody = document.getElementById('urgenciaTable');
    tbody.innerHTML = urgenciasOrdenadas.map(urgencia => {
        const cantidad = urgencias[urgencia];
        const porcentaje = total > 0 ? ((cantidad / total) * 100).toFixed(1) : 0;
        return `
            <tr>
                <td>${urgencia}</td>
                <td><strong>${cantidad}</strong></td>
                <td>${porcentaje}%</td>
            </tr>
        `;
    }).join('');
    
    // Gráfico
    const ctx = document.getElementById('urgenciaChart').getContext('2d');
    
    if (urgenciaChart) urgenciaChart.destroy();
    
    urgenciaChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: urgenciasOrdenadas,
            datasets: [{
                data: valores,
                backgroundColor: urgenciasOrdenadas.map(u => colores[u]),
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { position: 'right' },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const value = context.raw;
                            const porcentaje = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
                            return `${context.label}: ${value} (${porcentaje}%)`;
                        }
                    }
                }
            }
        }
    });
}

// Generar reporte tiempos promedio de atención
function generarReporteTiemposAtencion(incidenciasFiltradas) {
    const tiemposPorTipo = {};
    const resueltas = incidenciasFiltradas.filter(i => i.fechaResolucion);
    
    resueltas.forEach(inc => {
        const fechaInicio = new Date(inc.fecha);
        const fechaFin = new Date(inc.fechaResolucion);
        const diffTime = Math.abs(fechaFin - fechaInicio);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (!tiemposPorTipo[inc.tipo]) {
            tiemposPorTipo[inc.tipo] = { total: 0, count: 0 };
        }
        tiemposPorTipo[inc.tipo].total += diffDays;
        tiemposPorTipo[inc.tipo].count++;
    });
    
    const tipos = Object.keys(tiemposPorTipo);
    const promedios = tipos.map(t => (tiemposPorTipo[t].total / tiemposPorTipo[t].count).toFixed(1));
    const promedioGeneral = promedios.length > 0 
        ? (promedios.reduce((sum, p) => sum + parseFloat(p), 0) / promedios.length).toFixed(1)
        : 0;
    
    document.getElementById('promedioGeneral').textContent = `${promedioGeneral} días`;
    
    // Tabla
    const tbody = document.getElementById('tiemposTable');
    tbody.innerHTML = tipos.map(tipo => {
        const promedio = (tiemposPorTipo[tipo].total / tiemposPorTipo[tipo].count).toFixed(1);
        return `
            <tr>
                <td>${tipo}</td>
                <td><strong>${promedio}</strong> días</td>
            </tr>
        `;
    }).join('');
    
    // Gráfico
    const ctx = document.getElementById('tiemposChart').getContext('2d');
    
    if (tiemposChart) tiemposChart.destroy();
    
    tiemposChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: tipos,
            datasets: [{
                label: 'Días promedio de atención',
                data: promedios,
                backgroundColor: '#0a58ca',
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.raw} días`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    title: { display: true, text: 'Días' },
                    beginAtZero: true
                }
            }
        }
    });
}

// Generar reporte de calificaciones y comentarios
function generarReporteCalificaciones(incidenciasFiltradas) {
    const conCalificacion = incidenciasFiltradas.filter(i => i.calificacion && i.calificacion > 0);
    const calificaciones = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    
    conCalificacion.forEach(inc => {
        calificaciones[inc.calificacion]++;
    });
    
    const total = conCalificacion.length;
    const promedio = total > 0 
        ? (conCalificacion.reduce((sum, i) => sum + i.calificacion, 0) / total).toFixed(1)
        : 0;
    
    document.getElementById('calificacionPromedioSeccion').textContent = promedio;
    document.getElementById('promedioEstrellas').textContent = promedio;
    document.getElementById('totalCalificaciones').textContent = total;
    
    // Estrellas visuales
    const estrellasVisual = document.getElementById('estrellasVisual');
    const estrellasLlenas = Math.floor(promedio);
    const tieneMediaEstrella = promedio % 1 >= 0.5;
    
    let estrellasHtml = '';
    for (let i = 1; i <= 5; i++) {
        if (i <= estrellasLlenas) {
            estrellasHtml += '<i class="fas fa-star text-warning"></i>';
        } else if (i === estrellasLlenas + 1 && tieneMediaEstrella) {
            estrellasHtml += '<i class="fas fa-star-half-alt text-warning"></i>';
        } else {
            estrellasHtml += '<i class="far fa-star text-warning"></i>';
        }
    }
    estrellasVisual.innerHTML = estrellasHtml;
    
    // Gráfico de calificaciones
    const ctx = document.getElementById('calificacionesChart').getContext('2d');
    
    if (calificacionesChart) calificacionesChart.destroy();
    
    calificacionesChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['1 estrella', '2 estrellas', '3 estrellas', '4 estrellas', '5 estrellas'],
            datasets: [{
                label: 'Cantidad de calificaciones',
                data: [calificaciones[1], calificaciones[2], calificaciones[3], calificaciones[4], calificaciones[5]],
                backgroundColor: '#ffc107',
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const value = context.raw;
                            const porcentaje = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
                            return `${value} calificaciones (${porcentaje}%)`;
                        }
                    }
                }
            }
        }
    });
    
    // Comentarios recientes
    const conComentarios = conCalificacion.filter(i => i.comentario && i.comentario.trim() !== '')
        .sort((a, b) => new Date(b.fechaResolucion) - new Date(a.fechaResolucion));
    
    const comentariosList = document.getElementById('comentariosList');
    if (conComentarios.length === 0) {
        comentariosList.innerHTML = '<div class="text-center text-muted py-4">No hay comentarios disponibles</div>';
    } else {
        comentariosList.innerHTML = conComentarios.slice(0, 10).map(inc => {
            let estrellasHtml = '';
            for (let i = 1; i <= 5; i++) {
                if (i <= inc.calificacion) {
                    estrellasHtml += '<i class="fas fa-star"></i>';
                } else {
                    estrellasHtml += '<i class="far fa-star"></i>';
                }
            }
            return `
                <div class="comentario-item">
                    <div class="comentario-header">
                        <span class="comentario-incidencia">Incidencia #${inc.id} - ${inc.titulo}</span>
                        <span class="comentario-estrellas">${estrellasHtml}</span>
                    </div>
                    <div class="comentario-texto">"${inc.comentario}"</div>
                    <div class="comentario-header">
                        <span><i class="fas fa-user me-1"></i>${inc.usuario}</span>
                        <span><i class="fas fa-calendar me-1"></i>${formatDate(inc.fechaResolucion)}</span>
                    </div>
                </div>
            `;
        }).join('');
    }
}

// Generar tabla detalle de incidencias
let currentDetalleData = [];

function generarTablaDetalle(incidenciasFiltradas) {
    currentDetalleData = incidenciasFiltradas.map(inc => {
        let tiempo = '-';
        if (inc.fechaResolucion) {
            const fechaInicio = new Date(inc.fecha);
            const fechaFin = new Date(inc.fechaResolucion);
            const diffTime = Math.abs(fechaFin - fechaInicio);
            tiempo = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        }
        
        let estrellasHtml = '';
        if (inc.calificacion) {
            for (let i = 1; i <= 5; i++) {
                if (i <= inc.calificacion) {
                    estrellasHtml += '<i class="fas fa-star text-warning"></i>';
                } else {
                    estrellasHtml += '<i class="far fa-star text-warning"></i>';
                }
            }
        } else {
            estrellasHtml = '-';
        }
        
        return {
            ...inc,
            tiempo: tiempo,
            estrellasHtml: estrellasHtml,
            comentario: inc.comentario || '-'
        };
    });
    
    document.getElementById('totalDetalle').textContent = currentDetalleData.length;
    renderDetalleTable();
}

function renderDetalleTable() {
    const start = (currentPage - 1) * rowsPerPage;
    const paginated = currentDetalleData.slice(start, start + rowsPerPage);
    
    const tbody = document.getElementById('detalleTableBody');
    tbody.innerHTML = paginated.map(inc => `
        </td>
            <td>${inc.id}</td>
            <td>${inc.titulo}</td>
            <td>${inc.tipo}</td>
            <td>${inc.urgencia}</td>
            <td><span class="badge-estado ${inc.estado.replace(' ', '-')}">${inc.estado}</span></td>
            <td>${formatDate(inc.fecha)}</td>
            <td>${inc.fechaResolucion ? formatDate(inc.fechaResolucion) : '-'}</td>
            <td>${inc.tiempo !== '-' ? inc.tiempo + ' días' : '-'}</td>
            <td>${inc.estrellasHtml}</td>
            <td>${inc.comentario}</td>
        </tr>
    `).join('');
    
    const totalPages = Math.ceil(currentDetalleData.length / rowsPerPage);
    document.getElementById('paginationInfo').innerHTML = `Mostrando ${start + 1} - ${Math.min(start + rowsPerPage, currentDetalleData.length)} de ${currentDetalleData.length} registros`;
    
    let paginationHtml = `<li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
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
    document.getElementById('pagination').innerHTML = paginationHtml;
}

function changePage(page) {
    currentPage = page;
    renderDetalleTable();
}

// Exportar a Excel
function exportarExcel() {
    const data = currentDetalleData.map(inc => ({
        ID: inc.id,
        Título: inc.titulo,
        Tipo: inc.tipo,
        Urgencia: inc.urgencia,
        Estado: inc.estado,
        'Fecha Reporte': inc.fecha,
        'Fecha Resolución': inc.fechaResolucion || '-',
        'Tiempo (días)': inc.tiempo !== '-' ? inc.tiempo : '-',
        Calificación: inc.calificacion || '-',
        Comentario: inc.comentario || '-'
    }));
    
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'ReporteIncidencias');
    XLSX.writeFile(wb, `reporte_incidencias_${new Date().toISOString().split('T')[0]}.xlsx`);
    showNotification('Reporte exportado a Excel', 'success');
}

// Exportar a PDF
async function exportarPDF() {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF('p', 'mm', 'a4');
    
    // Título
    pdf.setFontSize(18);
    pdf.text('Reporte Administrativo de Incidencias', 14, 20);
    pdf.setFontSize(10);
    pdf.text(`Generado: ${new Date().toLocaleString()}`, 14, 30);
    
    const fechaDesde = document.getElementById('fechaDesde').value || 'Inicio';
    const fechaHasta = document.getElementById('fechaHasta').value || 'Actual';
    pdf.text(`Período: ${fechaDesde} - ${fechaHasta}`, 14, 38);
    
    // Estadísticas generales
    pdf.setFontSize(12);
    pdf.text('Resumen General', 14, 50);
    pdf.setFontSize(10);
    pdf.text(`Total Incidencias: ${currentDetalleData.length}`, 14, 58);
    
    const resueltas = currentDetalleData.filter(i => i.estado === 'Resuelta').length;
    pdf.text(`Incidencias Resueltas: ${resueltas}`, 14, 66);
    
    const conCalificacion = currentDetalleData.filter(i => i.calificacion).length;
    pdf.text(`Calificaciones recibidas: ${conCalificacion}`, 14, 74);
    
    showNotification('Exportando PDF...', 'info');
    
    // Capturar gráficos
    const charts = ['tipoChart', 'urgenciaChart', 'tiemposChart', 'calificacionesChart'];
    let yOffset = 90;
    
    for (const chartId of charts) {
        const canvas = document.getElementById(chartId);
        if (canvas) {
            try {
                const imgData = canvas.toDataURL('image/png');
                pdf.addImage(imgData, 'PNG', 14, yOffset, 180, 80);
                yOffset += 90;
                
                if (yOffset > 250) {
                    pdf.addPage();
                    yOffset = 20;
                }
            } catch(e) {
                console.error(`Error capturando ${chartId}:`, e);
            }
        }
    }
    
    pdf.save(`reporte_incidencias_${new Date().toISOString().split('T')[0]}.pdf`);
    showNotification('PDF generado correctamente', 'success');
}