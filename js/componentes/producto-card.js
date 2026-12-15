import { obtenerFuentesImagenProducto } from "../catalogo/presentacion-productos.js";

// Formateador de valores monetarios en pesos colombianos
const formatoMoneda = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
});


// Límite técnico provisional para seleccionar cantidades
// cuando el backend no informa el inventario exacto.
// Este valor no representa las existencias reales del negocio.
const LIMITE_CANTIDAD = 100;


// Convierte un valor numérico a pesos colombianos
function formatearPrecio(valor) {

    return formatoMoneda.format(valor);

}


// Escapa caracteres especiales para evitar la inserción
// de contenido HTML no autorizado
function escaparHTML(valor) {

    return String(valor ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");

}


// Comprueba que la promoción recibida sea válida
function obtenerPromocionValida(promocion, precioUnitario) {

    if (!promocion) {
        return null;
    }

    const cantidadRequerida = Number(
        promocion.cantidadRequerida
    );

    const precioPromocional = Number(
        promocion.precioPromocional
    );

    // Verifica la cantidad y el precio de la promoción
    if (
        !Number.isSafeInteger(cantidadRequerida) ||
        cantidadRequerida < 2 ||
        !Number.isSafeInteger(precioPromocional) ||
        precioPromocional <= 0 ||
        precioPromocional >= cantidadRequerida * precioUnitario
    ) {
        return null;
    }

    return {
        cantidadRequerida,
        precioPromocional
    };

}


// Calcula el precio estimado según la cantidad seleccionada
// El backend realizará el cálculo comercial definitivo
export function calcularPrecioEstimado(
    precioUnitario,
    cantidad,
    promocion = null
) {

    // Valida los datos necesarios para el cálculo
    if (
        !Number.isSafeInteger(precioUnitario) ||
        precioUnitario < 0 ||
        !Number.isSafeInteger(cantidad) ||
        cantidad < 1
    ) {

        throw new Error(
            "Datos de precio o cantidad incorrectos."
        );

    }

    // Calcula el precio sin descuentos
    const subtotalOriginal = precioUnitario * cantidad;

    // Verifica que el resultado sea un número seguro
    if (!Number.isSafeInteger(subtotalOriginal)) {

        throw new Error(
            "El subtotal supera el límite permitido."
        );

    }

    // Comprueba la validez de la promoción
    const promocionValida = obtenerPromocionValida(
        promocion,
        precioUnitario
    );

    // Si no existe promoción, calcula todas las unidades
    // utilizando el precio individual
    if (!promocionValida) {

        return {
            subtotalOriginal,
            total: subtotalOriginal,
            ahorro: 0,
            gruposPromocionales: 0,
            unidadesSobrantes: cantidad
        };

    }

    const {
        cantidadRequerida,
        precioPromocional
    } = promocionValida;

    // Determina cuántos grupos completos de promoción existen
    const gruposPromocionales = Math.floor(
        cantidad / cantidadRequerida
    );

    // Determina las unidades que no completan una promoción
    const unidadesSobrantes =
        cantidad % cantidadRequerida;

    // Calcula el precio de los grupos promocionales
    const totalPromociones =
        gruposPromocionales * precioPromocional;

    // Calcula el precio individual de las unidades sobrantes
    const totalSobrantes =
        unidadesSobrantes * precioUnitario;

    // Obtiene el precio estimado final
    const total =
        totalPromociones + totalSobrantes;

    // Calcula el ahorro generado por la promoción
    const ahorro =
        subtotalOriginal - total;

    return {
        subtotalOriginal,
        total,
        ahorro,
        gruposPromocionales,
        unidadesSobrantes
    };

}


// Genera las cantidades disponibles en los botones rápidos
function obtenerCantidadesRapidas(
    promocion,
    cantidadMaxima
) {

    // Utiliza la cantidad requerida por la promoción
    // o una unidad cuando no existe promoción
    const cantidadBase = promocion
        ? promocion.cantidadRequerida
        : 1;

    // Genera tres opciones rápidas
    const cantidades = [
        cantidadBase,
        cantidadBase * 2,
        cantidadBase * 3
    ];

    // Evita mostrar cantidades superiores al límite permitido
    return cantidades.filter(
        cantidad => cantidad <= cantidadMaxima
    );

}


// Crea una tarjeta reutilizable para un producto
export function crearProductoCard(
    producto,
    opciones = {}
) {

    // Función que recibirá la solicitud de agregar al carrito
    const {
        onAgregar = null,
        nivelTitulo = 3
    } = opciones;

    const nivel = [3, 4, 5].includes(nivelTitulo) ? nivelTitulo : 3;
    const etiquetaNombre = `h${nivel}`;
    const etiquetaCantidad = `h${nivel + 1}`;

    // Obtiene el identificador del producto
    const idProducto = producto.idProducto;

    // Obtiene el nombre del producto
    const nombre = String(
        producto.nombre ?? "Producto"
    );

    // Obtiene la descripción del producto
    const descripcion = String(
        producto.descripcion ?? ""
    );

    // Obtiene el precio individual del producto
    const precioUnitario = Number(
        producto.precio
    );

    // Identifica si el backend informa el inventario exacto
    const inventarioConocido =
        producto.inventarioDisponible !== null &&
        producto.inventarioDisponible !== undefined;

    // Obtiene el inventario real únicamente cuando es conocido
    const inventarioDisponible = inventarioConocido
        ? Number(producto.inventarioDisponible)
        : null;

    // Verifica que los datos comerciales sean válidos
    if (
        idProducto === null ||
        idProducto === undefined ||
        producto.precio === null ||
        producto.precio === undefined ||
        !Number.isSafeInteger(precioUnitario) ||
        precioUnitario < 0 ||
        (
            inventarioConocido &&
            (
                !Number.isSafeInteger(inventarioDisponible) ||
                inventarioDisponible < 0
            )
        )
    ) {

        throw new Error(
            "El producto contiene datos comerciales incorrectos."
        );

    }

    // Comprueba que exista información de disponibilidad
    // cuando no se conoce el inventario exacto
    if (
        !inventarioConocido &&
        typeof producto.disponible !== "boolean"
    ) {

        throw new Error(
            "No se conoce la disponibilidad del producto."
        );

    }

    // Verifica si existe una promoción válida
    const promocion = obtenerPromocionValida(
        producto.promocion,
        precioUnitario
    );

    // Determina si el producto está agotado utilizando
    // la disponibilidad informada por el backend
    const agotado =
        producto.disponible === false ||
        (
            inventarioConocido &&
            inventarioDisponible === 0
        );

    // Define la cantidad máxima que puede seleccionar el usuario
    // Si no se conoce el inventario, utiliza el límite técnico
    const cantidadMaxima = agotado
        ? 0
        : inventarioConocido
            ? inventarioDisponible
            : LIMITE_CANTIDAD;

    // Selecciona inicialmente una promoción completa
    // cuando la cantidad máxima permite hacerlo
    let cantidadSeleccionada = agotado
        ? 0
        : promocion &&
          promocion.cantidadRequerida <= cantidadMaxima
            ? promocion.cantidadRequerida
            : 1;

    // Controla si existe una solicitud de carrito en proceso
    let procesando = false;

    // Obtiene las cantidades rápidas disponibles
    const cantidadesRapidas = obtenerCantidadesRapidas(
        promocion,
        cantidadMaxima
    );

    // Crea el elemento principal de la tarjeta
    const tarjeta = document.createElement("article");

    tarjeta.classList.add("producto-card");

    // Agrega una clase especial cuando el producto está agotado
    if (agotado) {

        tarjeta.classList.add("producto-card-agotado");

    }

    // Genera los botones rápidos de cantidades
    const botonesRapidos = cantidadesRapidas.map(cantidad => {

        // Calcula el precio correspondiente a cada opción
        const resultado = calcularPrecioEstimado(
            precioUnitario,
            cantidad,
            promocion
        );

        return `
            <button
                type="button"
                class="producto-card-cantidad-rapida"
                data-cantidad="${cantidad}"
                aria-pressed="false">

                <span>
                    ${cantidad}
                    ${cantidad === 1 ? "unidad" : "unidades"}
                </span>

                <strong>
                    ${formatearPrecio(resultado.total)}
                </strong>

            </button>
        `;

    }).join("");

    // Genera el mensaje de la promoción disponible
    const contenidoPromocion = promocion
        ? `
            <div class="producto-card-promocion">

                <i
                    class="fa-solid fa-tags"
                    aria-hidden="true">
                </i>

                <span>
                    ${promocion.cantidadRequerida} por
                    ${formatearPrecio(
                        promocion.precioPromocional
                    )}
                </span>

            </div>
        `
        : `
            <div class="producto-card-precio-individual">

                Precio por unidad:
                ${formatearPrecio(precioUnitario)}

            </div>
        `;

    // Construye la estructura HTML de la tarjeta
    tarjeta.innerHTML = `

        <!-- Fotografía del producto -->
        <div class="producto-card-imagen">

            <div
                class="producto-card-imagen-alternativa"
                role="img"
                aria-label="Imagen no disponible">
                <i class="fa-solid fa-bread-slice" aria-hidden="true"></i>
                <span>Imagen no disponible</span>
            </div>

            <!-- Estado de disponibilidad -->
            <span class="producto-card-disponibilidad
                ${agotado ? "agotado" : "disponible"}">

                ${agotado ? "Agotado" : "Disponible"}

            </span>

        </div>

        <!-- Información del producto -->
        <div class="producto-card-contenido">

            <!-- Nombre del producto -->
            <${etiquetaNombre} class="producto-card-nombre">

                ${escaparHTML(nombre)}

            </${etiquetaNombre}>

            <!-- Descripción del producto -->
            <p class="producto-card-descripcion">

                ${escaparHTML(descripcion)}

            </p>

            <!-- Precio individual de referencia -->
            <p class="producto-card-precio-base">

                ${formatearPrecio(precioUnitario)} / unidad

            </p>

            <!-- Información de la promoción -->
            ${contenidoPromocion}

            <!-- Opciones rápidas de cantidades -->
            <div
                class="producto-card-opciones"
                ${cantidadesRapidas.length === 0 ? "hidden" : ""}>

                <${etiquetaCantidad} class="producto-card-opciones-titulo">
                    Selecciona la cantidad
                </${etiquetaCantidad}>

                <div class="producto-card-cantidades-rapidas">

                    ${botonesRapidos}

                </div>

            </div>

            <!-- Selector personalizado de cantidad -->
            <div class="producto-card-selector">

                <span>Cantidad personalizada</span>

                <div class="producto-card-controles">

                    <!-- Botón para disminuir la cantidad -->
                    <button
                        type="button"
                        class="producto-card-restar"
                        aria-label="Disminuir cantidad">

                        <i
                            class="fa-solid fa-minus"
                            aria-hidden="true">
                        </i>

                    </button>

                    <!-- Campo para ingresar la cantidad -->
                    <input
                        type="number"
                        class="producto-card-cantidad"
                        aria-label="Cantidad de ${escaparHTML(nombre)}"
                        min="${agotado ? 0 : 1}"
                        max="${cantidadMaxima}"
                        step="1"
                        value="${cantidadSeleccionada}"
                        inputmode="numeric"
                        ${agotado ? "disabled" : ""}>

                    <!-- Botón para aumentar la cantidad -->
                    <button
                        type="button"
                        class="producto-card-sumar"
                        aria-label="Aumentar cantidad">

                        <i
                            class="fa-solid fa-plus"
                            aria-hidden="true">
                        </i>

                    </button>

                </div>

            </div>

            <!-- Resumen del precio seleccionado -->
            <div
                class="producto-card-resumen"
                aria-live="polite"
                aria-atomic="true">

                <div class="producto-card-total">

                    <span>Total estimado</span>

                    <strong class="producto-card-total-valor">

                        ${formatearPrecio(0)}

                    </strong>

                </div>

                <!-- Ahorro obtenido por la promoción -->
                <span
                    class="producto-card-ahorro"
                    hidden>
                </span>

            </div>

            <!-- Mensaje sobre promociones combinables -->
            <small
                class="producto-card-aviso"
                ${promocion ? "" : "hidden"}>

                El descuento definitivo se calculará
                en el carrito.

            </small>

            <!-- Mensajes de las operaciones del producto -->
            <p
                class="producto-card-mensaje"
                role="status"
                aria-live="polite"
                hidden>
            </p>

            <!-- Botón para agregar al carrito -->
            <button
                type="button"
                class="producto-card-agregar"
                ${agotado || typeof onAgregar !== "function"
                    ? "disabled"
                    : ""}>

                <i
                    class="fa-solid fa-cart-shopping"
                    aria-hidden="true">
                </i>

                <span>
                    ${agotado
                        ? "Producto agotado"
                        : "Agregar al carrito"}
                </span>

            </button>

        </div>

    `;


    // Selecciona el campo de cantidad
    const campoCantidad = tarjeta.querySelector(
        ".producto-card-cantidad"
    );

    // Selecciona el botón para disminuir la cantidad
    const botonRestar = tarjeta.querySelector(
        ".producto-card-restar"
    );

    // Selecciona el botón para aumentar la cantidad
    const botonSumar = tarjeta.querySelector(
        ".producto-card-sumar"
    );

    // Selecciona el botón para agregar al carrito
    const botonAgregar = tarjeta.querySelector(
        ".producto-card-agregar"
    );

    // Selecciona el texto del botón de agregar
    const textoBotonAgregar = botonAgregar.querySelector(
        "span"
    );

    // Selecciona el elemento que muestra el total
    const totalValor = tarjeta.querySelector(
        ".producto-card-total-valor"
    );

    // Selecciona el elemento que muestra el ahorro
    const ahorroValor = tarjeta.querySelector(
        ".producto-card-ahorro"
    );

    // Selecciona el contenedor de mensajes
    const mensaje = tarjeta.querySelector(
        ".producto-card-mensaje"
    );

    // Selecciona todos los botones de cantidades rápidas
    const botonesCantidad = tarjeta.querySelectorAll(
        ".producto-card-cantidad-rapida"
    );


    // Intenta las fuentes en orden y muestra el indicador si ninguna carga.
    const fuentesImagen = obtenerFuentesImagenProducto(producto);
    if (fuentesImagen.length > 0) {
        const alternativa = tarjeta.querySelector(".producto-card-imagen-alternativa");
        const imagen = document.createElement("img");
        imagen.alt = nombre;
        imagen.loading = "lazy";
        imagen.decoding = "async";
        imagen.addEventListener("error", () => {
            const siguiente = fuentesImagen.shift();
            if (siguiente) {
                imagen.src = siguiente;
            } else {
                imagen.remove();
                alternativa.hidden = false;
            }
        });

        alternativa.hidden = true;
        alternativa.before(imagen);
        imagen.src = fuentesImagen.shift();
    }



    // Muestra un mensaje relacionado con la tarjeta
    function mostrarMensaje(texto, tipo = "") {

        // Asigna el contenido del mensaje de forma segura
        mensaje.textContent = texto;

        // Oculta el contenedor cuando no existe un mensaje
        mensaje.hidden = !texto;

        // Elimina los estilos de mensajes anteriores
        mensaje.classList.remove(
            "error",
            "exito"
        );

        // Agrega el estilo correspondiente al mensaje actual
        if (tipo) {

            mensaje.classList.add(tipo);

        }

    }


    // Actualiza los precios, cantidades y botones
    function actualizarTarjeta() {

        // Refleja la cantidad seleccionada en el campo
        campoCantidad.value = cantidadSeleccionada;

        // Deshabilita el botón de disminuir cuando corresponde
        botonRestar.disabled =
            agotado ||
            procesando ||
            cantidadSeleccionada <= 1;

        // Deshabilita el botón de aumentar al alcanzar el límite
        botonSumar.disabled =
            agotado ||
            procesando ||
            cantidadSeleccionada >= cantidadMaxima;

        // Deshabilita el campo durante una operación
        campoCantidad.disabled =
            agotado || procesando;

        // Habilita el carrito únicamente cuando está conectado
        botonAgregar.disabled =
            agotado ||
            procesando ||
            typeof onAgregar !== "function";

        // Resalta la cantidad rápida seleccionada
        botonesCantidad.forEach(boton => {

            const cantidad = Number(
                boton.dataset.cantidad
            );

            const seleccionado =
                cantidad === cantidadSeleccionada;

            boton.classList.toggle(
                "activo",
                seleccionado
            );

            boton.setAttribute(
                "aria-pressed",
                String(seleccionado)
            );

            boton.disabled =
                procesando || agotado;

        });

        // Evita calcular precios cuando el producto está agotado
        if (agotado) {

            totalValor.textContent =
                formatearPrecio(0);

            ahorroValor.textContent = "";

            ahorroValor.hidden = true;

            return;

        }

        // Calcula el precio estimado de la selección actual
        const resultado = calcularPrecioEstimado(
            precioUnitario,
            cantidadSeleccionada,
            promocion
        );

        // Actualiza el total mostrado al usuario
        totalValor.textContent = formatearPrecio(
            resultado.total
        );

        // Muestra el ahorro solamente cuando existe descuento
        if (resultado.ahorro > 0) {

            ahorroValor.textContent =
                `Ahorras ${formatearPrecio(resultado.ahorro)}`;

            ahorroValor.hidden = false;

        } else {

            ahorroValor.textContent = "";

            ahorroValor.hidden = true;

        }

    }


    // Modifica la cantidad respetando los límites permitidos
    function cambiarCantidad(nuevaCantidad) {

        // Impide modificar productos agotados o en procesamiento
        if (agotado || procesando) {

            return false;

        }

        // Verifica que el campo no esté vacío
        if (String(nuevaCantidad).trim() === "") {

            mostrarMensaje(
                "Ingresa una cantidad válida.",
                "error"
            );

            actualizarTarjeta();

            return false;

        }

        // Convierte la cantidad ingresada en un número
        const cantidad = Number(nuevaCantidad);

        // Rechaza cantidades decimales o incorrectas
        if (!Number.isSafeInteger(cantidad)) {

            mostrarMensaje(
                "Ingresa una cantidad entera válida.",
                "error"
            );

            actualizarTarjeta();

            return false;

        }

        // Evita seleccionar cantidades inferiores a una unidad
        if (cantidad < 1) {

            mostrarMensaje(
                "Debes seleccionar al menos una unidad.",
                "error"
            );

            actualizarTarjeta();

            return false;

        }

        // Evita seleccionar cantidades superiores al límite
        if (cantidad > cantidadMaxima) {

            // Diferencia el inventario real del límite técnico
            mostrarMensaje(
                inventarioConocido
                    ? "La cantidad supera las unidades disponibles."
                    : `Puedes seleccionar hasta ${LIMITE_CANTIDAD} unidades por operación.`,
                "error"
            );

            actualizarTarjeta();

            return false;

        }

        // Actualiza la cantidad cuando supera las validaciones
        cantidadSeleccionada = cantidad;

        // Elimina los mensajes de operaciones anteriores
        mostrarMensaje("");

        // Actualiza el contenido visual de la tarjeta
        actualizarTarjeta();

        return true;

    }


    // Escucha los botones de cantidades rápidas
    botonesCantidad.forEach(boton => {

        boton.addEventListener("click", () => {

            cambiarCantidad(
                boton.dataset.cantidad
            );

        });

    });


    // Disminuye una unidad de la cantidad seleccionada
    botonRestar.addEventListener("click", () => {

        cambiarCantidad(
            cantidadSeleccionada - 1
        );

    });


    // Aumenta una unidad de la cantidad seleccionada
    botonSumar.addEventListener("click", () => {

        cambiarCantidad(
            cantidadSeleccionada + 1
        );

    });


    // Valida la cantidad ingresada manualmente
    campoCantidad.addEventListener("change", () => {

        cambiarCantidad(
            campoCantidad.value
        );

    });


    // Permite confirmar la cantidad mediante la tecla Enter
    campoCantidad.addEventListener("keydown", evento => {

        if (evento.key === "Enter") {

            evento.preventDefault();

            cambiarCantidad(
                campoCantidad.value
            );

        }

    });


    // Procesa la solicitud de agregar al carrito
    botonAgregar.addEventListener("click", async () => {

        // Evita solicitudes repetidas o productos agotados
        if (
            agotado ||
            procesando ||
            typeof onAgregar !== "function"
        ) {

            return;

        }

        // Valida la cantidad antes de enviar la solicitud
        const cantidadValida = cambiarCantidad(
            campoCantidad.value
        );

        // Cancela la operación cuando la cantidad es incorrecta
        if (!cantidadValida) {

            return;

        }

        // Bloquea temporalmente los controles de la tarjeta
        procesando = true;

        // Elimina los mensajes anteriores
        mostrarMensaje("");

        // Informa que la solicitud se encuentra en proceso
        textoBotonAgregar.textContent =
            "Agregando...";

        actualizarTarjeta();

        try {

            // Envía solamente el identificador y la cantidad.
            // Los precios, descuentos y totales definitivos
            // serán calculados y validados por el backend.
            await onAgregar({

                idProducto,

                cantidad: cantidadSeleccionada

            });

            // La función externa debe confirmar la operación
            // antes de mostrar el mensaje de éxito
            mostrarMensaje(
                "Producto agregado al carrito.",
                "exito"
            );

        } catch {

            // Informa cuando la operación no pudo completarse
            mostrarMensaje(
                "No fue posible agregar el producto. Intenta nuevamente.",
                "error"
            );

        } finally {

            // Restablece los controles de la tarjeta
            procesando = false;

            // Restablece el texto original del botón
            textoBotonAgregar.textContent =
                "Agregar al carrito";

            // Actualiza nuevamente el estado visual
            actualizarTarjeta();

        }

    });


    // Inicializa el estado visual de la tarjeta
    actualizarTarjeta();

    // Devuelve la tarjeta para incorporarla al catálogo
    return tarjeta;

}
