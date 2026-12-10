// Fluxo do candidato: escolher a entrevista da sua área e respondê-la.
import { h } from "../dom.js";
import { api, ErroApi } from "../api.js";
import { sessao } from "../sessao.js";
import { historico, rascunho } from "../store.js";
import { NUMS_COMPORTAMENTAIS, NUMS_TECNICAS, LIMITE_RESPOSTA } from "../dominio.js";
import { dataCurta } from "../formatar.js";
import { campoArea, ligarFormulario } from "../campos.js";
import { cabecalhoPagina, botaoLink, estadoVazio, confirmar, flash, aviso } from "../ui.js";
import { irPara } from "../router.js";

// --- Escolher a entrevista (a partir de um currículo) ------------------------------------------------
export async function visaoEscolherEntrevista({ params }) {
  const u = sessao.usuario();
  const [curriculo, entrevistas] = await Promise.all([api.obterCurriculo(params.id), api.entrevistasDoCurriculo(params.id)]);
  if (String(curriculo.email).toLowerCase() !== u.email) throw new ErroApi("Este currículo não é seu, por isso não é possível fazer a entrevista com ele.");

  const el = h("div", { class: "contenedor pagina" },
    cabecalhoPagina({
      titulo: `Entrevista: ${curriculo.vaga}`, descricao: "Leia as orientações e comece quando quiser.",
      voltar: { href: `#/curriculos/${curriculo._id}`, texto: "Voltar ao currículo" },
    }),
    h("div", { class: "avisos", "data-avisos": "" }),
    h("section", { class: "painel painel--suave", "aria-labelledby": "t-orient", style: "margin-bottom:2rem" },
      h("h2", { id: "t-orient" }, "Antes de começar"),
      h("ul", {},
        h("li", {}, "São 10 perguntas: 5 sobre comportamento e 5 técnicas da área."),
        h("li", {}, `Cada resposta pode ter até ${LIMITE_RESPOSTA} caracteres.`),
        h("li", {}, "Enquanto você escreve, um rascunho fica salvo neste navegador. Se a página fechar, você continua de onde parou."),
        h("li", {}, "Depois de enviar, não é possível alterar as respostas."))),
    entrevistas.length
      ? h("ul", { class: "itens" }, entrevistas.map((e) => {
          const temRascunho = Boolean(rascunho.ler(u.email, e._id));
          return h("li", { class: "item" },
            h("div", {}, h("h2", {}, `Entrevista de ${e.vagaAplicada}`), h("p", {}, `Cadastrada em ${dataCurta(e.createdAt)}`),
              temRascunho ? h("div", { class: "item__meta" }, h("span", { class: "chip" }, "Rascunho salvo")) : null),
            botaoLink(`#/responder/${e._id}`, temRascunho ? "Continuar entrevista" : "Começar entrevista", { icone: "seta-direita" }));
        }))
      : estadoVazio({
          titulo: "Ainda não há entrevista para esta área",
          texto: `A equipe ainda não publicou a entrevista de ${curriculo.vaga}. Volte mais tarde para responder.`,
          acoes: [botaoLink("#/painel", "Voltar ao painel", { variante: "secundario" })], icone: "relogio",
        }));
  return { titulo: `Entrevista de ${curriculo.vaga}`, el };
}

