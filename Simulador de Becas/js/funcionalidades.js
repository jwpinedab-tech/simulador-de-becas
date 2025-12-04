// ============================================
// SIMULADOR DE BECAS - LÓGICA PRINCIPAL
// ============================================

// Precio base del bootcamp (en pesos chilenos)
const PRECIO_BASE = 2550000;

// Constantes para las reglas de becas
const EDAD_TALENTO_JOVEN = 25;
const PUNTAJE_TALENTO_JOVEN = 80;
const DESCUENTO_TALENTO_JOVEN = 50; // 50%

const PUNTAJE_RECONVERSION = 60;
const DESCUENTO_RECONVERSION = 40; // 40%

const PUNTAJE_ALTO_PUNTAJE = 90;
const DESCUENTO_ALTO_PUNTAJE = 30; // 30%

// ============================================
// CONEXIÓN CON EL FORMULARIO
// ============================================

// Seleccionar elementos del DOM
const formulario = document.getElementById('formularioBecas');
const mensajeInicial = document.getElementById('mensajeInicial');
const contenedorResultados = document.getElementById('resultados');
const mensajeError = document.getElementById('mensajeError');

// Escuchar el evento de envío del formulario
formulario.addEventListener('submit', function(event) {
    // Prevenir que el formulario recargue la página
    event.preventDefault();
    event.stopPropagation();

    // Validar el formulario
    if (!formulario.checkValidity()) {
        formulario.classList.add('was-validated');
        return;
    }

    // Limpiar mensajes de error anteriores
    ocultarError();

    // Capturar datos del formulario
    const datos = capturarDatos();

    // Validar datos capturados
    if (!validarDatos(datos)) {
        return;
    }

    // Calcular becas
    const resultado = calcularBecas(datos);

    // Mostrar resultados
    mostrarResultados(resultado);
});

// ============================================
// CAPTURA DE DATOS
// ============================================

function capturarDatos() {
    const edad = parseInt(document.getElementById('edad').value);
    const puntaje = parseInt(document.getElementById('puntaje').value);
    const situacionLaboral = document.querySelector('input[name="situacionLaboral"]:checked').value;

    return {
        edad: edad,
        puntaje: puntaje,
        situacionLaboral: situacionLaboral
    };
}

// ============================================
// VALIDACIÓN DE DATOS
// ============================================

function validarDatos(datos) {
    // Validar edad
    if (isNaN(datos.edad) || datos.edad < 16 || datos.edad > 100) {
        mostrarError('Por favor ingresa una edad válida entre 16 y 100 años.');
        return false;
    }

    // Validar puntaje
    if (isNaN(datos.puntaje) || datos.puntaje < 0 || datos.puntaje > 100) {
        mostrarError('Por favor ingresa un puntaje válido entre 0 y 100.');
        return false;
    }

    // Validar situación laboral
    if (!datos.situacionLaboral) {
        mostrarError('Por favor selecciona tu situación laboral.');
        return false;
    }

    return true;
}

function mostrarError(mensaje) {
    mensajeError.textContent = mensaje;
    mensajeError.classList.remove('d-none');
    contenedorResultados.classList.add('d-none');
    mensajeInicial.classList.add('d-none');
}

function ocultarError() {
    mensajeError.classList.add('d-none');
}

// ============================================
// CÁLCULO DE BECAS
// ============================================

