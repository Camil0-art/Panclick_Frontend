// Importa el componente reutilizable de productos
import {
    crearProductoCard
} from "../componentes/producto-card.js";
import {
    agruparPanaderia,
    resolverUrlImagen
} from "../catalogo/presentacion-productos.js";


// Dirección del backend durante el desarrollo local
const API_URL = "http://localhost:8080/api";


// Información visual de las categorías conocidas
// Los nombres y las cantidades reales provienen del backend
const PRESENTACION_CATEGORIAS = {

    panaderia: {

        descripcion:
            "Disfruta nuestros panes tradicionales, frescos y artesanales.",

        imagen:
            "img/productos/panes/Pan-Artesanal.png"

    },

    bizcocheria: {

        descripcion:
            "Descubre nuestros sabores dulces y especiales para cada momento.",

        imagen:
            "img/productos/bizcocheria-tortas/torta-chocolate.png"

    }

};


// Relaciona las opciones del HTML con los valores
// de ordenamiento aceptados por el backend
const ORDENAMIENTOS = {

    predeterminado: "predeterminado",

    nombre: "nombre",

    "precio-asc": "menor-precio",

    "precio-desc": "mayor-precio"

};


// Normaliza textos para realizar comparaciones
function normalizarTexto(texto) {

    return String(texto ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();

}


// Obtiene información desde un endpoint público
async function consultarAPI(ruta, signal) {

    const respuesta = await fetch(
        `${API_URL}${ruta}`,
        {

            method: "GET",

            headers: {
                Accept: "application/json"
            },

            signal

        }
    );

    // Comprueba que la solicitud haya sido exitosa
    if (!respuesta.ok) {

        throw new Error(
            `Error al consultar el catálogo: ${respuesta.status}`
        );

    }

    const datos = await respuesta.json();

    // Los endpoints públicos del catálogo devuelven listas
    if (!Array.isArray(datos)) {

        throw new Error(
            "La respuesta del catálogo no tiene el formato esperado."
        );

    }

    return datos;

}


// Consulta los productos utilizando los parámetros del backend
async function consultarProductos(
    {
        idCategoria = null,
        nombre = "",
        orden = "predeterminado"
    } = {},
    signal
) {

    const parametros = new URLSearchParams();

    // Agrega la categoría cuando existe un filtro seleccionado
    if (idCategoria !== null) {

        parametros.set(
            "idCategoria",
            String(idCategoria)
        );

    }

    // Agrega el nombre buscado
    parametros.set(
        "nombre",
        nombre.trim()
    );

    // Utiliza el ordenamiento reconocido por el backend
    parametros.set(
        "orden",
        ORDENAMIENTOS[orden] ?? "predeterminado"
    );

    const productos = await consultarAPI(
        `/productos?${parametros.toString()}`,
        signal
    );

    // Mantiene la primera aparición de cada producto en el orden de la API.
    const ids = new Set();
    return productos.filter(producto => {
        const id = String(producto.idProducto);
        if (ids.has(id)) {
            return false;
        }
        ids.add(id);
        return true;
    });

}


// Obtiene la presentación visual de una categoría
function obtenerPresentacionCategoria(nombre) {

    const nombreNormalizado = normalizarTexto(nombre);

    // Identifica las categorías conocidas del negocio
    const clave = Object.keys(
        PRESENTACION_CATEGORIAS
    ).find(
        categoria => nombreNormalizado.startsWith(categoria)
    );

    if (clave) {

        return PRESENTACION_CATEGORIAS[clave];

    }

    // Presentación alternativa para futuras categorías
    return {

        descripcion:
            "Conoce todos los productos de esta categoría.",

        imagen:
            "img/decoraciones/Imagen-nuestros-productos.jpg"

    };

}


// Identifica una promoción aplicable al producto
function obtenerPromocionProducto(
    producto,
    promociones
) {

    // Busca las promociones que incluyen el producto
    const aplicables = promociones.filter(promocion => {

        if (!Array.isArray(promocion.productos)) {

            return false;

        }

        return promocion.productos.some(elegible => {

            return String(elegible.idProducto) ===
                String(producto.idProducto);

        });

    });

    // Si existen varias promociones, no se intenta resolver
    // su combinación desde el navegador
    if (aplicables.length !== 1) {

        return null;

    }

    const promocion = aplicables[0];

    return {

        idPromocion: promocion.idPromocion,

        nombre: promocion.nombre,

        cantidadRequerida:
            Number(promocion.cantidadRequerida),

        precioPromocional:
            Number(promocion.precioPromocional)

    };

}


// Adapta los atributos del backend al componente visual
function adaptarProducto(producto, promociones) {

    return {

        idProducto: producto.idProducto,

        idCategoria: producto.idCategoria,

        categoria: producto.categoria,

        nombre: producto.nombre,

        descripcion: producto.descripcion,

        precio: Number(producto.precioDeVenta),

        imagenUrl: producto.imagenUrl,

        // El backend solamente informa si está disponible
        disponible: producto.disponible === true,

        // No se inventan cantidades de inventario
        inventarioDisponible:
            producto.disponible === true ? null : 0,

        promocion: obtenerPromocionProducto(
            producto,
            promociones
        )

    };

}


// Inicializa la pantalla de productos
export async function inicializarCatalogo() {

    // Evita ejecutar el catálogo en otras páginas
    const contenedor = document.querySelector(
        ".catalogo-main"
    );

    if (!contenedor) {

        return;

    }

    // Evita inicializar los eventos más de una vez
    if (contenedor.dataset.inicializado === "true") {

        return;

    }

    contenedor.dataset.inicializado = "true";


    // Obtiene los elementos principales de la pantalla
    const elementos = {

        formulario: document.getElementById(
            "catalogo-formulario-busqueda"
        ),

        busqueda: document.getElementById(
            "catalogo-busqueda"
        ),

        vistaCategorias: document.getElementById(
            "catalogo-vista-categorias"
        ),

        categoriasGrid: document.getElementById(
            "catalogo-categorias-grid"
        ),

        vistaProductos: document.getElementById(
            "catalogo-vista-productos"
        ),

        productosGrid: document.getElementById(
            "catalogo-productos-grid"
        ),

        tituloProductos: document.getElementById(
            "catalogo-titulo-productos"
        ),

        contador: document.getElementById(
            "catalogo-contador"
        ),

        filtros: document.getElementById(
            "catalogo-filtros"
        ),

        orden: document.getElementById(
            "catalogo-orden"
        ),

        volver: document.getElementById(
            "catalogo-volver"
        ),

        cargando: document.getElementById(
            "catalogo-cargando"
        ),

        sinResultados: document.getElementById(
            "catalogo-sin-resultados"
        ),

        error: document.getElementById(
            "catalogo-error"
        ),

        limpiarBusqueda: document.getElementById(
            "catalogo-limpiar-busqueda"
        ),

        reintentar: document.getElementById(
            "catalogo-reintentar"
        ),

        notificacion: document.getElementById(
            "catalogo-notificacion"
        )

    };


    // Almacena el estado actual del catálogo
    const estado = {

        categorias: [],

        productosIniciales: [],

        promociones: [],

        categoriaSeleccionada: null,

        nombreBusqueda: "",

        ordenSeleccionado: "predeterminado",

        vistaActual: "categorias",

        datosInicializados: false

    };


    // Controla las solicitudes para evitar resultados desactualizados
    let controladorSolicitud = null;
    let temporizadorNotificacion;

    function mostrarNotificacion(mensaje = "", tipo = "info") {
        clearTimeout(temporizadorNotificacion);
        elementos.notificacion.dataset.tipo = tipo;
        elementos.notificacion.textContent = mensaje;

        if (mensaje) {
            temporizadorNotificacion = setTimeout(mostrarNotificacion, 4000);
        }
    }


    // Cancela una consulta anterior e inicia una nueva
    function iniciarSolicitud() {

        if (controladorSolicitud) {

            controladorSolicitud.abort();

        }

        controladorSolicitud = new AbortController();
        mostrarNotificacion();

        return controladorSolicitud.signal;

    }


    // Controla la visibilidad de las secciones
    function mostrarVista(vista) {

        elementos.vistaCategorias.hidden =
            vista !== "categorias";

        elementos.vistaProductos.hidden =
            vista !== "productos";

        elementos.cargando.hidden =
            vista !== "cargando";

        elementos.error.hidden =
            vista !== "error";

        elementos.sinResultados.hidden =
            vista !== "sin-resultados";

    }


    // Crea un elemento HTML utilizando contenido de texto seguro
    function crearElemento(
        etiqueta,
        clase = "",
        texto = ""
    ) {

        const elemento = document.createElement(etiqueta);

        if (clase) {

            elemento.className = clase;

        }

        elemento.textContent = texto;

        return elemento;

    }


    // Genera una tarjeta visual de categoría
    function crearCategoriaCard(categoria) {

        const presentacion = obtenerPresentacionCategoria(
            categoria.nombre
        );

        // Cuenta los productos activos visibles de la categoría
        const cantidad = estado.productosIniciales.filter(
            producto => String(producto.idCategoria) ===
                String(categoria.idCategoria)
        ).length;

        // Crea el botón principal de la categoría
        const tarjeta = crearElemento(
            "button",
            "catalogo-categoria-card"
        );

        tarjeta.type = "button";

        // Crea el contenedor de la fotografía
        const contenedorImagen = crearElemento(
            "span",
            "catalogo-categoria-imagen"
        );

        const imagen = document.createElement("img");

        imagen.src = resolverUrlImagen(presentacion.imagen);

        imagen.alt = "";

        imagen.loading = "lazy";

        imagen.decoding = "async";

        // Oculta una fotografía cuando no puede cargarse
        imagen.addEventListener("error", () => {

            imagen.hidden = true;

        }, { once: true });

        contenedorImagen.append(imagen);

        // Crea el contenido informativo de la tarjeta
        const contenido = crearElemento(
            "span",
            "catalogo-categoria-contenido"
        );

        const titulo = crearElemento(
            "strong",
            "catalogo-categoria-nombre",
            categoria.nombre
        );

        const descripcion = crearElemento(
            "span",
            "catalogo-categoria-descripcion",
            presentacion.descripcion
        );

        const contador = crearElemento(
            "span",
            "catalogo-categoria-cantidad",
            `${cantidad} ${cantidad === 1
                ? "producto"
                : "productos"}`
        );

        const accion = crearElemento(
            "span",
            "catalogo-categoria-accion",
            "Explorar categoría"
        );

        const icono = crearElemento(
            "i",
            "fa-solid fa-arrow-right"
        );

        icono.setAttribute("aria-hidden", "true");

        accion.append(icono);

        contenido.append(
            titulo,
            descripcion,
            contador,
            accion
        );

        tarjeta.append(
            contenedorImagen,
            contenido
        );

        // Consulta los productos de la categoría seleccionada
        tarjeta.addEventListener("click", () => {

            estado.categoriaSeleccionada =
                categoria.idCategoria;

            estado.nombreBusqueda = "";

            elementos.busqueda.value = "";

            cargarProductos();

        });

        return tarjeta;

    }


    // Muestra las categorías activas
    function renderizarCategorias() {

        elementos.categoriasGrid.replaceChildren();

        const fragmento = document.createDocumentFragment();

        estado.categorias.forEach(categoria => {

            fragmento.append(
                crearCategoriaCard(categoria)
            );

        });

        elementos.categoriasGrid.append(fragmento);

    }


    // Genera un botón para filtrar los productos
    function crearFiltro(nombre, idCategoria) {

        const boton = crearElemento(
            "button",
            "catalogo-filtro",
            nombre
        );

        boton.type = "button";

        const seleccionado =
            estado.categoriaSeleccionada === idCategoria;

        boton.classList.toggle(
            "activo",
            seleccionado
        );

        boton.setAttribute(
            "aria-pressed",
            String(seleccionado)
        );

        boton.addEventListener("click", () => {

            estado.categoriaSeleccionada = idCategoria;

            cargarProductos();

        });

        return boton;

    }


    // Genera los filtros de categorías disponibles
    function renderizarFiltros() {

        elementos.filtros.replaceChildren();

        const fragmento = document.createDocumentFragment();

        // Permite consultar todas las categorías
        fragmento.append(
            crearFiltro("Todos", null)
        );

        estado.categorias.forEach(categoria => {

            fragmento.append(
                crearFiltro(
                    categoria.nombre,
                    categoria.idCategoria
                )
            );

        });

        elementos.filtros.append(fragmento);

    }


    // Actualiza el encabezado de la vista de productos
    function actualizarEncabezado(cantidad) {

        const categoria = estado.categorias.find(
            item => item.idCategoria ===
                estado.categoriaSeleccionada
        );

        if (estado.nombreBusqueda) {

            elementos.tituloProductos.textContent =
                `Resultados para "${estado.nombreBusqueda}"`;

        } else if (categoria) {

            elementos.tituloProductos.textContent =
                categoria.nombre;

        } else {

            elementos.tituloProductos.textContent =
                "Todos nuestros productos";

        }

        elementos.contador.textContent =
            `${cantidad} ${cantidad === 1
                ? "producto encontrado"
                : "productos encontrados"}`;

    }


    function crearCuadricula(productos, nivelTitulo) {
        const cuadricula = crearElemento("div", "catalogo-productos-grid");
        for (const producto of productos) {
            const datos = adaptarProducto(producto, estado.promociones);
            cuadricula.append(crearProductoCard(datos, { nivelTitulo }));
        }
        return cuadricula;
    }

    function renderizarCategoria(categoria, productos, mostrarTitulo) {
        const seccion = crearElemento("section", "catalogo-categoria-resultados");
        const nivelGrupo = mostrarTitulo ? 4 : 3;

        if (mostrarTitulo) {
            seccion.append(crearElemento("h3", "catalogo-categoria-titulo", categoria));
        }

        if (normalizarTexto(categoria) === "panaderia") {
            for (const grupo of agruparPanaderia(productos)) {
                const bloque = crearElemento("section", "catalogo-grupo");
                bloque.append(
                    crearElemento(`h${nivelGrupo}`, "catalogo-grupo-titulo", grupo.titulo),
                    crearCuadricula(grupo.productos, nivelGrupo + 1)
                );
                seccion.append(bloque);
            }
        } else {
            seccion.append(crearCuadricula(productos, nivelGrupo));
        }
        return seccion;
    }

    // Distingue las categorías en Todos y conserva el orden recibido en cada grupo.
    function renderizarProductos(productos) {
        const categorias = new Map(
            estado.categorias.map(({ idCategoria, nombre }) => [
                String(idCategoria), { nombre, productos: [] }
            ])
        );

        for (const producto of productos) {
            const id = String(producto.idCategoria);
            if (!categorias.has(id)) {
                categorias.set(id, { nombre: producto.categoria, productos: [] });
            }
            categorias.get(id).productos.push(producto);
        }

        const fragmento = document.createDocumentFragment();
        for (const categoria of categorias.values()) {
            if (categoria.productos.length > 0) {
                fragmento.append(renderizarCategoria(
                    categoria.nombre,
                    categoria.productos,
                    estado.categoriaSeleccionada === null
                ));
            }
        }

        elementos.productosGrid.replaceChildren(fragmento);
        actualizarEncabezado(productos.length);
        renderizarFiltros();
    }


    // Consulta los productos según los filtros actuales
    async function cargarProductos(reintentando = false) {

        estado.vistaActual = "productos";

        const signal = iniciarSolicitud();

        mostrarVista("cargando");

        try {

            const [productos, promociones] = await Promise.all([

                consultarProductos(
                    {

                        idCategoria:
                            estado.categoriaSeleccionada,

                        nombre:
                            estado.nombreBusqueda,

                        orden:
                            estado.ordenSeleccionado

                    },
                    signal
                ),

                consultarAPI("/promociones", signal)

            ]);

            // Ignora una respuesta que ya no corresponde
            // a la selección actual del usuario
            if (signal.aborted) {

                return;

            }

            estado.promociones = promociones;

            renderizarProductos(productos);

            mostrarVista("productos");

            // Conserva los filtros y el botón de regreso
            // cuando no existen coincidencias
            elementos.sinResultados.hidden =
                productos.length !== 0;

            if (productos.length === 0) {
                mostrarNotificacion("No encontramos productos para esta búsqueda.");
            } else if (reintentando) {
                mostrarNotificacion("Productos cargados correctamente.", "exito");
            }

        } catch (error) {

            if (signal.aborted) {

                return;

            }

            console.error(
                "No fue posible consultar los productos:",
                error
            );

            mostrarVista("error");
            mostrarNotificacion("No pudimos cargar los productos.", "error");

        }

    }


    // Consulta los datos iniciales del catálogo
    async function cargarCatalogoInicial(reintentando = false) {

        estado.vistaActual = "categorias";

        const signal = iniciarSolicitud();

        mostrarVista("cargando");

        try {

            const [
                categorias,
                productos,
                promociones
            ] = await Promise.all([

                consultarAPI("/categorias", signal),

                consultarProductos({}, signal),

                consultarAPI("/promociones", signal)

            ]);

            if (signal.aborted) {

                return;

            }

            estado.categorias = categorias;

            estado.productosIniciales = productos;

            estado.promociones = promociones;

            estado.datosInicializados = true;

            renderizarCategorias();

            if (categorias.length === 0) {

                mostrarVista("sin-resultados");

            } else {

                mostrarVista("categorias");
                if (reintentando) {
                    mostrarNotificacion("Catálogo cargado correctamente.", "exito");
                }

            }

        } catch (error) {

            if (signal.aborted) {

                return;

            }

            console.error(
                "No fue posible cargar el catálogo:",
                error
            );

            mostrarVista("error");
            mostrarNotificacion("No pudimos cargar el catálogo.", "error");

        }

    }


    // Escucha las búsquedas realizadas por el usuario
    elementos.formulario.addEventListener(
        "submit",
        evento => {

            // Evita que el formulario recargue la página
            evento.preventDefault();

            if (!estado.datosInicializados) {

                cargarCatalogoInicial();

                return;

            }

            estado.nombreBusqueda =
                elementos.busqueda.value.trim();

            cargarProductos();

        }
    );


    // Escucha los cambios de ordenamiento
    elementos.orden.addEventListener(
        "change",
        () => {

            estado.ordenSeleccionado =
                elementos.orden.value;

            cargarProductos();

        }
    );


    // Regresa a la pantalla principal de categorías
    elementos.volver.addEventListener(
        "click",
        () => {

            estado.categoriaSeleccionada = null;

            estado.nombreBusqueda = "";

            estado.ordenSeleccionado = "predeterminado";

            elementos.busqueda.value = "";

            elementos.orden.value = "predeterminado";

            cargarCatalogoInicial();

        }
    );


    // Elimina los filtros y muestra todos los productos
    elementos.limpiarBusqueda.addEventListener(
        "click",
        () => {

            estado.categoriaSeleccionada = null;

            estado.nombreBusqueda = "";

            estado.ordenSeleccionado = "predeterminado";

            elementos.busqueda.value = "";

            elementos.orden.value = "predeterminado";

            if (!estado.datosInicializados) {

                cargarCatalogoInicial();

                return;

            }

            cargarProductos();

        }
    );


    // Reintenta una consulta que haya fallado
    elementos.reintentar.addEventListener(
        "click",
        () => {

            if (
                !estado.datosInicializados ||
                estado.vistaActual === "categorias"
            ) {

                cargarCatalogoInicial(true);

            } else {

                cargarProductos(true);

            }

        }
    );


    // Ejecuta la primera consulta al backend
    await cargarCatalogoInicial();

}
