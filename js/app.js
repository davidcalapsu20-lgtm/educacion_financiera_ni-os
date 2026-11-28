/* Guardianes del Dinero – lógica del curso (JavaScript puro, sin servidor) */

/* ===== CONFIGURACIÓN: pega aquí el enlace de un foro real (Padlet, Google Forms, etc.) ===== */
const FORO_URL = ""; // PENDIENTE: pegar enlace del foro. Si se deja vacío, las respuestas solo se guardan en este navegador.

const $ = (s, r = document) => r.querySelector(s);
const pesos = n => "$" + n.toLocaleString("es-CO");
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem("gd_" + k)) ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("gd_" + k, JSON.stringify(v)); } catch (e) {} }
};

/* ===== Progreso (monedas) ===== */
const prog = store.get("prog", {});
function pintarProgreso() {
  ["1", "2", "3"].forEach(k => $("#c" + k).classList.toggle("on", !!prog[k]));
  document.querySelectorAll(".done").forEach(b => {
    const ok = prog[b.dataset.done]; b.classList.toggle("ok", ok);
    b.textContent = ok ? "¡Módulo " + b.dataset.done + " completado!" : "Terminé el Módulo " + b.dataset.done;
  });
}
document.querySelectorAll(".done").forEach(b => b.onclick = () => {
  prog[b.dataset.done] = !prog[b.dataset.done]; store.set("prog", prog); pintarProgreso();
});

/* ===== Foros (guardado local + enlace opcional a foro real) ===== */
document.querySelectorAll(".forum").forEach(f => {
  const k = "foro_" + f.dataset.key, id = "t_" + f.dataset.key;
  f.innerHTML = `<label for="${id}">${f.dataset.q}</label><textarea id="${id}" placeholder="Escribe aquí con tus propias palabras…"></textarea><small></small>`;
  const t = $("textarea", f), s = $("small", f);
  t.value = store.get(k, "");
  if (t.value) s.textContent = "Respuesta guardada en este dispositivo.";
  t.oninput = () => { store.set(k, t.value); s.textContent = "Guardado en este dispositivo."; };
  if (FORO_URL && f.dataset.key.startsWith("f1")) s.insertAdjacentHTML("afterend", ` <a target="_blank" rel="noopener" href="${FORO_URL}">Participar en el foro con tus compañeros</a>`);
});

/* ===== Vamos de compras ===== */
(() => {
  const prods = [["Manzana", 2000], ["Jugo", 3000], ["Cuaderno", 4000], ["Galletas", 2500], ["Lápiz", 1500]], tope = 10000;
  const el = $("#store"); let sel = new Set();
  el.innerHTML = `<p><b>Tu dinero: ${pesos(tope)}</b></p><div id="lista"></div><p class="total" id="tot" aria-live="polite"></p><button class="btn ghost" id="vac">Empezar de nuevo</button>`;
  prods.forEach(([n, p], i) => {
    const b = document.createElement("button"); b.className = "opt"; b.setAttribute("aria-pressed", "false");
    b.innerHTML = `<span>${n}</span><b>${pesos(p)}</b>`;
    b.onclick = () => { sel.has(i) ? sel.delete(i) : sel.add(i); b.setAttribute("aria-pressed", sel.has(i)); calc(); };
    $("#lista", el).append(b);
  });
  function calc() {
    const t = [...sel].reduce((a, i) => a + prods[i][1], 0), r = tope - t, tot = $("#tot", el);
    tot.classList.toggle("over", r < 0);
    tot.textContent = r < 0 ? `Gastas ${pesos(t)}: te pasas por ${pesos(-r)}. Quita algo.` : `Gastas ${pesos(t)} y te sobran ${pesos(r)}.`;
  }
  $("#vac", el).onclick = () => { sel.clear(); el.querySelectorAll(".opt").forEach(b => b.setAttribute("aria-pressed", "false")); calc(); };
  calc();
})();

