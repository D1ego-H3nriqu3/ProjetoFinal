// Respostas: lista (recrutador vê todas; candidato vê as que enviou neste navegador) e detalhe.
import { h } from "../dom.js";
import { api } from "../api.js";
import { sessao } from "../sessao.js";
import { historico } from "../store.js";
import { VAGAS, NUMS_COMPORTAMENTAIS, NUMS_TECNICAS } from "../dominio.js";
import { dataHora, limparRetorno, statusDoRetorno, plural } from "../formatar.js";
import { campoSelect } from "../campos.js";
import { cabecalhoPagina, botaoLink, botao, estadoVazio, selo, tabelaRolavel, baixarPdf, aviso } from "../ui.js";
import { anunciar } from "../a11y.js";

export async function visaoListaRespostas() {
  return sessao.ehAdmin() ? listaRecrutador() : listaCandidato();
}

function listaCandidato() {
  const u = sessao.usuario();
  const lista = historico.listar(u.email);
  const el = h("div", { class: "contenedor pagina" },
    cabecalhoPagina({ titulo: "Meus resultados", descricao: lista.length ? plural(lista.length, "entrevista enviada", "entrevistas enviadas") + " neste navegador." : "Aqui aparecem as entrevistas que você enviar." }),
    h("div", { class: "avisos", "data-avisos": "" }),
    lista.length
      ? [h("ul", { class: "itens" }, lista.map((i) =>
          h("li", { class: "item" },
            h("div", {}, h("h2", {}, `Entrevista de ${i.vaga}`), h("p", {}, `Enviada em ${dataHora(i.data)}`)),
            botaoLink(`#/respostas/${i.id}`, "Ver retorno", { variante: "secundario", extra: "botao--pequeno" })))),
         h("p", { class: "texto-suave", style: "margin-top:1.5rem" }, "Este histórico fica salvo só neste navegador. Para ver um resultado em outro aparelho, peça à equipe de seleção.")]
      : estadoVazio({ titulo: "Nenhuma entrevista enviada ainda", texto: "Depois que você responder a uma entrevista, o resultado fica guardado aqui.", acoes: [botaoLink("#/curriculos", "Ir para meus currículos")], icone: "chat" }));
  return { titulo: "Meus resultados", el };
}

async function listaRecrutador() {
  const [respostas, entrevistas] = await Promise.all([api.listarRespostas(), api.listarEntrevistas()]);
  const vagaDe = Object.fromEntries(entrevistas.map((e) => [e._id, e.vagaAplicada]));
  const lista = respostas.map((r) => ({ ...r, vaga: vagaDe[r.idEntrevista] || "Entrevista removida" }))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const filtroVaga = campoSelect({ nome: "vaga", rotulo: "Filtrar por área", opcoes: VAGAS.map((v) => v.valor), obrigatorio: false, vazio: "Todas as áreas" });
  const corpo = h("tbody");
  const contagem = h("p", { class: "texto-suave", role: "status" });

  const filtrar = () => {
    const v = filtroVaga.obter();
    const res = lista.filter((r) => !v || r.vaga === v);
    corpo.replaceChildren(...res.map((r) => {
      const st = statusDoRetorno(r.analise);
      return h("tr", {},
        h("th", { scope: "row" }, dataHora(r.createdAt)),
        h("td", {}, r.vaga),
        h("td", {}, selo({ tipo: st.tipo, rotulo: st.rotulo, icone: st.icone })),
        h("td", { class: "acoes" }, botaoLink(`#/respostas/${r._id}`, h("span", {}, "Ver ", h("span", { class: "sr-only" }, `respostas de ${dataHora(r.createdAt)}`)), { variante: "secundario", extra: "botao--pequeno" })));
    }));
    contagem.textContent = res.length ? `${plural(res.length, "resposta", "respostas")}.` : "Nenhuma resposta encontrada para esse filtro.";
  };
  filtroVaga.controle.addEventListener("change", () => { filtrar(); anunciar(contagem.textContent); });
  filtrar();

  const tabela = h("table", { class: "tabela" },
    h("caption", { class: "sr-only" }, "Respostas enviadas, da mais recente para a mais antiga"),
    h("thead", {}, h("tr", {}, ["Enviada em", "Área", "Retorno automático", "Ações"].map((t) => h("th", { scope: "col" }, t)))),
    corpo);

  const el = h("div", { class: "contenedor pagina" },
    cabecalhoPagina({ titulo: "Respostas recebidas", descricao: "Entrevistas respondidas pelos candidatos." }),
    h("div", { class: "avisos", "data-avisos": "" }),
    lista.length
      ? [h("div", { class: "filtros" }, filtroVaga.el), contagem, tabelaRolavel("Tabela de respostas", tabela)]
      : estadoVazio({ titulo: "Nenhuma resposta ainda", texto: "Quando alguém responder a uma entrevista, ela aparece aqui.", icone: "chat" }));
  return { titulo: "Respostas recebidas", el };
}

