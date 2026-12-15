// ==========================================
// IMPORTACIÓN DE COMPONENTES REUTILIZABLES
// ==========================================

// Importa el encabezado y la inicialización
// de sus funcionalidades.
import {
    createHeader,
    inicializarHeader
} from "./componentes/header.js";

// Importa el pie de página reutilizable.
import {
    createFooter
} from "./componentes/footer.js";


// ==========================================
// IMPORTACIÓN DE MÓDULOS DE PÁGINAS
// ==========================================

// Importa la inicialización del catálogo
// de productos de Panclick.
import {
    inicializarCatalogo
} from "./pages/productos.js";


// ==========================================
// INICIALIZACIÓN DE COMPONENTES
// ==========================================

// Inserta los componentes generales en las páginas
// que contienen los elementos correspondientes.
function inicializarComponentes() {

    // Selecciona el contenedor del encabezado.
    const header = document.getElementById(
        "app-header"
    );

    // Selecciona el contenedor del pie de página.
    const footer = document.getElementById(
        "app-footer"
    );

    // Inserta el encabezado y activa el menú móvil.
    if (header) {

        header.innerHTML = createHeader();

        inicializarHeader();

    }

    // Inserta el footer reutilizable.
    if (footer) {

        footer.innerHTML = createFooter();

    }

}


// ==========================================
// INICIALIZACIÓN DE PÁGINAS
// ==========================================

// Inicializa las funcionalidades específicas
// de cada página de la aplicación.
async function inicializarPaginas() {

    // Identifica si la página actual corresponde
    // al catálogo de productos.
    const catalogo = document.querySelector(
        ".catalogo-main"
    );

    // Inicializa el catálogo únicamente cuando
    // su contenedor está presente.
    if (catalogo) {

        try {

            await inicializarCatalogo();

        } catch (error) {

            console.error(
                "Error al inicializar el catálogo:",
                error
            );

        }

    }

}


// ==========================================
// INICIALIZACIÓN GENERAL DE LA APLICACIÓN
// ==========================================

// Ejecuta los componentes generales y las
// funcionalidades específicas de cada página.
async function inicializarAplicacion() {

    // Inicializa el encabezado y el pie de página.
    inicializarComponentes();

    // Inicializa las funcionalidades de la página.
    await inicializarPaginas();

}


// ==========================================
// CARGA DEL DOCUMENTO
// ==========================================

// Espera a que el documento esté disponible
// antes de inicializar la aplicación.
if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        inicializarAplicacion,
        { once: true }
    );

} else {

    inicializarAplicacion();

}