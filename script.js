// Interactividad general (Menú y Footer)
const scrollTopBtn = document.getElementById('scroll-top-btn');
const currentYearSpan = document.getElementById('current-year');

// Año actual dinámico
currentYearSpan.textContent = new Date().getFullYear();

// Botón Volver Arriba
scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// Consumo de Pokeapi.
const pokemonContainer = document.getElementById('pokemon-container');
const statusMessage = document.getElementById('status-message');
const regionSelect = document.getElementById('region-select');

// Consultar PokéAPI por desplazamiento.
async function fetchPokemonList(offset = 0, limit = 9) {
  statusMessage.textContent = 'Buscando Pokémon en la PokéAPI...';
  statusMessage.style.color = '#facc15';
  pokemonContainer.innerHTML = '';

  try {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon?offset=${offset}&limit=${limit}`);

    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`);
    }

    const data = await response.json();

    // Obtenemos el detalle individual de cada Pokémon en paralelo
    const detailedPromises = data.results.map(async (pokemon) => {
      const detailRes = await fetch(pokemon.url);
      if (!detailRes.ok) throw new Error('Error al obtener detalles');
      return detailRes.json();
    });

    const pokemonDetails = await Promise.all(detailedPromises);

    statusMessage.textContent = '';
    renderPokemonCards(pokemonDetails);

  } catch (error) {
    console.error('Error al consumir PokéAPI:', error);
    statusMessage.textContent = 'No se pudieron cargar los datos. Verifica tu conexión.';
    statusMessage.style.color = '#fca5a5';
  }
}

// Función reutilizable para construir tarjetas en el DOM mediante un bucle
function renderPokemonCards(pokemonList) {
  pokemonList.forEach(pokemon => {
    const card = document.createElement('article');
    card.classList.add('poke-card');

    // Imagen oficial de alta calidad
    const imageUrl = pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default;

    // Generamos etiquetas para los tipos
    const typesHtml = pokemon.types
      .map(t => `<span class="badge">${t.type.name}</span>`)
      .join('');

    card.innerHTML = `
      <span class="poke-id">#${String(pokemon.id).padStart(3, '0')}</span>
      <img src="${imageUrl}" alt="${pokemon.name}" loading="lazy">
      <h3>${pokemon.name}</h3>
      <div>${typesHtml}</div>
      <div class="poke-stats">
        <span><strong>Altura:</strong> ${pokemon.height / 10} m</span>
        <span><strong>Peso:</strong> ${pokemon.weight / 10} kg</span>
      </div>
    `;

    pokemonContainer.appendChild(card);
  });
}

// Evento para cambiar de generación dinámicamente
regionSelect.addEventListener('change', (e) => {
  fetchPokemonList(Number(e.target.value), 9);
});

// Carga inicial (Kanto)
fetchPokemonList(0, 9);

// Validación de formularios con condicionales.
const form = document.getElementById('trainer-form');
const nombreInput = document.getElementById('nombre');
const emailInput = document.getElementById('email');
const errorNombre = document.getElementById('error-nombre');
const errorEmail = document.getElementById('error-email');
const formFeedback = document.getElementById('form-feedback');

form.addEventListener('submit', (e) => {
  e.preventDefault();

  let esValido = true;
  errorNombre.textContent = '';
  errorEmail.textContent = '';
  formFeedback.textContent = '';

  const nombreValor = nombreInput.value.trim();
  const emailValor = emailInput.value.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Validación obligatoria: Nombre
  if (nombreValor === '') {
    errorNombre.textContent = 'El nombre de entrenador es obligatorio.';
    esValido = false;
  } else if (nombreValor.length < 3) {
    errorNombre.textContent = 'El nombre debe tener al menos 3 caracteres.';
    esValido = false;
  }

  // Validación obligatoria y formato: Correo
  if (emailValor === '') {
    errorEmail.textContent = 'El correo electrónico es obligatorio.';
    esValido = false;
  } else if (!emailRegex.test(emailValor)) {
    errorEmail.textContent = 'Ingresa un correo válido (ejemplo: ash@kanto.com).';
    esValido = false;
  }

  // Confirmación
  if (esValido) {
    formFeedback.textContent = `¡Bienvenido, entrenador ${nombreValor}! Tu registro fue exitoso.`;
    formFeedback.style.color = '#4ade80';
    form.reset();
  }
});