// Roteador por hash (#/rota). Em cada troca de página: atualiza o título da aba, leva o foco
// ao título principal (h1) e controla quem pode entrar (visitante, candidato, recrutador).
import { h } from "./dom.js";
import { CONFIG } from "./config.js";
import { sessao } from "./sessao.js";
import { flash, aviso, carregando, botao, botaoLink } from "./ui.js";
import { anunciar } from "./a11y.js";

const rotas = [];
let contador = 0;
let ultimaRota = null;
let primeiraPagina = true;   // no carregamento inicial o foco fica no começo do documento (links de pulo primeiro)

// acesso: "publico" | "visitante" (só sem login) | "logado" | "candidato" | "admin"
export function registrar(padrao, visao, { acesso = "publico" } = {}) {
  const nomes = [];
  const re = new RegExp("^" + padrao.replace(/:([a-zA-Z]+)/g, (_, n) => { nomes.push(n); return "([^/]+)"; }) + "/?$");
  rotas.push({ padrao, re, nomes, visao, acesso });
}

export function caminhoAtual() {
  const hash = location.hash || "#/";
  const [caminho, consulta = ""] = hash.slice(1).split("?");
  return { caminho: caminho || "/", consulta: new URLSearchParams(consulta) };
}

export function irPara(destino, { substituir = false } = {}) {
  if (substituir) location.replace(destino); else location.hash = destino.replace(/^#/, "");
}

const conteudo = () => document.getElementById("conteudo");

function tituloDaAba(titulo) { return `${titulo} — ${CONFIG.nomeDoSite}`; }

function liberado(acesso) {
  const u = sessao.usuario();
  switch (acesso) {
    case "publico": return { ok: true };
    case "visitante": return u ? { ok: false, destino: "#/painel" } : { ok: true };
    case "logado": return u ? { ok: true } : { ok: false, destino: null };
    case "candidato": return !u ? { ok: false, destino: null } : u.cargo === "user" ? { ok: true } : { ok: false, destino: "#/painel", msg: "Esta página é exclusiva para candidatos." };
    case "admin": return !u ? { ok: false, destino: null } : u.cargo === "admin" ? { ok: true } : { ok: false, destino: "#/painel", msg: "Esta página é exclusiva para recrutadores." };
    default: return { ok: true };
  }
}

export async function renderizar({ recarga = false } = {}) {
  const minha = ++contador;
  const { caminho, consulta } = caminhoAtual();
  const rota = rotas.find((r) => r.re.test(caminho));
  const main = conteudo();

  if (!rota) {
    const { visaoNaoEncontrada } = await import("./views/simples.js");
    return montar(await visaoNaoEncontrada(), minha, recarga);
  }

  const permissao = liberado(rota.acesso);
  if (!permissao.ok) {
    if (permissao.destino) {
      if (permissao.msg) flash.definir("atencao", permissao.msg);
      return irPara(permissao.destino, { substituir: true });
    }
    flash.definir("info", "Entre na sua conta para continuar.");
    return irPara(`#/entrar?retorno=${encodeURIComponent(location.hash)}`, { substituir: true });
  }

  const valores = Object.fromEntries(rota.nomes.map((n, i) => [n, decodeURIComponent(rota.re.exec(caminho)[i + 1])]));
  ultimaRota = caminho;

  document.title = tituloDaAba("Carregando…");
  main.setAttribute("aria-busy", "true");
  main.replaceChildren(h("div", { class: "contenedor pagina" }, carregando()));

  try {
    const resultado = await rota.visao({ params: valores, consulta, caminho });
    if (minha !== contador) return;           // o usuário já foi para outra página
    montar(resultado, minha, recarga);
  } catch (erro) {
    if (minha !== contador || erro.tipo === "sessao") return;
    montar({
      titulo: "Algo deu errado",
      el: h("div", { class: "contenedor pagina pagina--estreita" },
        h("h1", { tabindex: "-1" }, "Não foi possível carregar esta página"),
        aviso({ tipo: "erro", titulo: "O que aconteceu", mensagem: erro.mensagens?.join(" ") || "Ocorreu um erro inesperado." }),
        h("div", { class: "agrupar", style: "margin-top:1.5rem" },
          botao("Tentar de novo", () => renderizar({ recarga: true })),
          botaoLink("#/", "Ir para o início", { variante: "secundario" }))),
    }, minha, recarga);
  }
}

function montar({ titulo, el }, minha, recarga) {
  const main = conteudo();
  document.title = tituloDaAba(titulo);

  const mensagem = flash.consumir();
  if (mensagem) {
    const area = el.querySelector("[data-avisos]") || (() => {
      const a = h("div", { class: "avisos", "data-avisos": "" });
      (el.querySelector(".cabecalho-pagina, h1")?.closest(".cabecalho-pagina") || el.querySelector("h1"))?.after(a);
      return a;
    })();
    area.append(aviso({ tipo: mensagem.tipo, titulo: mensagem.titulo, mensagem: mensagem.mensagem }));
    anunciar(mensagem.mensagem, { urgente: mensagem.tipo === "erro" });
  }

  main.replaceChildren(el);
  main.removeAttribute("aria-busy");
  window.dispatchEvent(new CustomEvent("rota:mudou", { detail: { caminho: ultimaRota } }));

  const h1 = el.querySelector("h1") || main.querySelector("h1");
  if (h1) {
    h1.setAttribute("tabindex", "-1");
    if (!primeiraPagina) h1.focus({ preventScroll: true });   // troca de página: leva o foco ao título
  }
  primeiraPagina = false;
  if (!recarga) window.scrollTo(0, 0);
}

export function iniciarRoteador() {
  window.addEventListener("hashchange", () => {
    if (!location.hash.startsWith("#/") && location.hash !== "") return;   // ignora âncoras de outras bibliotecas
    renderizar();
  });
  renderizar();
}
