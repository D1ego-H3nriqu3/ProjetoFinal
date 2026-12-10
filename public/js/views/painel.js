// Painel inicial: um para candidato e outro para recrutador.
import { h, icone } from "../dom.js";
import { api } from "../api.js";
import { sessao } from "../sessao.js";
import { historico } from "../store.js";
import { VAGAS, CATEGORIAS } from "../dominio.js";
import { primeiroNome, rotuloCategoria, plural } from "../formatar.js";
import { cartaoCandidato, estadoVazio, botaoLink, cabecalhoPagina, aviso } from "../ui.js";

export const doUsuario = (curriculos, email) => curriculos.filter((c) => String(c.email).toLowerCase() === email);

export async function visaoPainel() {
  return sessao.ehAdmin() ? painelRecrutador() : painelCandidato();
}

// --- Candidato -------------------------------------------------------------------------------
async function painelCandidato() {
  const u = sessao.usuario();
  const meus = doUsuario(await api.listarCurriculos(), u.email)
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  const enviadas = historico.listar(u.email);
  const atual = meus[0];

  const temCurriculo = meus.length > 0;
  const temEntrevista = enviadas.length > 0;
  const etapa = (feito, atualEtapa, texto, href) => {
    const estado = feito ? "Concluído" : atualEtapa ? "Próximo passo" : "Pendente";
    return h("li", { "aria-current": atualEtapa ? "step" : undefined },
      icone(feito ? "check-circulo" : atualEtapa ? "seta-direita" : "relogio"),
      href && !feito ? h("a", { href }, texto) : h("span", {}, texto),
      h("span", { class: "etapas__estado" }, estado));
  };

  const proximo = !temCurriculo
    ? { texto: "Cadastrar meu currículo", href: "#/curriculos/novo", icone: "mais" }
    : !temEntrevista
      ? { texto: "Fazer a entrevista", href: `#/entrevista/${atual._id}`, icone: "chat" }
      : { texto: "Ver meus resultados", href: "#/respostas", icone: "check-circulo" };

  const el = h("div", { class: "contenedor pagina" },
    cabecalhoPagina({ titulo: `Olá, ${primeiroNome(u.nome)}`, descricao: "Veja onde você está e qual é o próximo passo." }),
    h("div", { class: "avisos", "data-avisos": "" }),
    h("div", { class: "grade-painel" },
      h("section", { "aria-labelledby": "t-cartao" },
        h("h2", { id: "t-cartao" }, temCurriculo ? "Seu cartão de candidato" : "Seu currículo"),
        temCurriculo
          ? h("div", { class: "pilha" },
              cartaoCandidato({ nome: atual.nome, vaga: atual.vaga, categoria: atual.categoria, formacao: atual.formacao }),
              h("div", { class: "agrupar" },
                botaoLink(`#/curriculos/${atual._id}`, "Abrir currículo", { variante: "secundario", extra: "botao--pequeno" }),
                meus.length > 1 ? botaoLink("#/curriculos", `Ver todos (${meus.length})`, { variante: "discreto", extra: "botao--pequeno" }) : null))
          : estadoVazio({ titulo: "Você ainda não tem currículo", texto: "Leva poucos minutos e é o primeiro passo para fazer a entrevista.", acoes: [botaoLink("#/curriculos/novo", "Cadastrar currículo", { icone: "mais" })], icone: "arquivo" })),

      h("section", { "aria-labelledby": "t-caminho" },
        h("h2", { id: "t-caminho" }, "Seu caminho"),
        h("ol", { class: "etapas" },
          etapa(temCurriculo, !temCurriculo, "Cadastrar o currículo", "#/curriculos/novo"),
          etapa(temEntrevista, temCurriculo && !temEntrevista, "Responder à entrevista da área", temCurriculo ? `#/entrevista/${atual._id}` : null)),
        h("div", { class: "agrupar", style: "margin-top:1.25rem" },
          botaoLink(proximo.href, proximo.texto, { icone: proximo.icone, extra: "botao--grande" })),
        temEntrevista
          ? h("p", { style: "margin-top:1rem" }, plural(enviadas.length, "entrevista enviada", "entrevistas enviadas"), " neste navegador. ", h("a", { href: "#/respostas" }, "Ver resultados"))
          : null)));
  return { titulo: "Meu painel", el };
}

// --- Recrutador ------------------------------------------------------------------------------
function barras(itens, total) {
  return h("ul", { class: "barras" }, itens.map(({ rotulo, valor }) =>
    h("li", {},
      h("div", { class: "barras__linha" }, h("span", {}, rotulo), h("span", {}, String(valor))),
      h("div", { class: "barras__trilho", "aria-hidden": "true" }, h("div", { class: "barras__preenchido", style: `width:${total ? Math.round((valor / total) * 100) : 0}%` })))));
}

async function painelRecrutador() {
  const u = sessao.usuario();
  const [curriculos, entrevistas, respostas] = await Promise.all([api.listarCurriculos(), api.listarEntrevistas(), api.listarRespostas()]);

  const porVaga = VAGAS.map((v) => ({ rotulo: v.valor, valor: curriculos.filter((c) => c.vaga === v.valor).length }));
  const porCategoria = CATEGORIAS.map((c) => ({ rotulo: c, valor: curriculos.filter((x) => rotuloCategoria(x.categoria) === c).length }));
  const semEntrevista = VAGAS.filter((v) => !entrevistas.some((e) => e.vagaAplicada === v.valor));

  const el = h("div", { class: "contenedor pagina" },
    cabecalhoPagina({
      titulo: "Painel de seleção", descricao: `Olá, ${primeiroNome(u.nome)}. Este é o resumo do processo seletivo.`,
      acoes: [botaoLink("#/entrevistas/nova", "Nova entrevista", { icone: "mais" })],
    }),
    h("div", { class: "avisos", "data-avisos": "" }),
    semEntrevista.length
      ? h("div", { style: "margin-bottom:1.5rem" }, aviso({
          tipo: "atencao", titulo: "Áreas sem entrevista",
          mensagem: `Quem escolher ${semEntrevista.length === 1 ? "esta área" : "estas áreas"} não consegue responder a entrevista: ${semEntrevista.map((v) => v.valor).join(", ")}.`,
        }), h("p", { style: "margin-top:.5rem" }, h("a", { href: "#/entrevistas/nova" }, "Criar entrevista agora")))
      : null,
    h("dl", { class: "numeros" },
      h("div", {}, h("dt", {}, "Currículos recebidos"), h("dd", {}, String(curriculos.length))),
      h("div", {}, h("dt", {}, "Entrevistas cadastradas"), h("dd", {}, String(entrevistas.length))),
      h("div", {}, h("dt", {}, "Respostas enviadas"), h("dd", {}, String(respostas.length)))),
    h("div", { class: "grade-painel" },
      h("section", { class: "painel", "aria-labelledby": "t-vaga" }, h("h2", { id: "t-vaga" }, "Candidatos por área"), barras(porVaga, curriculos.length)),
      h("section", { class: "painel", "aria-labelledby": "t-cat" }, h("h2", { id: "t-cat" }, "Candidatos por categoria"), barras(porCategoria, curriculos.length))),
    h("div", { class: "agrupar", style: "margin-top:2rem" },
      botaoLink("#/curriculos", "Ver candidatos", { variante: "secundario", icone: "pessoas" }),
      botaoLink("#/respostas", "Ver respostas", { variante: "secundario", icone: "chat" }),
      botaoLink("#/entrevistas", "Gerenciar entrevistas", { variante: "secundario", icone: "arquivo" })));
  return { titulo: "Painel de seleção", el };
}