// --- Detalhe -------------------------------------------------------------------------------------------
export async function visaoDetalheResposta({ params }) {
  const resposta = await api.obterResposta(params.id);
  let entrevista = null;
  try { entrevista = await api.obterEntrevista(resposta.idEntrevista); } catch (e) { if (e.tipo === "sessao") throw e; }

  const vaga = entrevista?.vagaAplicada || "Entrevista removida";
  const retorno = limparRetorno(resposta.analise);
  const st = statusDoRetorno(retorno);

  const pergunta = (n) => (n <= 5 ? entrevista?.softSkills?.[`pergunta${n}`] : entrevista?.hardSkills?.[`pergunta${n}`]) || "Pergunta não disponível (a entrevista foi alterada ou removida).";
  const resp = (n) => (n <= 5 ? resposta.softSkills?.[`resposta${n}`] : resposta.hardSkills?.[`resposta${n}`]) || "Sem resposta.";
  const bloco = (titulo, id, nums) => h("section", { class: "pilha", "aria-labelledby": id },
    h("h2", { id }, titulo),
    h("dl", { class: "qa" }, nums.map((n) => h("div", {}, h("dt", {}, h("span", {}, `Pergunta ${n}`), pergunta(n)), h("dd", {}, resp(n))))));

  const botaoPdf = botao("Baixar PDF", () => baixarPdf(botaoPdf, () => api.pdfRespostas(resposta._id), "entrevista.pdf"), { variante: "secundario", icone: "baixar" });

  const el = h("div", { class: "contenedor pagina" },
    cabecalhoPagina({
      titulo: `Entrevista de ${vaga}`, descricao: `Enviada em ${dataHora(resposta.createdAt)}`,
      voltar: { href: "#/respostas", texto: sessao.ehAdmin() ? "Voltar às respostas" : "Voltar aos meus resultados" }, acoes: [botaoPdf],
    }),
    h("div", { class: "avisos", "data-avisos": "" }),
    h("section", { class: "painel", "aria-labelledby": "t-retorno", style: "margin-bottom:2.5rem" },
      h("h2", { id: "t-retorno" }, "Retorno"),
      selo({ tipo: st.tipo, rotulo: st.rotulo, icone: st.icone }),
      h("p", { class: "retorno" }, retorno || "Sem retorno registrado.")),
    entrevista ? null : h("div", { style: "margin-bottom:1.5rem" }, aviso({ tipo: "atencao", mensagem: "A entrevista original foi removida, por isso as perguntas não aparecem." })),
    h("div", { class: "pilha", style: "--esp:2.5rem" },
      bloco("Parte 1: comportamento", "t-p1", NUMS_COMPORTAMENTAIS),
      bloco("Parte 2: conhecimentos técnicos", "t-p2", NUMS_TECNICAS)));
  return { titulo: `Entrevista de ${vaga}`, el };
}
