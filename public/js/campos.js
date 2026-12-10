// Campos de formulário acessíveis: rótulo visível, ajuda e erro ligados ao campo (aria-describedby),
// resumo de erros com links, e bloqueio de envio duplicado.
import { h, icone } from "./dom.js";
import { anunciar, irParaElemento } from "./a11y.js";
import { comOcupado } from "./ui.js";

let sequencia = 0;
const novoId = (prefixo) => `${prefixo}-${++sequencia}`;

function marcador(obrigatorio, { oculto = true } = {}) {
  return obrigatorio
    ? h("span", { class: "campo__obrigatorio", "aria-hidden": oculto ? "true" : undefined }, " (obrigatório)")
    : h("span", { class: "campo__obrigatorio" }, " (opcional)");
}

// Monta o invólucro comum: rótulo, controle, ajuda e mensagem de erro.
function montar({ id, rotulo, obrigatorio, ajuda, controle, envoltorio, antes, depois, semMarcador }) {
  const idAjuda = ajuda ? `${id}-ajuda` : null;
  const idErro = `${id}-erro`;
  const erroEl = h("p", { class: "campo__erro", id: idErro, hidden: true });
  const el = h("div", { class: "campo" },
    h("label", { class: "campo__rotulo", for: id }, rotulo, semMarcador ? null : marcador(obrigatorio)),
    ajuda ? h("p", { class: "campo__ajuda", id: idAjuda }, ajuda) : null,
    antes, envoltorio || controle, depois, erroEl);

  const descricao = (comErro) => [idAjuda, comErro ? idErro : null].filter(Boolean).join(" ");
  if (idAjuda) controle.setAttribute("aria-describedby", descricao(false));

  return {
    el, controle, id,
    mostrarErro(msg) {
      erroEl.replaceChildren(icone("alerta"), h("span", {}, msg));
      erroEl.hidden = false;
      el.classList.add("campo--erro");
      controle.setAttribute("aria-invalid", "true");
      controle.setAttribute("aria-describedby", descricao(true));
    },
    limparErro() {
      erroEl.hidden = true; erroEl.replaceChildren();
      el.classList.remove("campo--erro");
      controle.removeAttribute("aria-invalid");
      if (idAjuda) controle.setAttribute("aria-describedby", descricao(false)); else controle.removeAttribute("aria-describedby");
    },
    foco() { irParaElemento(controle); },
  };
}

function aoDigitar(campo) {
  campo.controle.addEventListener("input", () => { if (campo.el.classList.contains("campo--erro")) campo.limparErro(); });
}

function ligarValidacao(campo, { nome, rotulo, obrigatorio, validar, msgObrigatorio }) {
  campo.nome = nome;
  campo.rotulo = rotulo;
  campo.validar = () => {
    const v = campo.obter();
    if (obrigatorio && !String(v).trim()) return msgObrigatorio || `Preencha o campo “${rotulo}”.`;
    if (String(v).trim() && validar) return validar(v);
    return null;
  };
  aoDigitar(campo);
  return campo;
}

export function campoTexto({ nome, rotulo, tipo = "text", valor = "", obrigatorio = true, ajuda, autocomplete, maxlength, inputmode, min, max, validar }) {
  const id = novoId(nome);
  const controle = h("input", {
    class: "campo__controle", id, name: nome, type: tipo, value: valor,
    required: obrigatorio, autocomplete, maxlength, inputmode, min, max,
    spellcheck: tipo === "email" ? "false" : undefined,
    autocapitalize: tipo === "email" ? "none" : undefined,
  });
  const campo = montar({ id, rotulo, obrigatorio, ajuda, controle });
  campo.obter = () => controle.value;
  campo.definir = (v) => { controle.value = v; };
  return ligarValidacao(campo, { nome, rotulo, obrigatorio, validar });
}

export function campoSenha({ nome = "senha", rotulo = "Senha", ajuda, autocomplete = "current-password", validar }) {
  const id = novoId(nome);
  const controle = h("input", { class: "campo__controle", id, name: nome, type: "password", required: true, autocomplete });
  const alternar = h("button", {
    type: "button", class: "botao botao--secundario botao--pequeno", "aria-pressed": "false",
    onclick: () => {
      const mostrar = controle.type === "password";
      controle.type = mostrar ? "text" : "password";
      alternar.setAttribute("aria-pressed", String(mostrar));
      alternar.replaceChildren(icone(mostrar ? "olho-cortado" : "olho"), "Mostrar senha");
    },
  }, icone("olho"), "Mostrar senha");
  const linha = h("div", { class: "campo__senha" }, controle, alternar);
  const campo = montar({ id, rotulo, obrigatorio: true, ajuda, controle, envoltorio: linha });
  campo.obter = () => controle.value;
  return ligarValidacao(campo, { nome, rotulo, obrigatorio: true, validar });
}

export function campoArea({ nome, rotulo, rotuloTexto, valor = "", obrigatorio = true, ajuda, maxlength, linhas = 5, idFixo, semMarcador = false, msgObrigatorio }) {
  const id = idFixo || novoId(nome);
  const controle = h("textarea", { class: "campo__controle", id, name: nome, required: obrigatorio, maxlength, rows: linhas }, valor);
  const contador = h("p", { class: "campo__contador", "aria-hidden": "true" });
  const aviso = h("span", { class: "sr-only", role: "status" });
  const atualizar = () => {
    const n = controle.value.length;
    contador.textContent = `${n} de ${maxlength} caracteres`;
    const restam = maxlength - n;
    if ([20, 10, 0].includes(restam)) aviso.textContent = restam === 0 ? "Limite de caracteres atingido." : `Restam ${restam} caracteres.`;
  };
  controle.addEventListener("input", atualizar);
  atualizar();
  const campo = montar({ id, rotulo, obrigatorio, ajuda, controle, depois: [contador, aviso], semMarcador });
  campo.obter = () => controle.value;
  campo.definir = (v) => { controle.value = v; atualizar(); };
  campo.atualizarContador = atualizar;
  return ligarValidacao(campo, { nome, rotulo: rotuloTexto || rotulo, obrigatorio, msgObrigatorio, validar: (v) => (v.length > maxlength ? `Use no máximo ${maxlength} caracteres.` : null) });
}

