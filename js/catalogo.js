// Único lugar donde se cambian precios, envío y datos del negocio.
const ICNOTL = {
  envio: 119,                    // MXN por pedido
  entrega: "",                   // Ej.: "Enviamos a partir del 8 de febrero de 2027"
  whatsapp: "524423233458",       // Solo números, con 52 al inicio
  instagram: "",                 // Ej.: "https://instagram.com/tu_cuenta"
  facebook: "",                  // Ej.: "https://facebook.com/tu_pagina"
  correo: "",                    // Correo para clientes
  responsable: "",               // Nombre o razón social
  domicilio: "",                 // Domicilio para el aviso de privacidad
  tallas: ["S", "M", "L", "XL"],
  medidas: [],                   // Ej.: [["S", 56, 70], ["M", 58, 72]] = talla, ancho y largo en cm
  // venta: true  = se puede comprar.  venta: false = aparece en "Próximamente", sin botón de compra.
  // Para poner a la venta un modelo: cambia venta a true y agrega su precio.
  // tresd = playera 3D. img: PNG o WebP con fondo transparente en img/3d/. ancho y arriba en cm:
  // ancho impreso, y altura a la que empieza el diseño (0 = punto alto del hombro, -72 = bajo de la playera).
  // x en cm = qué tanto se separa del centro. En el pecho va siempre a la izquierda de quien la usa: x positiva.
  // lavada: true da el negro deslavado. fondo: "rojo" o "concreto". Sin tresd se muestran solo las fotos.
  productos: [
    { id: "el-ultimo-abrazo", nombre: "El Último Abrazo", venta: true, precio: 549, detalle: true,
      alt: "Playera negra deslavada con un guerrero y su amada besándose frente a un muro rojo",
      frase: "Tenochtitlan arde. Él tiene que volver a la batalla. Ella lo detiene un segundo más.",
      detalles: ["Estampado grande en la espalda, en hueso y rojo", "Logotipo completo en el pecho, del lado izquierdo", "Playera negra oversize de algodón"],
      tresd: { fondo: "rojo", lavada: true, espalda: { img: "el-ultimo-abrazo-espalda.webp", ancho: 28.4, arriba: -9.5 }, pecho: { img: "el-ultimo-abrazo-pecho.webp", ancho: 10, arriba: -17, x: 9.2 } } },
    { id: "el-clasico", nombre: "El Clásico", venta: true, precio: 549, detalle: true,
      alt: "Playera negra con el corazón partido por un rayo y el nombre ICNOTL",
      frase: "Un corazón partido por un rayo. El símbolo de quienes perdieron su historia y salieron a buscarla.",
      detalles: ["Corazón y nombre en la espalda, en blanco", "Corazón pequeño en el pecho, del lado izquierdo", "Playera negra oversize de algodón"],
      tresd: { fondo: "concreto", espalda: { img: "el-clasico-espalda.webp", ancho: 27.6, arriba: -11 }, pecho: { img: "el-clasico-pecho.webp", ancho: 9, arriba: -18, x: 9.2 } } },
    { id: "ni-un-paso-atras", nombre: "Ni un paso atrás", venta: false,
      alt: "Playera negra deslavada con un guerrero agazapado frente a un sol rojo",
      frase: "El juramento del cuachic, en la espalda." },
    { id: "dos-guerreros", nombre: "Dos guerreros", venta: false,
      alt: "Playera negra con un guerrero águila y un guerrero jaguar frente a frente, separados por un rayo",
      frase: "Águila y jaguar. Distintos, pero de la misma historia." },
    { id: "a-medias", nombre: "A medias", venta: false,
      alt: "Playera color hueso con la frase Nos contaron la historia a medias, cortada por una franja roja",
      frase: "La otra mitad está en la calle." },
    { id: "debajo-del-asfalto", nombre: "Debajo del asfalto", venta: false,
      alt: "Playera gris deslavada con una ciudad sobre una pirámide que guarda un corazón rojo",
      frase: "La ciudad creció encima. Abajo sigue latiendo." },
    { id: "lo-roto-tambien-corta", nombre: "Lo roto también corta", venta: false,
      alt: "Playera roja con un corazón de obsidiana partido, rodeado de picos",
      frase: "Un corazón de obsidiana. Rompe y tiene filo." },
    { id: "la-calle-tiene-memoria", nombre: "La calle tiene memoria", venta: false,
      alt: "Playera negra deslavada con un guerrero de espaldas que mira llegar los barcos",
      frase: "Vio llegar los barcos y no bajó la mirada." },
    { id: "fracturado", nombre: "Fracturado", venta: false,
      alt: "Playera color hueso con un disco de piedra roto por un rayo rojo y lanzas",
      frase: "Una piedra partida en dos que todavía se puede leer." },
    { id: "asfalto-y-maiz", nombre: "Asfalto y maíz", venta: false,
      alt: "Playera negra con el nombre ICNOTL repetido en dorado y gris, entre mazorcas verdes",
      frase: "Nuestras raíces son de asfalto y maíz." },
    { id: "identidad-sin-filtros", nombre: "Identidad sin filtros", venta: false,
      alt: "Playera blanca con un cartel negro desgastado y el corazón partido",
      frase: "El corazón de ICNOTL, en tinta negra y sin adornos." },
    { id: "identidad-fracturada", nombre: "Identidad fracturada", venta: false,
      alt: "Playera negra con un corazón blanco partido sobre una escena oscura de un beso",
      frase: "Identidad fracturada. Orgullo inquebrantable." }
  ]
};
