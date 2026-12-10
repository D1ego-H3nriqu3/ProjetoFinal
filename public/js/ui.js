// Componentes visuais reutilizáveis.
import { h, icone } from "./dom.js";
import { iniciais, rotuloCategoria } from "./formatar.js";

// --- Mensagem para mostrar depois de trocar de página (ex.: "Currículo salvo") ---------
let pendente = null;
export const flash = {
  definir(tipo, mensagem, titulo) { pendente = { tipo, mensagem, titulo }; },
  consumir() { const f = pendente; pendente = null; return f; },
};

const ICONE_AVISO = { info: "info", sucesso: "check-circulo", atencao: "alerta", erro: "alerta" };

export function aviso({ tipo = "info", titulo, mensagem, itens, fechavel = false, aoFechar }) {
  const el = h("div", { class: `aviso aviso--${tipo}` },
    icone(ICONE_AVISO[tipo]),
    h("div", { class: "aviso__corpo" },
      titulo ? h("p", { class: "aviso__titulo" }, titulo) : null,
      mensagem ? h("p", {}, mensagem) : null,
      itens?.length ? h("ul", {}, itens.map((i) => h("li", {}, i))) : null),
    fechavel
      ? h("button", { type: "button", class: "botao botao--discreto botao--pequeno aviso__fechar", onclick: () => { el.remove(); aoFechar?.(); } },
          icone("x"), h("span", { class: "sr-only" }, "Fechar aviso"))
      : null);
  return el;
}

export function selo({ tipo = "info", rotulo, icone: nomeIcone }) {
  return h("span", { class: `selo aviso--${tipo}` }, nomeIcone ? icone(nomeIcone) : null, rotulo);
}

export function carregando(texto = "Carregando…") {
  return h("div", { class: "carregando", role: "status" }, h("span", { class: "giro", "aria-hidden": "true" }), texto);
}

export function estadoVazio({ titulo, texto, acoes = [], icone: nomeIcone = "pasta" }) {
  return h("div", { class: "vazio" },
    icone(nomeIcone),
    h("h2", {}, titulo),
    texto ? h("p", {}, texto) : null,
    acoes.length ? h("div", { class: "agrupar" }, acoes) : null);
}

export function cabecalhoPagina({ titulo, descricao, acoes = [], voltar }) {
  return h("div", { class: "cabecalho-pagina" },
    voltar ? h("p", { class: "migalha" }, h("a", { href: voltar.href }, icone("seta-esquerda"), voltar.texto)) : null,
    h("div", { class: "cabecalho-pagina__linha" },
      h("div", {}, h("h1", { tabindex: "-1" }, titulo), descricao ? h("p", {}, descricao) : null),
      acoes.length ? h("div", { class: "agrupar acoes-pagina" }, acoes) : null));
}

export function botaoLink(href, texto, { variante = "", icone: nomeIcone, extra = "" } = {}) {
  return h("a", { href, class: `botao ${variante ? "botao--" + variante : ""} ${extra}`.trim() }, nomeIcone ? icone(nomeIcone) : null, texto);
}

export function botao(texto, aoClicar, { variante = "", icone: nomeIcone, extra = "", tipo = "button" } = {}) {
  return h("button", { type: tipo, class: `botao ${variante ? "botao--" + variante : ""} ${extra}`.trim(), onclick: aoClicar },
    nomeIcone ? icone(nomeIcone) : null, texto);
}

// Bloqueia cliques repetidos enquanto uma ação demora (sem usar "disabled", que tira o foco do botão).
export async function comOcupado(btn, textoOcupado, acao) {
  if (btn.getAttribute("aria-disabled") === "true") return;
  const original = [...btn.childNodes];
  btn.setAttribute("aria-disabled", "true");
  btn.replaceChildren(textoOcupado);
  try { return await acao(); }
  finally { btn.removeAttribute("aria-disabled"); btn.replaceChildren(...original); }
}

// --- Confirmação antes de ações sem volta ---------------------------------------------
export function confirmar({ titulo, mensagem, confirmarTexto = "Confirmar", cancelarTexto = "Cancelar", perigo = false }) {
  return new Promise((resolve) => {
    let resultado = false;
    const d = h("dialog", { "aria-labelledby": "titulo-conf", "aria-describedby": "msg-conf" },
      h("div", { class: "dialogo" },
        h("div", { class: "dialogo__topo" }, h("h2", { id: "titulo-conf" }, titulo)),
        h("div", { class: "dialogo__corpo" }, h("p", { id: "msg-conf" }, mensagem)),
        h("div", { class: "dialogo__rodape" },
          // O foco começa em "Cancelar": a ação segura é a padrão.
          h("button", { type: "button", class: "botao botao--secundario", autofocus: true, onclick: () => d.close() }, cancelarTexto),
          h("button", { type: "button", class: `botao ${perigo ? "botao--perigo" : ""}`, onclick: () => { resultado = true; d.close(); } }, confirmarTexto))));
    d.addEventListener("close", () => { d.remove(); resolve(resultado); });
    document.body.append(d);
    d.showModal();
  });
}

// --- Cartão do candidato -----------------------------------------------------------------
export function cartaoCandidato({ nome, vaga, categoria, formacao, exemplo = false }) {
  return h("article", { class: "cartao", "aria-label": exemplo ? undefined : `Cartão de ${nome}` },
    h("span", { class: "cartao__fenda", "aria-hidden": "true" }),
    h("div", { class: "cartao__faixa" }, h("span", {}, "Cartão do candidato"), icone("maleta")),
    h("div", { class: "cartao__corpo" },
      h("div", { class: "cartao__avatar", "aria-hidden": "true" }, iniciais(nome)),
      h("p", { class: "cartao__nome" }, nome),
      h("dl", {},
        h("div", {}, h("dt", {}, "Área"), h("dd", {}, vaga)),
        h("div", {}, h("dt", {}, "Categoria"), h("dd", {}, rotuloCategoria(categoria))),
        formacao ? h("div", {}, h("dt", {}, "Formação"), h("dd", {}, formacao)) : null)),
    exemplo ? h("span", { class: "cartao__exemplo" }, "Exemplo") : null);
}

export function tabelaRolavel(rotulo, tabela) {
  return h("div", { class: "tabela-rolagem", role: "region", "aria-label": rotulo, tabindex: "0" }, tabela);
}

// --- Avisos depois de uma ação na própria página (ex.: "PDF baixado") ----------------------------
import { anunciar } from "./a11y.js";
import { salvarArquivo } from "./api.js";

export function mostrarAviso(tipo, mensagem, titulo) {
  const area = document.querySelector("#conteudo [data-avisos]");
  if (area) {
    area.replaceChildren(aviso({ tipo, titulo, mensagem, fechavel: true }));
    area.scrollIntoView({ block: "nearest" });
  }
  anunciar(mensagem, { urgente: tipo === "erro" });
}

// Pede o PDF ao back-end e entrega como download.
export async function baixarPdf(btn, obterBlob, nomeArquivo) {
  await comOcupado(btn, "Gerando PDF…", async () => {
    try {
      salvarArquivo(await obterBlob(), nomeArquivo);
      mostrarAviso("sucesso", "PDF gerado. O download deve começar em instantes.");
    } catch (erro) {
      if (erro.tipo === "sessao") return;
      mostrarAviso("erro", erro.mensagens?.join(" ") || "Não foi possível gerar o PDF.", "Não foi possível gerar o PDF");
    }
  });
}
