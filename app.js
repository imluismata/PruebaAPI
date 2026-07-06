/*
  Practica 4 - Consumo de API con Promesas en JavaScript

  QuE ES UNA PROMESA?
  Una promesa (Promise) es un objeto de JavaScript que representa el
  resultado FUTURO de una operacion asincrona (algo que no termina de
  inmediato, como pedir datos por internet). Una promesa puede estar en
  tres estados:
     pending  (pendiente): la operacion aun no ha terminado.
     fulfilled (cumplida): la operacion termino con exito.
     rejected (rechazada): la operacion fallo.
  Con .then() manejamos el exito y con .catch() el error. Con async/await
  escribimos ese mismo codigo de forma mas parecida al codigo secuencial.

  QUE HACE fetch()?
  fetch() es una funcion del navegador que realiza peticiones HTTP (por
  ejemplo, pedir datos a una API). Devuelve una PROMESA que se resuelve con
  un objeto Response. Ese objeto no es directamente el JSON: hay que llamar
  a response.json() (que tambien devuelve otra promesa) para obtener los datos.

  COMO SE MANEJAN LOS ERRORES EN JAVASCRIPT?
  Con async/await usamos bloques try / catch: el codigo que puede fallar va
  en try y, si ocurre un error, se ejecuta el bloque catch. Ademas, fetch()
  NO lanza error automaticamente si el servidor responde con un codigo de
  error (como 404 o 500), por eso revisamos response.ok manualmente y
  lanzamos (throw) un error si la respuesta no fue correcta.
*/

// URL de la API publica que vamos a consumir
const API_URL = "https://jsonplaceholder.typicode.com/users";

// Referencias a los elementos del DOM que vamos a usar
const btnCargar = document.getElementById("btnCargar");
const inputBuscar = document.getElementById("inputBuscar");
const loader = document.getElementById("loader");
const mensaje = document.getElementById("mensaje");
const contenedorUsuarios = document.getElementById("contenedorUsuarios");

// Variable donde guardamos los usuarios cargados,
// para poder filtrarlos sin volver a pedirlos a la API.
let usuarios = [];

/*
  Funcion asincrona que obtiene los usuarios desde la API.
  Usamos async/await + try/catch para manejar la promesa y los errores.
*/
async function cargarUsuarios() {
  // Limpiamos mensajes previos y mostramos el loader
  mostrarMensaje("");
  mostrarLoader(true);
  contenedorUsuarios.innerHTML = "";

  try {
    // fetch() devuelve una promesa; con await esperamos la respuesta
    const respuesta = await fetch(API_URL);

    // fetch NO falla con códigos 404/500, así que lo verificamos nosotros
    if (!respuesta.ok) {
      throw new Error(`Error en la petición: ${respuesta.status}`);
    }

    // response.json() también devuelve una promesa con los datos convertidos
    usuarios = await respuesta.json();

    // Mostramos los usuarios en pantalla
    mostrarUsuarios(usuarios);
  } catch (error) {
    // Si algo falla (red, servidor, JSON), lo capturamos aquí
    console.error("Ocurrió un error:", error);
    mostrarMensaje("❌ No se pudieron cargar los usuarios. Intenta de nuevo.", true);
  } finally {
    // El bloque finally se ejecuta siempre (haya éxito o error)
    mostrarLoader(false);
  }
}

/*
  Crea dinámicamente las tarjetas de usuario y las inserta en el DOM.
  Recibe un arreglo de usuarios a mostrar.
*/
function mostrarUsuarios(lista) {
  // Limpiamos el contenedor antes de dibujar
  contenedorUsuarios.innerHTML = "";

  // Si no hay resultados (por ejemplo tras filtrar), avisamos
  if (lista.length === 0) {
    mostrarMensaje("No se encontraron usuarios con ese nombre.");
    return;
  }

  mostrarMensaje("");

  // Recorremos cada usuario y creamos su tarjeta con manipulación del DOM
  lista.forEach((usuario) => {
    const card = document.createElement("div");
    card.classList.add("card");

    // Construimos el contenido de la tarjeta
    card.innerHTML = `
      <h2>${usuario.name}</h2>
      <p><span class="etiqueta">Email:</span> ${usuario.email}</p>
      <p><span class="etiqueta">Ciudad:</span> ${usuario.address.city}</p>
      <p><span class="etiqueta">Empresa:</span> ${usuario.company.name}</p>
      <p><span class="etiqueta">Teléfono:</span> ${usuario.phone}</p>
      <p><span class="etiqueta">Website:</span> ${usuario.website}</p>
    `;

    // Agregamos la tarjeta al contenedor
    contenedorUsuarios.appendChild(card);
  });
}

/*
  Filtra los usuarios por nombre según lo escrito en el input de búsqueda.
*/
function filtrarUsuarios() {
  const texto = inputBuscar.value.toLowerCase().trim();

  const filtrados = usuarios.filter((usuario) =>
    usuario.name.toLowerCase().includes(texto)
  );

  mostrarUsuarios(filtrados);
}

/* Muestra u oculta el loader */
function mostrarLoader(visible) {
  loader.classList.toggle("oculto", !visible);
}

/* Muestra un mensaje en pantalla; si esError es true lo marca en rojo */
function mostrarMensaje(texto, esError = false) {
  mensaje.textContent = texto;
  mensaje.classList.toggle("error", esError);
}

// ===== Eventos =====

// Al hacer clic en el botón, se cargan los usuarios desde la API
btnCargar.addEventListener("click", cargarUsuarios);

// Cada vez que se escribe en el input, se filtran los usuarios
inputBuscar.addEventListener("input", filtrarUsuarios);
