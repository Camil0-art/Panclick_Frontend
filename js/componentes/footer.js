// Iconos utilizados en las redes sociales del footer.
const iconos = {

    whatsapp: `
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path fill="currentColor" d="
                M12 2a10 10 0 0 0-8.7 15L2 22
                l5.2-1.3A10 10 0 1 0 12 2zm0 2
                a8 8 0 1 1-4.4 14.7l-.4-.2
                -2.4.6.6-2.4-.2-.4A8 8 0 0 1 12 4z
                m-3 3c-.4 0-1 .4-1.2 1
                -.6 1.6.7 3.7 2.3 5.2
                1.6 1.5 3.8 2.7 5.3 2.1
                .6-.2 1-1 1-1.5
                0-.3-2.1-1.3-2.4-1.2
                -.3.1-.7 1-1 1
                -.8-.2-2.7-1.8-3-2.6
                0-.3.8-.7.8-1
                0-.3-.9-2.8-1.8-3z"/>
        </svg>
    `,

    tiktok: `
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path fill="currentColor" d="
                M14 2h3c.3 2.5 1.8 4 4 4.5v3
                c-1.5 0-3-.5-4-1.5v8
                a6 6 0 1 1-6-6v3
                a3 3 0 1 0 3 3z"/>
        </svg>
    `,

    instagram: `
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18"
                rx="5" fill="none"
                stroke="currentColor" stroke-width="2"/>

            <circle cx="12" cy="12" r="4"
                fill="none" stroke="currentColor"
                stroke-width="2"/>

            <circle cx="17.5" cy="6.5" r="1"
                fill="currentColor"/>
        </svg>
    `,

    facebook: `
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path fill="currentColor" d="
                M14 22v-9h3l.5-4H14V7
                c0-1 .4-2 2-2h2V2
                h-3c-3 0-5 2-5 5v2H7v4h3v9z"/>
        </svg>
    `
};


// CONFIGURACIÓN DE CONTACTO

// Los enlaces permanecerán vacíos hasta confirmar
// las cuentas oficiales del establecimiento.
const redesSociales = [

    {
        nombre: "WhatsApp",
        icono: iconos.whatsapp,
        url: ""
    },

    {
        nombre: "TikTok",
        icono: iconos.tiktok,
        url: ""
    },

    {
        nombre: "Instagram",
        icono: iconos.instagram,
        url: ""
    },

    {
        nombre: "Facebook",
        icono: iconos.facebook,
        url: ""
    }

];


// CREACIÓN DE REDES SOCIALES

// Genera los enlaces de las redes sociales configuradas.
// Si una red todavía no tiene dirección oficial,
// se muestra sin permitir una navegación incorrecta.
function crearRedesSociales() {

    return redesSociales.map(red => {

        const contenido = `
            <span class="footer-red-icono">
                ${red.icono}
            </span>

            <span>${red.nombre}</span>
        `;

        if (!red.url) {

            return `
                <span class="footer-red footer-red-pendiente"
                    title="Canal pendiente de configuración">
                    ${contenido}
                </span>
            `;
        }

        return `
            <a class="footer-red"
                href="${red.url}"
                target="_blank"
                rel="noopener noreferrer">

                ${contenido}

            </a>
        `;

    }).join("");

}


// CREACIÓN DEL FOOTER

// Exporta el componente para utilizarlo
// desde diferentes páginas de Panclick.
export function createFooter() {

    // Obtiene la ruta de las páginas públicas
    // desde la ubicación del propio componente.
    const rutaPaginas = new URL(
        "../../pages/",
        import.meta.url
    );

    // Construye las rutas independientemente
    // de la ubicación de la página actual.
    const rutaInicio = new URL(
        "inicio.html",
        rutaPaginas
    ).href;

    const rutaNosotros = new URL(
        "nosotros.html",
        rutaPaginas
    ).href;

    const rutaProductos = new URL(
        "productos.html",
        rutaPaginas
    ).href;

    const rutaContacto = new URL(
        "contacto.html",
        rutaPaginas
    ).href;

    // Obtiene automáticamente el año actual.
    const anio = new Date().getFullYear();

    // Estructura HTML del pie de página.
    const html = `

        <footer class="panclick-footer">

            <div class="footer-contenedor">

                <!-- Información de la marca -->
                <div class="footer-superior">

                    <section class="footer-marca">

                        <a href="${rutaInicio}"
                            class="footer-logo">

                            Panclick

                        </a>

                        <p>
                            Panadería y pastelería artesanal
                        </p>

                        <p class="footer-ubicacion">
                            Girón, Santander, Colombia
                        </p>

                    </section>


                    <!-- Información de contacto -->
                    <section class="footer-contacto">

                        <h2>Consultas y permisos</h2>

                        <a href="mailto:pan.click@gmail.com">
                            pan.click@gmail.com
                        </a>

                        <a href="${rutaContacto}">
                            Contáctanos
                        </a>

                    </section>


                    <!-- Enlaces de navegación -->
                    <section class="footer-informacion">

                        <h2>Información</h2>

                        <nav aria-label="Navegación del pie de página">

                            <a href="${rutaNosotros}">
                                Nosotros
                            </a>

                            <a href="${rutaProductos}">
                                Nuestros productos
                            </a>

                            <a href="${rutaContacto}">
                                Atención al cliente
                            </a>

                        </nav>

                    </section>


                    <!-- Redes sociales -->
                    <section class="footer-social">

                        <h2>Síguenos en redes</h2>

                        <div class="footer-redes">

                            ${crearRedesSociales()}

                        </div>

                    </section>

                </div>


                <!-- Información legal -->
                <div class="footer-inferior">

                    <div class="footer-derechos">

                        <p class="footer-copyright">
                            © ${anio} Panclick.
                            Todos los derechos reservados.
                        </p>

                        <p>
                            Los contenidos de terceros pertenecen
                            a sus respectivos titulares.
                        </p>

                    </div>

                    <div class="footer-legal">

                        <p>
                            Ley 23 de 1982 ·
                            Decisión Andina 351 de 1993
                        </p>

                    </div>

                </div>

            </div>

        </footer>

    `;

    // Devuelve el componente para insertarlo en la página.
    return html;

}