const secciones = [...document.querySelectorAll('main section')];
const sub = document.getElementById('sub');
const proy = document.getElementById('proy');
const titulo = document.getElementById('titulo');
const win = document.querySelector('.window');
const proyectos = ['ilustracion', 'editorial', 'marca'];

function mostrar() {
  const actual = secciones.find(s => s.dataset.id === location.hash.slice(1)) || secciones[0];
  secciones.forEach(s => s.hidden = s !== actual);
  titulo.textContent = actual.dataset.title;
  titulo.classList.toggle('caps', ['inicio', 'sobre-mi'].includes(actual.dataset.id));
  document.body.classList.toggle('home', actual.dataset.id === 'inicio');
  const enProyectos = proyectos.includes(actual.dataset.id);
  sub.hidden = !enProyectos;
  proy.setAttribute('aria-expanded', enProyectos);
  document.querySelectorAll('nav a').forEach(a => {
    const activo = a === proy ? enProyectos : a.hash === '#' + actual.dataset.id;
    activo ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  });
  win.classList.remove('min');
}
addEventListener('hashchange', () => { mostrar(); scrollTo(0, 0); });
mostrar();
addEventListener('load', () => setTimeout(() => scrollTo(0, 0), 0));

// Botones de la ventana
document.getElementById('min').onclick = () => win.classList.toggle('min');
document.getElementById('max').onclick = () => document.body.classList.toggle('max');
document.getElementById('close').onclick = () => location.hash = 'inicio';

// Carrusel del webcómic: agrega aquí más páginas
const paginas = ['webcomic-1.png', 'webcomic-2.png', 'webcomic-3.png'];
let pagina = 0;
const marco = document.querySelector('.comic');
document.querySelectorAll('.arrow').forEach(b => b.onclick = () => {
  pagina = (pagina + Number(b.dataset.d) + paginas.length) % paginas.length;
  marco.dataset.f = paginas[pagina];
  const img = new Image();
  img.alt = 'Adelanto del webcómic, página ' + (pagina + 1);
  img.onerror = () => img.remove();
  img.src = 'img/' + paginas[pagina];
  marco.replaceChildren(img);
});
// Vista ampliada de imágenes
const visor = document.createElement('dialog');
visor.className = 'visor';
visor.innerHTML = '<button aria-label="Cerrar">X</button><img alt="">';
document.body.append(visor);
const grande = visor.querySelector('img');

const ampliables = ['ilustracion', 'editorial', 'marca']
  .map(id => `section[data-id="${id}"] .ph img`)
  .join(',');

document.querySelectorAll(ampliables).forEach(img => {
  img.tabIndex = 0;
  img.style.cursor = 'zoom-in';
  const abrir = () => {
    grande.src = img.src;
    grande.alt = img.alt;
    visor.showModal();
  };
  img.addEventListener('click', abrir);
  img.addEventListener('keydown', e => { if (e.key === 'Enter') abrir(); });
});

visor.addEventListener('click', () => visor.close());
addEventListener('hashchange', () => visor.close());
// Vista ampliada del webcómic
marco.tabIndex = 0;
marco.style.cursor = 'zoom-in';

function ampliarComic() {
  const img = marco.querySelector('img');
  if (!img) return;
  grande.src = img.src;
  grande.alt = img.alt;
  visor.showModal();
}

marco.addEventListener('click', ampliarComic);
marco.addEventListener('keydown', e => {
  if (e.key === 'Enter') ampliarComic();
});
// Cintas continuas (inicio y editorial)
const cintaRevistas = document.querySelector('.revistas .cinta');
const revistas = Array.from({ length: 9 }, (_, i) => `img/revista-${i + 1}.png`);

[...revistas, ...revistas].forEach(ruta => {
  const img = new Image();
  img.src = ruta;
  img.alt = 'Proyecto editorial';
  cintaRevistas.append(img);
});

document.querySelectorAll('.gifs').forEach(contenedor => {
  const cinta = contenedor.querySelector('.cinta');
  let ultima = '';

  function armar() {
    const unicas = new Map();
    [...cinta.children].forEach(img => {
      const ruta = img.getAttribute('src');
      if (!unicas.has(ruta)) unicas.set(ruta, img);
    });
    const originales = [...unicas.values()];
    if (!contenedor.clientWidth || !originales.every(img => img.complete)) return;

    const buenas = originales.filter(img => img.naturalWidth);
    const ancho = buenas.reduce((total, img) =>
      total + img.offsetWidth + parseFloat(getComputedStyle(img).marginRight), 0);
    const clave = `${contenedor.clientWidth}-${ancho}`;
    if (!ancho || clave === ultima) return;
    ultima = clave;

    const veces = Math.ceil(contenedor.clientWidth / ancho);
    const mitad = Array(veces).fill(buenas).flat();
    cinta.replaceChildren(...[...mitad, ...mitad].map(img => img.cloneNode()));

    const velocidad = Math.max(100, contenedor.clientWidth / 8);
    cinta.style.animationDuration = `${ancho * veces / velocidad}s`;
  }

  new ResizeObserver(armar).observe(contenedor);
  contenedor.addEventListener('load', armar, true);
});

// Vista ampliada en la cinta editorial
cintaRevistas.addEventListener('click', e => {
  if (e.target.tagName !== 'IMG') return;
  grande.src = e.target.src;
  grande.alt = e.target.alt;
  visor.showModal();
});
// Una imagen a la vez, con flechas
const numeradas = (nombre, desde, hasta) =>
  Array.from({ length: hasta - desde + 1 }, (_, i) => `${nombre}-${desde + i}.png`);

const listas = {
  ilustracion: ['ocs.png', 'personajes.png', 'backgrounds.png',
    'ilustraciones.png', ...numeradas('ilustracion', 1, 6)],
  marca: numeradas('marca', 1, 6)
};

document.querySelectorAll('.pasador').forEach(caja => {
  const fotos = listas[caja.dataset.lista];
  let posicion = 0;
  const img = new Image();

  function mostrarFoto(paso) {
    posicion = (posicion + paso + fotos.length) % fotos.length;
    img.src = `img/${fotos[posicion]}`;
    img.alt = fotos[posicion];
  }

  function crearFlecha(texto, paso, nombre) {
    const boton = document.createElement('button');
    boton.className = 'flecha';
    boton.textContent = texto;
    boton.ariaLabel = nombre;
    boton.onclick = () => mostrarFoto(paso);
    return boton;
  }

  img.onclick = () => {
    grande.src = img.src;
    grande.alt = img.alt;
    visor.showModal();
  };

  caja.append(crearFlecha('◀', -1, 'Anterior'), img, crearFlecha('▶', 1, 'Siguiente'));
  mostrarFoto(0);
});