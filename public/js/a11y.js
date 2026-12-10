// Recursos de acessibilidade: anúncios para leitores de tela, painel de preferências e VLibras.
import { h, icone } from "./dom.js";
import { prefs } from "./store.js";
import { CONFIG } from "./config.js";

// --- Anúncios para leitores de tela -------------------------------------------
export function anunciar(mensagem, { urgente = false } = {}) {
  const regiao = document.getElementById(urgente ? "anuncio-urgente" : "anuncio-educado");
  if (!regiao) return;
  regiao.textContent = "";
  // Pequena pausa para que o mesmo texto seja anunciado de novo se repetir.
  setTimeout(() => { regiao.textContent = mensagem; }, 60);
}

// --- Links de pulo ----------------------------------------------------------------
// O site usa "#/rota" na barra de endereço, então os links de pulo movem o foco por script.
export function ligarLinksDePulo() {
  document.getElementById("links-pulo").addEventListener("click", (e) => {
    const link = e.target.closest("a[data-alvo]");
    if (!link) return;
    e.preventDefault();
    const alvo = document.getElementById(link.dataset.alvo);
    if (!alvo) return;
    if (!alvo.hasAttribute("tabindex") && !/^(A|BUTTON|INPUT)$/.test(alvo.tagName)) alvo.setAttribute("tabindex", "-1");
    const primeiro = alvo.matches("nav") ? alvo.querySelector("a, button") : alvo;
    primeiro.focus();
    primeiro.scrollIntoView({ block: "start" });
  });
}

// Links dentro da página (ex.: "ir para o campo com erro") sem mexer no "#/rota".
export function irParaElemento(el) {
  if (!el) return;
  el.scrollIntoView({ block: "center" });
  el.focus({ preventScroll: true });
}

// --- Preferências -----------------------------------------------------------------
const TAMANHOS = [
  { valor: "100", rotulo: "Padrão" },
  { valor: "112", rotulo: "Grande" },
  { valor: "125", rotulo: "Maior" },
  { valor: "150", rotulo: "Máximo" },
];
const TEMAS = [
  { valor: "auto", rotulo: "Automático", ajuda: "Segue o claro ou escuro do seu aparelho." },
  { valor: "claro", rotulo: "Claro" },
  { valor: "escuro", rotulo: "Escuro" },
  { valor: "contraste", rotulo: "Alto contraste", ajuda: "Cores com contraste máximo e bordas reforçadas." },
];

export function aplicarPreferencias(p = prefs.ler()) {
  const r = document.documentElement;
  r.dataset.tema = p.tema || "auto";
  if (p.tamanho && p.tamanho !== "100") r.dataset.tamanho = p.tamanho; else delete r.dataset.tamanho;
  if (p.espacamento) r.dataset.espacamento = "amplo"; else delete r.dataset.espacamento;
  if (p.fonte) r.dataset.fonte = "legivel"; else delete r.dataset.fonte;
  if (p.movimento) r.dataset.movimento = "reduzido"; else delete r.dataset.movimento;
}

let dialogo = null;

function construirPainel() {
  const atual = prefs.ler();
  const mudar = (parcial) => {
    const novo = { ...prefs.ler(), ...parcial };
    prefs.salvar(novo);
    aplicarPreferencias(novo);
  };

  const grupoRadio = (nome, legenda, opcoes, valorAtual) =>
    h("fieldset", { class: "grupo" },
      h("legend", {}, legenda),
      h("div", { class: "opcoes-linha" },
        opcoes.map((o) =>
          h("label", { class: "opcao" },
            h("input", {
              type: "radio", name: nome, value: o.valor, checked: valorAtual === o.valor,
              onchange: () => mudar({ [nome]: o.valor }),
            }),
            h("span", { class: "opcao__texto" }, h("strong", {}, o.rotulo), o.ajuda ? h("small", {}, o.ajuda) : null),
          ))));

  const interruptor = (chave, texto, ajuda, marcado) =>
    h("label", { class: "interruptor" },
      h("input", { type: "checkbox", checked: marcado, onchange: (e) => mudar({ [chave]: e.target.checked }) }),
      h("span", { class: "opcao__texto" }, h("strong", {}, texto), h("small", {}, ajuda)));

  const reduzidoPeloSistema = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const fechar = h("button", { type: "button", class: "botao botao--discreto botao--pequeno", onclick: () => dialogo.close() },
    icone("x"), "Fechar");

  const restaurar = h("button", {
    type: "button", class: "botao botao--secundario",
    onclick: () => { prefs.limpar(); aplicarPreferencias({}); dialogo.close(); dialogo.remove(); dialogo = null; anunciar("Preferências restauradas para o padrão."); },
  }, "Restaurar padrão");

  const d = h("dialog", { "aria-labelledby": "titulo-a11y" },
    h("div", { class: "dialogo" },
      h("div", { class: "dialogo__topo" }, h("h2", { id: "titulo-a11y" }, "Preferências de acessibilidade"), fechar),
      h("div", { class: "dialogo__corpo" },
        h("p", { class: "texto-suave" }, "As mudanças valem na hora e ficam salvas neste navegador."),
        grupoRadio("tamanho", "Tamanho do texto", TAMANHOS, atual.tamanho || "100"),
        grupoRadio("tema", "Cores", TEMAS, atual.tema || "auto"),
        h("fieldset", { class: "grupo" },
          h("legend", {}, "Leitura e movimento"),
          interruptor("espacamento", "Mais espaço entre letras, palavras e linhas", "Ajuda a ler textos longos.", !!atual.espacamento),
          interruptor("fonte", "Fonte de leitura facilitada", "Letras mais abertas e fáceis de distinguir.", !!atual.fonte),
          interruptor("movimento", "Reduzir animações", reduzidoPeloSistema ? "Já ativo, porque o seu aparelho pede menos movimento." : "Remove movimentos e transições.", !!atual.movimento || reduzidoPeloSistema),
        ),
      ),
      h("div", { class: "dialogo__rodape" }, restaurar, h("button", { type: "button", class: "botao", onclick: () => dialogo.close() }, "Concluir")),
    ));
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });   // clique no fundo fecha
  d.addEventListener("close", () => { /* o foco volta sozinho ao botão que abriu */ });
  return d;
}

export function abrirPainelAcessibilidade() {
  if (!dialogo) { dialogo = construirPainel(); document.body.append(dialogo); }
  if (!dialogo.open) dialogo.showModal();
}

// --- VLibras (tradutor de Libras do governo federal) ----------------------------------
export function carregarVLibras() {
  if (!CONFIG.usarVLibras || document.querySelector("[vw]")) return;
  const caixa = h("div", { vw: "", class: "enabled" },
    h("div", { "vw-access-button": "", class: "active" }),
    h("div", { "vw-plugin-wrapper": "" }, h("div", { class: "vw-plugin-top-wrapper" })));
  document.body.append(caixa);
  const script = h("script", { src: "https://vlibras.gov.br/app/vlibras-plugin.js", async: true });
  script.addEventListener("load", () => { try { new window.VLibras.Widget("https://vlibras.gov.br/app"); } catch { /* o site segue funcionando */ } });
  script.addEventListener("error", () => caixa.remove());   // sem internet: remove o botão
  document.body.append(script);
}
