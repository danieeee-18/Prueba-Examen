document.addEventListener("DOMContentLoaded", function () {

  // Mapa
  const map = L.map('map').setView([36.7213, -4.4217], 16);

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  }).addTo(map);

  // Favoritos (LocalStorage)
  const FAVORITOS_KEY = 'monumentos-favoritos';

  function getFavoritos() {
    return JSON.parse(localStorage.getItem(FAVORITOS_KEY)) || [];
  }

  function toggleFavorito(nombre) {
    let favs = getFavoritos();
    if (favs.includes(nombre)) {
      favs = favs.filter(f => f !== nombre);
    } else {
      favs.push(nombre);
    }
    localStorage.setItem(FAVORITOS_KEY, JSON.stringify(favs));
  }

  function actualizarBotonesFavoritos() {
    const favs = getFavoritos();
    document.querySelectorAll('.btn-favorito').forEach(btn => {
      const nombre = btn.dataset.nombre;
      btn.textContent = favs.includes(nombre) ? '♥' : '♡';
      btn.classList.toggle('activo', favs.includes(nombre));
    });
  }

  actualizarBotonesFavoritos();

  document.querySelectorAll('.btn-favorito').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFavorito(btn.dataset.nombre);
      actualizarBotonesFavoritos();
    });
  });

  // Modal de detalle con SweetAlert2
  function mostrarDetalle(nombre, direccion, descripcion) {
    Swal.fire({
      title: nombre,
      html: `<p><strong>Dirección:</strong> ${direccion}</p><p style="text-align:left; font-size:0.9rem;">${descripcion}</p>`,
      icon: 'info',
      confirmButtonText: 'OK',
      confirmButtonColor: '#0d6efd'
    });
  }

  // Click en lista (SSR)
  document.querySelectorAll('.monumento-item').forEach(item => {
    item.addEventListener('click', () => {
      const lat = parseFloat(item.dataset.lat);
      const lng = parseFloat(item.dataset.lng);
      map.flyTo([lat, lng], 19);
      mostrarDetalle(item.dataset.nombre, item.dataset.direccion, item.dataset.descripcion);
    });
  });

  // Cargar marcadores con Fetch y caché en LocalStorage
  const CACHE_KEY = 'monumentos-cache';

  async function cargarMarcadores() {
    try {
      let datos = JSON.parse(localStorage.getItem(CACHE_KEY));

      if (!datos) {
        const res = await fetch('/api/monumentos');
        datos = await res.json();
        localStorage.setItem(CACHE_KEY, JSON.stringify(datos));
      }

      datos.forEach(m => {
        const lat = m.geometry.coordinates[1];
        const lng = m.geometry.coordinates[0];
        const nombre = m.properties.NOMBRE;
        const direccion = m.properties.DIRECCION || '';
        const descripcion = m.properties.DESCRIPCION || '';

        const marker = L.marker([lat, lng]).addTo(map);

        marker.on('click', () => {
          map.flyTo([lat, lng], 19);
          mostrarDetalle(nombre, direccion, descripcion);
        });
      });

    } catch (err) {
      console.error('Error al cargar marcadores:', err);
    }
  }

  cargarMarcadores();

});