function calcularBecas(datos) {
    const becasAplicables = [];
    let mayorDescuento = 0;
    let becaSeleccionada = null;

    // 1. Beca "Talento Joven"
    // Si la edad es menor a 25 y el puntaje es mayor a 80 → 50% de descuento
    if (datos.edad < EDAD_TALENTO_JOVEN && datos.puntaje > PUNTAJE_TALENTO_JOVEN) {
        becasAplicables.push({
            nombre: 'Talento Joven',
            descuento: DESCUENTO_TALENTO_JOVEN,
            razon: `Tienes menos de ${EDAD_TALENTO_JOVEN} años y un puntaje superior a ${PUNTAJE_TALENTO_JOVEN} puntos.`
        });
    }

    // 2. Beca "Reconversión Laboral"
    // Si está cesante y el puntaje es mayor a 60 → 40% de descuento
    if (datos.situacionLaboral === 'cesante' && datos.puntaje > PUNTAJE_RECONVERSION) {
        becasAplicables.push({
            nombre: 'Reconversión Laboral',
            descuento: DESCUENTO_RECONVERSION,
            razon: `Estás cesante y tu puntaje supera los ${PUNTAJE_RECONVERSION} puntos.`
        });
    }

    // 3. Beca "Alto Puntaje"
    // Si el puntaje es mayor a 90 → 30% de descuento
    if (datos.puntaje > PUNTAJE_ALTO_PUNTAJE) {
        becasAplicables.push({
            nombre: 'Alto Puntaje',
            descuento: DESCUENTO_ALTO_PUNTAJE,
            razon: `Tu puntaje supera los ${PUNTAJE_ALTO_PUNTAJE} puntos.`
        });
    }

    // Seleccionar la beca con mayor descuento (no se acumulan)
    if (becasAplicables.length > 0) {
        becaSeleccionada = becasAplicables.reduce((mayor, beca) => {
            return beca.descuento > mayor.descuento ? beca : mayor;
        });
        mayorDescuento = becaSeleccionada.descuento;
    }

    // Calcular precio final
    const descuentoAplicado = mayorDescuento;
    const montoDescuento = (PRECIO_BASE * descuentoAplicado) / 100;
    const precioFinal = PRECIO_BASE - montoDescuento;

    return {
        becasAplicables: becasAplicables,
        becaSeleccionada: becaSeleccionada,
        descuentoAplicado: descuentoAplicado,
        montoDescuento: montoDescuento,
        precioFinal: precioFinal,
        precioBase: PRECIO_BASE
    };
}

// ============================================
// MOSTRAR RESULTADOS EN LA PÁGINA
// ============================================