// --- Responder ----------------------------------------------------------------------------------------
export async function visaoResponder({ params }) {
  const u = sessao.usuario();
  const entrevista = await api.obterEntrevista(params.id);
  const todos = [...NUMS_COMPORTAMENTAIS, ...NUMS_TECNICAS];
  const salvo = rascunho.ler(u.email, entrevista._id) || {};

  const perguntaDe = (n) => (n <= 5 ? entrevista.softSkills?.[`pergunta${n}`] : entrevista.hardSkills?.[`pergunta${n}`]) || "Pergunta indisponível.";

  const campos = todos.map((n) => campoArea({
    nome: `resposta${n}`, idFixo: `resposta-${n}`, maxlength: LIMITE_RESPOSTA, linhas: 4, valor: salvo[n] || "",
    semMarcador: true, rotuloTexto: `pergunta ${n}`, msgObrigatorio: `Responda a pergunta ${n}.`,
    rotulo: h("span", { class: "pergunta__rotulo" },
      h("span", { class: "pergunta__num" }, `Pergunta ${n} de 10`),
      h("span", { class: "pergunta__texto" }, perguntaDe(n))),
  }));
  const por = (nums) => nums.map((n) => campos[todos.indexOf(n)]);

  // Progresso (texto + barra)
  const barra = h("progress", { max: String(todos.length), value: "0", "aria-labelledby": "texto-progresso" });
  const textoProgresso = h("p", { id: "texto-progresso" });
  const atualizarProgresso = () => {
    const n = campos.filter((c) => c.obter().trim()).length;
    barra.value = n;
    textoProgresso.textContent = `${n} de ${todos.length} perguntas respondidas`;
  };

  // Rascunho automático
  let t;
  const guardar = () => {
    clearTimeout(t);
    t = setTimeout(() => rascunho.salvar(u.email, entrevista._id, Object.fromEntries(todos.map((n, i) => [n, campos[i].obter()]))), 400);
  };
  campos.forEach((c) => c.controle.addEventListener("input", () => { atualizarProgresso(); guardar(); }));
  atualizarProgresso();

  const enviar = h("button", { type: "submit", class: "botao botao--grande" }, "Enviar respostas");
  const form = h("form", { class: "form form--largo" },
    h("div", { class: "progresso" }, textoProgresso, barra),
    h("fieldset", { class: "grupo grupo--caixa" }, h("legend", {}, "Parte 1: comportamento"), por(NUMS_COMPORTAMENTAIS).map((c) => c.el)),
    h("fieldset", { class: "grupo grupo--caixa" }, h("legend", {}, `Parte 2: conhecimentos técnicos (${entrevista.vagaAplicada})`), por(NUMS_TECNICAS).map((c) => c.el)),
    h("div", { class: "agrupar" }, enviar, botaoLink("#/curriculos", "Sair e continuar depois", { variante: "discreto" })));

  ligarFormulario({
    form, campos, botaoEnviar: enviar, textoOcupado: "Enviando respostas…",
    antesDeEnviar: () => confirmar({
      titulo: "Enviar as respostas?", confirmarTexto: "Enviar respostas", cancelarTexto: "Voltar e revisar",
      mensagem: "Depois de enviar, não será possível alterar nenhuma resposta.",
    }),
    aoEnviar: async () => {
      const corpo = {
        softSkills: Object.fromEntries(NUMS_COMPORTAMENTAIS.map((n) => [`resposta${n}`, campos[todos.indexOf(n)].obter().trim()])),
        hardSkills: Object.fromEntries(NUMS_TECNICAS.map((n) => [`resposta${n}`, campos[todos.indexOf(n)].obter().trim()])),
      };
      const resultado = await api.enviarRespostas(entrevista._id, corpo);
      rascunho.apagar(u.email, entrevista._id);
      clearTimeout(t);
      if (resultado?.id) {
        historico.adicionar(u.email, { id: resultado.id, entrevistaId: entrevista._id, vaga: entrevista.vagaAplicada, data: new Date().toISOString() });
        flash.definir("sucesso", "Respostas enviadas! O retorno aparece logo abaixo.");
        irPara(`#/respostas/${resultado.id}`);
      } else {
        flash.definir("sucesso", "Respostas enviadas com sucesso.");
        irPara("#/painel");
      }
    },
  });

  const el = h("div", { class: "contenedor pagina" },
    cabecalhoPagina({
      titulo: `Entrevista: ${entrevista.vagaAplicada}`,
      descricao: "Responda com calma. Todas as perguntas são obrigatórias.",
      voltar: { href: "#/curriculos", texto: "Voltar" },
    }),
    h("div", { class: "avisos", "data-avisos": "" }, Object.values(salvo).some((v) => String(v).trim())
      ? aviso({ tipo: "info", mensagem: "Recuperamos o rascunho que você começou neste navegador." }) : null),
    form);
  return { titulo: `Entrevista de ${entrevista.vagaAplicada}`, el };
}