export function campoSelect({ nome, rotulo, opcoes, valor = "", obrigatorio = true, ajuda, vazio = "Selecione uma opção", autocomplete }) {
  const id = novoId(nome);
  const lista = opcoes.map((o) => (typeof o === "string" ? { valor: o, rotulo: o } : o));
  const controle = h("select", { class: "campo__controle", id, name: nome, required: obrigatorio, autocomplete },
    h("option", { value: "" }, vazio),
    lista.map((o) => h("option", { value: o.valor, selected: o.valor === valor }, o.rotulo)));
  const campo = montar({ id, rotulo, obrigatorio, ajuda, controle });
  campo.obter = () => controle.value;
  campo.definir = (v) => { controle.value = v; };
  return ligarValidacao(campo, { nome, rotulo, obrigatorio, validar: (v) => (lista.some((o) => o.valor === v) ? null : `Escolha uma opção válida em “${rotulo}”.`) });
}

// Grupo de botões de opção (radio) dentro de um fieldset com legenda.
export function campoRadio({ nome, legenda, opcoes, valor = "", obrigatorio = true, ajuda, linha = false }) {
  const idBase = novoId(nome);
  const idAjuda = ajuda ? `${idBase}-ajuda` : null;
  const idErro = `${idBase}-erro`;
  const erroEl = h("p", { class: "campo__erro", id: idErro, hidden: true });
  const radios = [];
  const lista = h("div", { class: linha ? "opcoes-linha" : "pilha", style: linha ? undefined : "--esp:.6rem" },
    opcoes.map((o, i) => {
      const input = h("input", { type: "radio", name: idBase, value: o.valor, id: `${idBase}-${i}`, checked: o.valor === valor, required: obrigatorio && i === 0 });
      radios.push(input);
      return h("label", { class: "opcao", for: `${idBase}-${i}` }, input,
        h("span", { class: "opcao__texto" }, h("strong", {}, o.rotulo), o.descricao ? h("small", {}, o.descricao) : null));
    }));
  const fieldset = h("fieldset", { class: "grupo", "aria-describedby": idAjuda || undefined },
    h("legend", {}, legenda, marcador(obrigatorio, { oculto: false })),
    ajuda ? h("p", { class: "campo__ajuda", id: idAjuda }, ajuda) : null, lista, erroEl);

  const campo = {
    el: fieldset, nome, rotulo: legenda, id: radios[0].id, controle: radios[0],
    obter: () => radios.find((r) => r.checked)?.value || "",
    mostrarErro(msg) {
      erroEl.replaceChildren(icone("alerta"), h("span", {}, msg)); erroEl.hidden = false;
      fieldset.setAttribute("aria-describedby", [idAjuda, idErro].filter(Boolean).join(" "));
    },
    limparErro() {
      erroEl.hidden = true; erroEl.replaceChildren();
      if (idAjuda) fieldset.setAttribute("aria-describedby", idAjuda); else fieldset.removeAttribute("aria-describedby");
    },
    foco() { irParaElemento(radios.find((r) => r.checked) || radios[0]); },
    validar: () => (obrigatorio && !campo.obter() ? `Escolha uma opção em “${legenda}”.` : null),
  };
  radios.forEach((r) => r.addEventListener("change", () => campo.limparErro()));
  return campo;
}

// --- Resumo de erros + envio ---------------------------------------------------------------
export function ligarFormulario({ form, campos, botaoEnviar, textoOcupado = "Enviando…", aoEnviar, antesDeEnviar }) {
  form.noValidate = true;   // as mensagens são nossas (mais claras e acessíveis que as do navegador)
  const resumo = h("div", { class: "resumo-erros", tabindex: "-1", hidden: true, "aria-labelledby": `${novoId("resumo")}` });
  form.prepend(resumo);

  const mostrarResumo = (titulo, itens) => {
    const idTitulo = resumo.getAttribute("aria-labelledby");
    resumo.replaceChildren(
      h("h2", { id: idTitulo }, icone("alerta"), titulo),
      h("ul", {}, itens.map((i) => h("li", {}, i))));
    resumo.hidden = false;
    resumo.scrollIntoView({ block: "center" });
    resumo.focus({ preventScroll: true });
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (botaoEnviar.getAttribute("aria-disabled") === "true") return;
    resumo.hidden = true;

    const problemas = [];
    for (const c of campos) {
      c.limparErro();
      const msg = c.validar();
      if (msg) { c.mostrarErro(msg); problemas.push({ campo: c, msg }); }
    }
    if (problemas.length) {
      const n = problemas.length;
      mostrarResumo(n === 1 ? "Corrija 1 campo para continuar" : `Corrija ${n} campos para continuar`,
        problemas.map(({ campo, msg }) =>
          h("a", { href: `#${campo.id}`, onclick: (ev) => { ev.preventDefault(); campo.foco(); } }, msg)));
      return;
    }

    if (antesDeEnviar && !(await antesDeEnviar())) return;

    anunciar(textoOcupado);
    try {
      await comOcupado(botaoEnviar, textoOcupado, () => aoEnviar());
    } catch (erro) {
      const mensagens = erro.mensagens || ["Algo deu errado. Tente de novo em instantes."];
      mostrarResumo("Não foi possível concluir", mensagens);
    }
  });
  return { mostrarResumo };
}
