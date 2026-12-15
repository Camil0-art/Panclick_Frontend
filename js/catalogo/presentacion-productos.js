const RUTA_FRONTEND = new URL("../../", import.meta.url);
const RUTA_IMAGENES = new URL("img/", RUTA_FRONTEND);

// Los identificadores se verificaron en /api/productos.
const GRUPOS_PANADERIA = [
    { titulo: "Panes pequeños", ids: new Set([1, 2, 3, 4, 5, 6, 7]) },
    { titulo: "Panes grandes", ids: new Set([8, 9, 10, 11, 12, 14]) },
    { titulo: "Más productos de panadería" }
];

// Solo se incluyen fotos cuya correspondencia se pudo identificar.
const FOTOS_PRODUCTOS = new Map([
    [1, "panes/bola-coco.jpeg"],
    [2, "panes/bola-bocadillo.jpeg"],
    [3, "panes/bola-queso.jpeg"],
    [5, "panes/cascarita.jpeg"],
    [6, "panes/pan_ueso.jpeg"],
    [7, "panes/rollo-sal.jpeg"],
    [9, "panes/pan-jamon-queso.jpeg"],
    [10, "panes/pan-bocadillo-queso.jpeg"],
    [11, "panes/pan-frutas.jpeg"],
    [12, "panes/pan-abuela.jpeg"],
    [19, "panes/pan-salchicha.jpeg"],
    [23, "panes/croissant.jpeg"],
    [26, "bizcocheria-tortas/brazo-reina-especiales.jpeg"],
    [27, "bizcocheria-tortas/piramides-especiales.jpeg"],
    [31, "bizcocheria-tortas/roscon-arequipe.jpeg"],
    [34, "bizcocheria-tortas/torta-Manzana.jpeg"]
]);

// Conserva el orden de la API dentro de cada grupo y omite los grupos vacíos.
export function agruparPanaderia(productos) {
    const grupos = GRUPOS_PANADERIA.map(({ titulo }) => ({ titulo, productos: [] }));

    for (const producto of productos) {
        const id = Number(producto.idProducto);
        const indice = GRUPOS_PANADERIA.findIndex(({ ids }) => !ids || ids.has(id));
        grupos[indice].productos.push(producto);
    }

    return grupos.filter(grupo => grupo.productos.length > 0);
}

function esRutaDeImagen(valores) {
    return valores.split("/").every(segmento => {
        const nombre = decodeURIComponent(segmento);
        return nombre && nombre !== "." && nombre !== ".." &&
            !/[/\\%\u0000-\u001f\u007f]/.test(nombre);
    });
}

// Resuelve las rutas de img/ desde el frontend, sin depender de la página actual.
export function resolverUrlImagen(valor) {
    if (typeof valor !== "string") {
        return null;
    }

    const ruta = valor.trim();
    if (/[\\\u0000-\u001f\u007f]/.test(ruta)) {
        return null;
    }

    try {
        const local = ruta.match(/^(?:(?:\.\.?\/)+|\/)?img\/([^?#]+)$/);
        if (local) {
            return esRutaDeImagen(local[1])
                ? new URL(`./${local[1]}`, RUTA_IMAGENES).href
                : null;
        }

        if (!/^https?:\/\/[^/]/i.test(ruta)) {
            return null;
        }

        const url = new URL(ruta);
        if (url.username || url.password) {
            return null;
        }

        if (url.origin === RUTA_IMAGENES.origin) {
            const directorio = RUTA_IMAGENES.pathname;
            if (!url.pathname.startsWith(directorio) ||
                !esRutaDeImagen(url.pathname.slice(directorio.length))) {
                return null;
            }
        }

        return url.href;
    } catch {
        return null;
    }
}

// La API tiene prioridad. La tarjeta avanza a la siguiente fuente si falla la carga.
export function obtenerFuentesImagenProducto(producto) {
    const archivo = FOTOS_PRODUCTOS.get(Number(producto.idProducto));
    const urls = [
        resolverUrlImagen(producto.imagenUrl),
        archivo ? resolverUrlImagen(`img/productos/${archivo}`) : null
    ];

    return [...new Set(urls.filter(Boolean))];
}
