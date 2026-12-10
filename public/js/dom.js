// Ajudantes de DOM. Todo texto entra como textContent (nunca innerHTML), o que evita XSS
// com dados vindos do back-end (nomes, respostas, perguntas...).

export function h(tag, attrs = {}, ...filhos) {
  const el = document.createElement(tag);
  for (const [chave, valor] of Object.entries(attrs || {})) {
    if (valor === false || valor == null) continue;
    if (chave === "class") el.className = valor;
    else if (chave === "dataset") Object.assign(el.dataset, valor);
    else if (chave.startsWith("on") && typeof valor === "function") el.addEventListener(chave.slice(2).toLowerCase(), valor);
    else if (chave === "value" || chave === "checked" || chave === "selected") el[chave] = valor;
    else if (valor === true) el.setAttribute(chave, "");
    else el.setAttribute(chave, String(valor));
  }
  anexar(el, filhos);
  return el;
}

export function anexar(el, filhos) {
  for (const f of filhos.flat(Infinity)) {
    if (f == null || f === false) continue;
    el.append(f instanceof Node ? f : document.createTextNode(String(f)));
  }
  return el;
}

// --- Ícones (SVG próprios, 24x24, traço) -------------------------------------
// O conteúdo abaixo é estático e escrito por nós; nada vindo do usuário entra aqui.
const ICONES = {
  casa: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  usuario: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',
  arquivo: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  "check-circulo": '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
  alerta: '<path d="M12 3.5l9.5 16.5h-19z"/><path d="M12 10v4.5"/><path d="M12 17.4v.2"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><path d="M12 7.4v.2"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  olho: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  "olho-cortado": '<path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0112 5c6.4 0 10 7 10 7a17 17 0 01-3.2 4.1M6.3 6.6A17 17 0 002 12s3.6 7 10 7a9.6 9.6 0 004.1-.9"/><path d="M9.9 9.9a3 3 0 004.2 4.2"/>',
  baixar: '<path d="M12 3v12"/><path d="M7 10.5l5 5 5-5"/><path d="M5 20h14"/>',
  editar: '<path d="M4 20l1-4 11-11 3 3L8 19z"/><path d="M14 7l3 3"/>',
  lixeira: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v5M14 11v5"/>',
  mais: '<path d="M12 5v14M5 12h14"/>',
  "seta-esquerda": '<path d="M11 6l-6 6 6 6"/><path d="M5 12h14"/>',
  "seta-direita": '<path d="M13 6l6 6-6 6"/><path d="M19 12H5"/>',
  acessibilidade: '<circle cx="12" cy="4.5" r="2"/><path d="M4 8.5l8 1.5 8-1.5"/><path d="M12 10v4.5"/><path d="M12 14.5l-3.5 6.5M12 14.5l3.5 6.5"/>',
  sair: '<path d="M10 4H5v16h5"/><path d="M16 8l4 4-4 4"/><path d="M20 12H9"/>',
  maleta: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3"/><path d="M3 13h18"/>',
  escudo: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  codigo: '<path d="M8 8l-4 4 4 4"/><path d="M16 8l4 4-4 4"/><path d="M14 5l-4 14"/>',
  quadro: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16"/><path d="M6 8h.01M12 8h.01M18 8h.01"/>',
  pessoas: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.8-5.5 6.5-5.5s6.5 1.9 6.5 5.5"/><path d="M16 4.7a3.5 3.5 0 010 6.6M18 14.8c2.2.6 3.5 2.2 3.5 5.2"/>',
  teclado: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
  contraste: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 010 18z" fill="currentColor"/>',
  texto: '<path d="M4 19l5-14 5 14"/><path d="M5.8 14h6.4"/><path d="M16 19l3-8 3 8M16.8 17h4.4" transform="translate(-1 0)"/>',
  relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pasta: '<path d="M3 6a1 1 0 011-1h5l2 2h9a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1z"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
};

export function icone(nome) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.innerHTML = ICONES[nome] || ICONES.info;
  return svg;
}

// Logotipo: dois elos que se encaixam (o "vínculo").
export function logotipo() {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 40 40");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.innerHTML =
    '<rect x="2" y="9" width="22" height="22" rx="11" fill="none" stroke="var(--c-decor-1)" stroke-width="4.5"/>' +
    '<rect x="16" y="9" width="22" height="22" rx="11" fill="none" stroke="var(--c-decor-3)" stroke-width="4.5"/>' +
    '<path d="M16.3 12.1a11 11 0 010 15.8" fill="none" stroke="var(--c-decor-3)" stroke-width="4.5" stroke-linecap="round"/>';
  return svg;
}