function mostrarResultados(resultado) {
    // Ocultar mensaje inicial
    mensajeInicial.classList.add('d-none');
    
    // Ocultar mensajes de error
    ocultarError();

    // Determinar clase CSS según el tipo de beca
    let claseResultado = 'resultado-sin-beca';
    let claseDescuento = '';
    
    if (resultado.becaSeleccionada) {
        if (resultado.descuentoAplicado >= 50) {
            claseResultado = 'resultado-beca-alta';
            claseDescuento = 'descuento-alto';
        } else if (resultado.descuentoAplicado >= 30) {
            claseResultado = 'resultado-beca-media';
            claseDescuento = 'descuento-medio';
        } else {
            claseResultado = 'resultado-beca-baja';
            claseDescuento = 'descuento-bajo';
        }
    }

    // Construir el HTML de los resultados usando template literals
    let html = `
        <div class="resultado-container ${claseResultado} fade-in">
            ${generarMensajePersonalizado(resultado)}
            
            <div class="mt-4">
                <h5 class="fw-bold mb-3">💰 Información de Precios</h5>
                <div class="d-flex align-items-center flex-wrap mb-3">
                    <span class="precio-original">$${formatearPrecio(resultado.precioBase)}</span>
                    <span class="precio-destacado">$${formatearPrecio(resultado.precioFinal)}</span>
                    ${resultado.descuentoAplicado > 0 ? 
                        `<span class="descuento-badge ${claseDescuento}">
                            -${resultado.descuentoAplicado}% de descuento
                        </span>` : ''
                    }
                </div>
                ${resultado.descuentoAplicado > 0 ? 
                    `<p class="text-muted mb-0">
                        <small>Ahorras: $${formatearPrecio(resultado.montoDescuento)}</small>
                    </p>` : ''
                }
            </div>

            ${resultado.becasAplicables.length > 0 ? 
                `<div class="mt-4">
                    <h5 class="fw-bold mb-3">🎯 Becas a las que calificaste:</h5>
                    <div>
                        ${resultado.becasAplicables.map(beca => {
                            const esSeleccionada = resultado.becaSeleccionada && 
                                                  beca.nombre === resultado.becaSeleccionada.nombre;
                            const claseBadge = esSeleccionada ? 
                                (beca.descuento >= 50 ? 'badge-beca-alta' : 
                                 beca.descuento >= 30 ? 'badge-beca-media' : 'badge-beca-baja') : 
                                'badge bg-secondary';
                            return `
                                <span class="badge-beca ${claseBadge}">
                                    ${beca.nombre} (${beca.descuento}%)
                                    ${esSeleccionada ? '✓ Aplicada' : ''}
                                </span>
                            `;
                        }).join('')}
                    </div>
                    ${resultado.becasAplicables.length > 1 ? 
                        `<p class="text-muted mt-2 mb-0">
                            <small>💡 Nota: Se aplica la beca con mayor descuento (no se acumulan).</small>
                        </p>` : ''
                    }
                </div>` : ''
            }
        </div>
    `;

    // Insertar el HTML en el contenedor
    contenedorResultados.innerHTML = html;
    contenedorResultados.classList.remove('d-none');
    
    // Scroll suave hacia los resultados
    contenedorResultados.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ============================================
// MENSAJES PERSONALIZADOS
// ============================================

function generarMensajePersonalizado(resultado) {
    if (resultado.becaSeleccionada) {
        const mensajes = {
            'Talento Joven': [
                `🎉 ¡Felicitaciones! Accedes a la Beca Talento Joven con un ${resultado.descuentoAplicado}% de descuento.`,
                `Tu juventud y excelente rendimiento en la prueba te han abierto las puertas a esta oportunidad única.`,
                `¡Estás a un paso de comenzar tu carrera en tecnología!`
            ],
            'Reconversión Laboral': [
                `🌟 ¡Excelente noticia! Calificas para la Beca Reconversión Laboral con un ${resultado.descuentoAplicado}% de descuento.`,
                `Entendemos que estás en un momento de transición profesional y queremos apoyarte en este nuevo camino.`,
                `¡Este es el momento perfecto para reinventarte en el mundo tech!`
            ],
            'Alto Puntaje': [
                `🏆 ¡Increíble! Tu excelente puntaje te ha hecho merecedor de la Beca Alto Puntaje con un ${resultado.descuentoAplicado}% de descuento.`,
                `Tu dedicación y preparación se reflejan en tus resultados.`,
                `¡Estás listo para destacar en el bootcamp!`
            ]
        };

        const mensajeBeca = mensajes[resultado.becaSeleccionada.nombre] || [
            `✅ ¡Felicidades! Has calificado para una beca del ${resultado.descuentoAplicado}%.`
        ];

        return `
            <div class="mensaje-beca">
                <h4 class="fw-bold mb-3">${mensajeBeca[0]}</h4>
                <p>${resultado.becaSeleccionada.razon}</p>
                ${mensajeBeca[1] ? `<p>${mensajeBeca[1]}</p>` : ''}
            </div>
            ${mensajeBeca[2] ? `<p class="mensaje-motivador">${mensajeBeca[2]}</p>` : ''}
        `;
    } else {
        // Mensaje cuando no califica a ninguna beca
        let mensajeMotivador = '';
        
        if (resultado.becasAplicables.length === 0) {
            // No calificó a ninguna beca
            if (parseInt(document.getElementById('puntaje').value) < 60) {
                mensajeMotivador = '💪 Te recomendamos seguir preparándote. Con un poco más de estudio, podrías alcanzar una beca. ¡No te rindas!';
            } else if (parseInt(document.getElementById('puntaje').value) < 80) {
                mensajeMotivador = '📚 Estás muy cerca. Sigue practicando y podrías calificar para una beca en tu próximo intento.';
            } else {
                mensajeMotivador = '🎯 Tu puntaje es bueno, pero no cumples con los requisitos específicos de las becas disponibles. ¡Sigue intentando!';
            }
        }

        return `
            <div class="mensaje-beca">
                <h4 class="fw-bold mb-3">📋 Resultado de tu evaluación</h4>
                <p>No calificas a una beca en este momento, pero tu puntaje está muy cerca.</p>
                <p class="mensaje-motivador">${mensajeMotivador}</p>
            </div>
        `;
    }
}

// ============================================
// FUNCIONES AUXILIARES
// ============================================

function formatearPrecio(precio) {
    return precio.toLocaleString('es-CL');
}

// ============================================
// INICIALIZACIÓN
// ============================================

// Asegurar que el formulario esté listo cuando se carga la página
document.addEventListener('DOMContentLoaded', function() {
    console.log('Simulador de Becas cargado correctamente');
});

