// Rutas principales del frontend.
const rutaFrontend = new URL(
    "../../",
    import.meta.url
);


// ENLACES DE NAVEGACIÓN

// Define las páginas públicas disponibles.
const paginas = [
    {
        nombre: "Inicio",
        archivo: "inicio.html"
    },
    {
        nombre: "Productos",
        archivo: "productos.html"
    },
    {
        nombre: "Nosotros",
        archivo: "nosotros.html"
    },
    {
        nombre: "Contacto",
        archivo: "contacto.html"
    }
];


// ICONOS DE NAVEGACIÓN

// Conserva los iconos SVG del diseño original.
const iconos = {

    buscar: `
        <svg viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true">

            <path d="m21 21-4.34-4.34"/>
            <circle cx="11" cy="11" r="8"/>

        </svg>
    `,

    carrito: `
        <svg viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true">

            <path d="m2.05 2.05 1.099-.028a1 1 0 0 1
                1.008.815l2.69 14.347A1 1 0 0 0
                7.83 18H18"/>

            <path d="M4.563 5h16.435a1 1 0 0 1
                .981 1.204l-1.026 6.226A2 2 0 0 1
                18.962 14H6.25"/>

            <circle cx="18" cy="20" r="2"/>
            <circle cx="8" cy="20" r="2"/>

        </svg>
    `,

    usuario: `
        <svg viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true">

            <circle cx="12" cy="8" r="5"/>
            <path d="M20 21a8 8 0 0 0-16 0"/>

        </svg>
    `,

    menu: `
        <svg viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true">

            <path d="M4 6h16"/>
            <path d="M4 12h16"/>
            <path d="M4 18h16"/>

        </svg>
    `

};


// CONSTRUCCIÓN DE RUTAS

// Obtiene una dirección desde la raíz del frontend.
function obtenerRuta(archivo) {

    return new URL(
        archivo,
        rutaFrontend
    ).href;

}


// CREACIÓN DEL MENÚ

// Genera los enlaces y resalta la página actual.
function crearMenu() {

    return paginas.map(pagina => {

        const ruta = obtenerRuta(
            `pages/${pagina.archivo}`
        );

        const activa =
            new URL(ruta).pathname ===
            window.location.pathname;

        return `
            <a href="${ruta}"
                class="${activa ? "active" : ""}"
                ${activa ? 'aria-current="page"' : ""}>

                ${pagina.nombre}

            </a>
        `;

    }).join("");

}


// CREACIÓN DEL ENCABEZADO

// Exporta la estructura HTML reutilizable.
export function createHeader() {

    const rutaLogo = obtenerRuta(
        "img/logo/Logo_Panclick.png"
    );

    const rutaInicio = obtenerRuta(
        "pages/inicio.html"
    );

    const rutaProductos = obtenerRuta(
        "pages/productos.html"
    );

    const rutaLogin = obtenerRuta(
        "index.html"
    );

    const html = `

        <header class="panclick-header">

            <div class="panclick-navbar">

                <!-- Logo de Panclick -->
                <a href="${rutaInicio}"
                    class="panclick-navbar-logo"
                    aria-label="Ir al inicio de Panclick">

                    <img
                        src="${rutaLogo}"
                        alt=""
                    >

                    <span>Panclick</span>

                </a>


                <!-- Menú principal -->
                <nav
                    id="panclick-menu"
                    class="panclick-navbar-menu"
                    aria-label="Navegación principal">

                    ${crearMenu()}

                </nav>


                <!-- Acciones de navegación -->
                <div class="panclick-navbar-icons">

                    <!-- Acceso al catálogo -->
                    <a
                        href="${rutaProductos}"
                        class="panclick-icono-nav"
                        aria-label="Buscar productos"
                        title="Buscar productos">

                        ${iconos.buscar}

                    </a>


                    <!-- Carrito pendiente de integración -->
                    <button
                        type="button"
                        class="panclick-icono-nav"
                        id="panclick-boton-carrito"
                        aria-label="Carrito de compras"
                        title="Carrito pendiente de integración"
                        disabled>

                        ${iconos.carrito}

                    </button>


                    <!-- Acceso al inicio de sesión -->
                    <a
                        href="${rutaLogin}"
                        class="panclick-icono-nav"
                        id="panclick-boton-cuenta"
                        aria-label="Mi cuenta"
                        title="Mi cuenta">

                        ${iconos.usuario}

                    </a>


                    <!-- Botón del menú móvil -->
                    <button
                        type="button"
                        class="panclick-icono-nav panclick-menu-toggle"
                        id="panclick-menu-toggle"
                        aria-label="Abrir menú"
                        aria-controls="panclick-menu"
                        aria-expanded="false">

                        ${iconos.menu}

                    </button>

                </div>

            </div>

        </header>

    `;

    return html;

}


// COMPORTAMIENTO DEL MENÚ MÓVIL

// Configura la apertura y cierre del menú
// después de insertar el encabezado en el HTML.
export function inicializarHeader() {

    const boton = document.getElementById(
        "panclick-menu-toggle"
    );

    const menu = document.getElementById(
        "panclick-menu"
    );

    // Comprueba que los elementos estén disponibles.
    if (!boton || !menu) {

        return;

    }

    // Actualiza el estado visual y accesible del menú.
    function cambiarEstado(abierto) {

        menu.classList.toggle(
            "menu-abierto",
            abierto
        );

        boton.setAttribute(
            "aria-expanded",
            String(abierto)
        );

        boton.setAttribute(
            "aria-label",
            abierto ? "Cerrar menú" : "Abrir menú"
        );

    }

    // Abre o cierra el menú al pulsar el botón.
    boton.addEventListener("click", () => {

        const abierto =
            boton.getAttribute("aria-expanded") === "true";

        cambiarEstado(!abierto);

    });

    // Cierra el menú al seleccionar una página.
    menu.querySelectorAll("a").forEach(enlace => {

        enlace.addEventListener("click", () => {

            cambiarEstado(false);

        });

    });

    // Permite cerrar el menú mediante la tecla Escape.
    document.addEventListener("keydown", evento => {

        if (
            evento.key === "Escape" &&
            boton.getAttribute("aria-expanded") === "true"
        ) {

            cambiarEstado(false);

            boton.focus();

        }

    });

    // Restablece el menú al regresar al diseño de escritorio.
    const pantallaEscritorio = window.matchMedia(
        "(min-width: 901px)"
    );

    pantallaEscritorio.addEventListener(
        "change",
        evento => {

            if (evento.matches) {

                cambiarEstado(false);

            }

        }
    );

}