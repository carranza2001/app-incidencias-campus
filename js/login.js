// Esperar a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', function() {
    
    // Obtener elementos del DOM
    const loginForm = document.getElementById('loginForm');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const forgotLink = document.getElementById('forgotPassword');
    const sendRecoverBtn = document.getElementById('sendRecover');
    
    // Credenciales de ejemplo (actualizadas con admin)
    const validCredentials = {
        'U12345678': '123456',
        'U87654321': 'usat2024',
        'admin': 'admin123'  // ← Credenciales que pusiste
    };
    
    // Función para mostrar mensajes de error
    function showError(inputElement, message) {
        // Eliminar mensaje de error existente
        const existingError = inputElement.parentElement.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }
        
        // Crear nuevo mensaje de error
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message text-danger small mt-1';
        errorDiv.innerHTML = `<i class="fas fa-exclamation-circle me-1"></i>${message}`;
        
        // Agregar estilo de error al input
        inputElement.classList.add('is-invalid');
        
        // Insertar mensaje después del input
        inputElement.parentElement.appendChild(errorDiv);
        
        // Eliminar mensaje después de 3 segundos
        setTimeout(() => {
            errorDiv.remove();
            inputElement.classList.remove('is-invalid');
        }, 3000);
    }
    
    // Función para limpiar errores
    function clearError(inputElement) {
        inputElement.classList.remove('is-invalid');
        const existingError = inputElement.parentElement.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }
    }
    
    // Función para mostrar notificación
    function showNotification(message, type = 'success') {
        // Crear elemento de notificación flotante
        const notification = document.createElement('div');
        notification.className = `alert alert-${type === 'success' ? 'success' : 'danger'} position-fixed top-0 start-50 translate-middle-x mt-3 shadow`;
        notification.style.zIndex = '9999';
        notification.style.minWidth = '300px';
        notification.style.animation = 'slideDown 0.3s ease-out';
        notification.innerHTML = `
            <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-triangle'} me-2"></i>
            ${message}
        `;
        
        document.body.appendChild(notification);
        
        // Eliminar notificación después de 2 segundos
        setTimeout(() => {
            notification.style.animation = 'slideUp 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }, 2000);
    }
    
    // Agregar estilos de animación
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideDown {
            from {
                opacity: 0;
                transform: translate(-50%, -20px);
            }
            to {
                opacity: 1;
                transform: translate(-50%, 0);
            }
        }
        @keyframes slideUp {
            from {
                opacity: 1;
                transform: translate(-50%, 0);
            }
            to {
                opacity: 0;
                transform: translate(-50%, -20px);
            }
        }
    `;
    document.head.appendChild(style);
    
    // Manejar envío del formulario de login
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const username = usernameInput.value.trim();
        const password = passwordInput.value;
        
        // Validar campos vacíos
        if (!username) {
            showError(usernameInput, 'Por favor ingresa tu código universitario');
            usernameInput.focus();
            return;
        }
        
        if (!password) {
            showError(passwordInput, 'Por favor ingresa tu contraseña');
            passwordInput.focus();
            return;
        }
        
        // Validar formato del código universitario (solo si no es admin)
        const universityCodeRegex = /^U\d{8}$/;
        if (username !== 'admin' && !universityCodeRegex.test(username)) {
            showError(usernameInput, 'El código debe tener formato U12345678');
            return;
        }
        
        // Verificar credenciales
        if (validCredentials[username] && validCredentials[username] === password) {
            // Login exitoso - Mostrar mensaje
            showNotification(`¡Bienvenido ${username}! Redirigiendo al dashboard...`, 'success');
            
            // Guardar en sessionStorage que el usuario está logueado
            sessionStorage.setItem('isLoggedIn', 'true');
            sessionStorage.setItem('username', username);
            
            // REDIRECCIÓN REAL al dashboard
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);
        } else {
            // Login fallido
            showNotification('Código o contraseña incorrectos. Por favor verifica tus datos.', 'danger');
            passwordInput.value = ''; // Limpiar contraseña
            passwordInput.focus();
        }
    });
    
    // Limpiar errores al escribir
    usernameInput.addEventListener('input', function() {
        clearError(usernameInput);
    });
    
    passwordInput.addEventListener('input', function() {
        clearError(passwordInput);
    });
    
    // Manejar recuperación de contraseña
    let recoverModal;
    
    forgotLink.addEventListener('click', function(e) {
        e.preventDefault();
        // Inicializar modal
        recoverModal = new bootstrap.Modal(document.getElementById('recoverModal'));
        recoverModal.show();
    });
    
    sendRecoverBtn.addEventListener('click', function() {
        const recoverCode = document.getElementById('recoverCode').value.trim();
        
        if (!recoverCode) {
            showError(document.getElementById('recoverCode'), 'Por favor ingresa tu código universitario');
            return;
        }
        
        const universityCodeRegex = /^U\d{8}$/;
        if (recoverCode !== 'admin' && !universityCodeRegex.test(recoverCode)) {
            showError(document.getElementById('recoverCode'), 'El código debe tener formato U12345678');
            return;
        }
        
        // Simular envío de correo
        showNotification(`Se ha enviado un enlace de recuperación a tu correo institucional asociado a ${recoverCode}`, 'success');
        
        // Cerrar modal y limpiar campo
        recoverModal.hide();
        document.getElementById('recoverCode').value = '';
        
        // Limpiar error si existe
        clearError(document.getElementById('recoverCode'));
    });
    
    // Permitir enviar con Enter en el modal
    document.getElementById('recoverCode').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            sendRecoverBtn.click();
        }
    });
});