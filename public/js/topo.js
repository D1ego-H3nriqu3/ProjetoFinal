// Topo (cabeçalho com navegação) e rodapé.
import { h, icone, logotipo } from "./dom.js";
import { CONFIG } from "./config.js";
import { sessao } from "./sessao.js";
import { caminhoAtual, irPara } from "./router.js";
import { abrirPainelAcessibilidade, anunciar } from "./a11y.js";
import { flash } from "./ui.js";
import { primeiroNome } from "./formatar.js";

function itensDoMenu() {
  const u = sessao.usuario();
  if (!u) return [{ href: "#/", texto: "Início", base: "/" }];
  if (u.cargo === "admin") {
    return [
      { href: "#/painel", texto: "Painel", base: "/painel" },
      { href: "#/curriculos", texto: "Candidatos", base: "/curriculos" },
      { href: "#/entrevistas", texto: "Entrevistas", base: "/entrevistas" },
      { href: "#/respostas", texto: "Respostas", base: "/respostas" },
    ];
  }
  return [
    { href: "#/painel", texto: "Painel", base: "/painel" },
    { href: "#/curriculos", texto: "Meus currículos", base: "/curriculos", tambem: ["/entrevista", "/responder"] },
    { href: "#/respostas", texto: "Meus resultados", base: "/respostas" },
  ];
}

function ehAtual(item, caminho) {
  if (item.base === "/") return caminho === "/";
  const bases = [item.base, ...(item.tambem || [])];
  return bases.some((b) => caminho === b || caminho.startsWith(b + "/"));
}

export function renderizarTopo() {
  const topo = document.getElementById("topo");
  const { caminho } = caminhoAtual();
  const u = sessao.usuario();

  const menuId = "menu-principal";
  const botaoMenu = h("button", {
    type: "button", class: "botao botao--secundario menu-botao", "aria-expanded": "false", "aria-controls": menuId,
    onclick: () => {
      const abrir = botaoMenu.getAttribute("aria-expanded") !== "true";
      botaoMenu.setAttribute("aria-expanded", String(abrir));
      nav.dataset.aberto = String(abrir);
    },
  }, icone("menu"), "Menu");

  const nav = h("nav", { id: menuId, class: "menu-principal", "aria-label": "Principal", "data-aberto": "false" },
    h("ul", {}, itensDoMenu().map((i) =>
      h("li", {}, h("a", { href: i.href, "aria-current": ehAtual(i, caminho) ? "page" : undefined }, i.texto)))));
  // Esc fecha o menu aberto, esteja o foco no botão ou dentro da lista
  topo.onkeydown = (e) => {
    if (e.key === "Escape" && botaoMenu.getAttribute("aria-expanded") === "true") {
      botaoMenu.click(); botaoMenu.focus();
    }
  };

  const acoes = h("div", { class: "topo__acoes" },
    h("button", { type: "button", class: "botao botao--secundario botao--pequeno", onclick: abrirPainelAcessibilidade },
      icone("acessibilidade"), "Acessibilidade"),
    u
      ? [
          h("p", { class: "usuario-topo", title: u.nome }, `Olá, ${primeiroNome(u.nome)}`),
          h("button", {
            type: "button", class: "botao botao--discreto botao--pequeno",
            onclick: () => { sessao.encerrar(); flash.definir("sucesso", "Você saiu da sua conta."); irPara("#/"); },
          }, icone("sair"), "Sair"),
        ]
      : [
          h("a", { href: "#/entrar", class: "botao botao--secundario botao--pequeno" }, "Entrar"),
          h("a", { href: "#/cadastro", class: "botao botao--pequeno" }, "Criar conta"),
        ]);

  topo.replaceChildren(h("div", { class: "contenedor topo__interno" },
    h("a", { href: u ? "#/painel" : "#/", class: "marca" }, logotipo(), CONFIG.nomeDoSite),
    botaoMenu, nav, acoes));
}

export function renderizarRodape() {
  document.getElementById("rodape").replaceChildren(h("div", { class: "contenedor rodape__grade" },
    h("p", {}, `${CONFIG.nomeDoSite}: currículo e entrevista online, feito para ser usado por todas as pessoas, com teclado, leitor de tela, voz ou mouse.`),
    h("nav", { "aria-label": "Rodapé" }, h("ul", {},
      h("li", {}, h("a", { href: "#/acessibilidade" }, "Declaração de acessibilidade")),
      h("li", {}, h("a", { href: "#/" }, "Início"))))));
}

// Avisa a pessoa antes da sessão vencer (WCAG 2.2.1) e, no vencimento, leva para o login.
let temporizadores = [];
export function vigiarSessao() {
  temporizadores.forEach(clearTimeout);
  temporizadores = [];
  const u = sessao.usuario();
  if (!u?.exp) return;
  const restante = u.exp * 1000 - Date.now();
  const aviso = restante - 2 * 60 * 1000;
  if (aviso > 0) temporizadores.push(setTimeout(() => anunciar("Sua sessão termina em 2 minutos. Termine o que está fazendo; depois será preciso entrar de novo.", { urgente: true }), aviso));
  temporizadores.push(setTimeout(() => {
    if (!sessao.estaLogado()) { flash.definir("atencao", "Sua sessão expirou. Entre novamente para continuar."); irPara("#/entrar"); }
  }, Math.max(restante, 0) + 500));
}
