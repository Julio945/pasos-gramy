(function () {
  const formatCOP = (n) => "$" + n.toLocaleString("es-CO");

  // ---------- Menú móvil ----------
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.getElementById("menu");
  toggle.addEventListener("click", () => {
    const abierto = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(abierto));
  });
  nav.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    })
  );

  // ---------- Catálogo ----------
  const lista = document.getElementById("lista-productos");
  let productos = [];

  function pintarProductos(categoria) {
    const filtrados = categoria === "Todos"
      ? productos
      : productos.filter((p) => p.categoria === categoria);
    lista.innerHTML = "";
    filtrados.forEach((p) => {
      const tallas = Object.entries(p.stock);
      const disponibles = tallas.filter(([, u]) => u > 0).map(([t]) => t);
      const card = document.createElement("article");
      card.className = "product-card";
      card.innerHTML = `
        <span class="tag">${p.categoria}</span>
        <h3></h3>
        <p class="muted small"></p>
        <p class="price">${formatCOP(p.precio)} COP</p>
        <p class="small"><strong>Tallas disponibles:</strong> ${disponibles.length ? disponibles.join(", ") : "Agotado"}</p>
        <p class="small muted">Código ${p.id} · Color ${p.color}</p>`;
      card.querySelector("h3").textContent = p.nombre;
      card.querySelector("p.muted.small").textContent = p.descripcion;
      lista.appendChild(card);
    });
    if (!filtrados.length) lista.innerHTML = '<p class="muted">No hay productos en esta categoría.</p>';
  }

  document.querySelectorAll(".filter").forEach((btn) =>
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      pintarProductos(btn.dataset.cat);
    })
  );

  fetch("data/catalogo.json")
    .then((r) => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    })
    .then((data) => {
      productos = data.productos;
      pintarProductos("Todos");
    })
    .catch(() => {
      lista.innerHTML = '<p class="muted">No pudimos cargar el catálogo. Intenta de nuevo más tarde.</p>';
    });

  // ---------- Chat ----------
  const form = document.getElementById("chat-form");
  const input = document.getElementById("chat-input");
  const mensajes = document.getElementById("chat-mensajes");
  const sesionId = sessionStorage.getItem("gramy-sesion") || crypto.randomUUID();
  sessionStorage.setItem("gramy-sesion", sesionId);

  function agregarMensaje(texto, autor) {
    const div = document.createElement("div");
    div.className = "msg " + autor;
    div.textContent = texto;
    mensajes.appendChild(div);
    mensajes.scrollTop = mensajes.scrollHeight;
    return div;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const texto = input.value.trim();
    if (!texto) return;
    agregarMensaje(texto, "user");
    input.value = "";
    const espera = agregarMensaje("Escribiendo...", "bot pending");

    const url = window.GRAMY_CONFIG && window.GRAMY_CONFIG.N8N_CHAT_WEBHOOK_URL;
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mensaje: texto, sesion: sesionId }),
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      espera.classList.remove("pending");
      espera.textContent = data.respuesta || "No recibí una respuesta. Intenta de nuevo.";
    } catch (err) {
      espera.classList.remove("pending");
      espera.textContent = "Lo siento, el asistente no está disponible en este momento. Puedes escribirnos a hola@pasosgramy.co.";
    }
  });
})();