/* ===== Planificador de $20.000 ===== */
(() => {
  const T = 20000, el = $("#planner"), campos = [["gastar", "Para gastar"], ["ahorrar", "Para ahorrar"], ["meta", "Para mi meta"]];
  const v = store.get("plan", { gastar: 8000, ahorrar: 6000, meta: 6000 });
  el.innerHTML = campos.map(([k, n]) => `<label for="p_${k}">${n} <span id="o_${k}"></span></label><input type="range" id="p_${k}" min="0" max="${T}" step="500">`).join("") +
    `<p class="total" id="ptot" aria-live="polite"></p><label for="meta_txt">Mi meta es…</label><input id="meta_txt" type="text" style="width:100%;padding:.5rem;border:2px solid #b6c4d8;border-radius:10px;font:inherit" placeholder="Ej.: una bicicleta">`;
  const mt = $("#meta_txt", el); mt.value = store.get("meta", ""); mt.oninput = () => store.set("meta", mt.value);
  function pintar() {
    let s = 0; campos.forEach(([k]) => { $("#p_" + k, el).value = v[k]; $("#o_" + k, el).textContent = pesos(v[k]); s += v[k]; });
    const r = T - s, t = $("#ptot", el); t.classList.toggle("over", r < 0);
    t.textContent = r === 0 ? "¡Perfecto! Repartiste todo tu dinero." : r > 0 ? `Todavía te quedan ${pesos(r)} por repartir.` : `Te pasaste por ${pesos(-r)}.`;
    store.set("plan", v);
  }
  campos.forEach(([k]) => $("#p_" + k, el).oninput = e => { v[k] = +e.target.value; pintar(); });
  pintar();
})();

/* ===== Quiz final (REVISAR: preguntas propuestas, el Word no las incluía) ===== */
(() => {
  const Q = [
    ["¿Para qué sirve el dinero?", ["Para comprar productos y pagar servicios", "Solo para guardarlo en un cajón", "Para nada importante"], 0],
    ["¿Por qué el dinero tiene valor?", ["Porque es de colores", "Porque las personas lo aceptamos para intercambiarlo", "Porque pesa mucho"], 1],
    ["¿Cuál de estos billetes representa más dinero?", ["$2.000", "$50.000", "Todos valen igual"], 1],
    ["¿Qué significa ahorrar?", ["Gastar todo de una vez", "Guardar una parte del dinero para usarlo después", "Prestar todo mi dinero"], 1],
    ["Ahorrar nos ayuda a…", ["Cumplir nuestros sueños y metas", "Comprar sin pensar", "Perder el dinero"], 0],
    ["Planificar nuestro dinero es…", ["Decidir con anticipación cómo lo vamos a usar", "Gastarlo apenas lo recibimos", "Esconderlo y olvidarlo"], 0],
    ["Recibes $10.000 y guardas $3.000. ¿Cuánto te queda para usar?", ["$3.000", "$7.000", "$13.000"], 1],
    ["Un buen Guardián del Dinero…", ["Reconoce su valor, lo cuida y toma buenas decisiones", "Gasta en todo lo que ve", "Nunca ahorra"], 0]
  ];
  const el = $("#quiz"); let i = 0, pts = 0;
  function ver() {
    if (i >= Q.length) {
      const ok = pts >= Math.ceil(Q.length * .7);
      if (ok) { prog["3"] = true; store.set("prog", prog); pintarProgreso(); }
      el.innerHTML = `<p class="total">Puntaje: ${pts} de ${Q.length}</p>` + (ok ? `<div class="badge">★ ¡Eres un Guardián del Dinero! ★</div>` : `<p>¡Casi! Repasa los módulos y vuelve a intentarlo.</p>`) + `<p><button class="btn" id="re">Intentar de nuevo</button></p>`;
      $("#re", el).onclick = () => { i = 0; pts = 0; ver(); }; return;
    }
    const [q, o, c] = Q[i];
    el.innerHTML = `<p class="msg">Pregunta ${i + 1} de ${Q.length}</p><h3 style="margin-top:0">${q}</h3><div></div><p class="msg" aria-live="polite" id="fb"></p>`;
    o.forEach((t, j) => {
      const b = document.createElement("button"); b.className = "opt"; b.textContent = t;
      b.onclick = () => {
        el.querySelectorAll(".opt").forEach((x, k) => { x.disabled = true; x.classList.toggle("ok", k === c); });
        if (j === c) { pts++; $("#fb", el).textContent = "¡Correcto!"; } else { b.classList.add("bad"); $("#fb", el).textContent = "No es esa. La respuesta correcta está en verde."; }
        const n = document.createElement("button"); n.className = "btn"; n.textContent = i + 1 < Q.length ? "Siguiente pregunta" : "Ver mi resultado";
        n.onclick = () => { i++; ver(); }; el.append(n); n.focus();
      };
      $("div", el).append(b);
    });
  }
  ver();
})();

pintarProgreso();
