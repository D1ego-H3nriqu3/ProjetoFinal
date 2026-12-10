// Recrutador: criar, editar e excluir entrevistas.
import { h } from "../dom.js";
import { api } from "../api.js";
import { VAGAS, NUMS_TECNICAS, NUMS_COMPORTAMENTAIS, LIMITE_PERGUNTA } from "../dominio.js";
import { dataCurta } from "../formatar.js";
import { campoArea, campoRadio, ligarFormulario } from "../campos.js";
import { cabecalhoPagina, botaoLink, botao, estadoVazio, confirmar, flash, mostrarAviso } from "../ui.js";
import { irPara, renderizar } from "../router.js";
import { anunciar } from "../a11y.js";

export async function visaoListaEntrevistas() {
  const lista = (await api.listarEntrevistas()).sort((a, b) => String(a.vagaAplicada).localeCompare(String(b.vagaAplicada), "pt-BR"));

  const excluir = async (e) => {
    const sim = await confirmar({
      titulo: "Excluir esta entrevista?", perigo: true, confirmarTexto: "Excluir entrevista",
      mensagem: `A entrevista de ${e.vagaAplicada} será removida. Candidatos dessa área não poderão mais respondê-la, e as respostas já enviadas perdem o texto das perguntas. Essa ação não pode ser desfeita.`,
    });
    if (!sim) return;
    try {
      await api.excluirEntrevista(e._id);
      flash.definir("sucesso", `Entrevista de ${e.vagaAplicada} excluída.`);
      await renderizar({ recarga: true });
    } catch (erro) { if (erro.tipo !== "sessao") mostrarAviso("erro", erro.mensagens.join(" "), "Não foi possível excluir"); }
  };

  const el = h("div", { class: "contenedor pagina" },
    cabecalhoPagina({
      titulo: "Entrevistas", descricao: "Perguntas que os candidatos respondem, por área.",
      acoes: [botaoLink("#/entrevistas/nova", "Nova entrevista", { icone: "mais" })],
    }),
    h("div", { class: "avisos", "data-avisos": "" }),
    lista.length
      ? h("ul", { class: "itens" }, lista.map((e) =>
          h("li", { class: "item" },
            h("div", {},
              h("h2", {}, e.vagaAplicada), h("p", {}, `Cadastrada em ${dataCurta(e.createdAt)}`),
              h("details", { style: "margin-top:.75rem" },
                h("summary", { style: "cursor:pointer;min-height:2.75rem;display:flex;align-items:center;font-weight:600;color:var(--c-link)" }, "Ver as 10 perguntas"),
                h("ol", { start: "1", style: "max-width:var(--leitura)" },
                  [...NUMS_COMPORTAMENTAIS, ...NUMS_TECNICAS].map((n) => h("li", {}, (n <= 5 ? e.softSkills : e.hardSkills)?.[`pergunta${n}`] || "—"))))),
            h("div", { class: "agrupar" },
              botaoLink(`#/entrevistas/${e._id}/editar`, h("span", {}, "Editar", h("span", { class: "sr-only" }, ` entrevista de ${e.vagaAplicada}`)), { variante: "secundario", extra: "botao--pequeno", icone: "editar" }),
              botao(h("span", {}, "Excluir", h("span", { class: "sr-only" }, ` entrevista de ${e.vagaAplicada}`)), () => excluir(e), { variante: "perigo-contorno", extra: "botao--pequeno", icone: "lixeira" })))))
      : estadoVazio({ titulo: "Nenhuma entrevista cadastrada", texto: "Crie a primeira entrevista para que candidatos possam responder.", acoes: [botaoLink("#/entrevistas/nova", "Criar entrevista", { icone: "mais" })], icone: "arquivo" }));
  return { titulo: "Entrevistas", el };
}

export async function visaoFormEntrevista({ params }) {
  const edicao = Boolean(params.id);
  const atual = edicao ? await api.obterEntrevista(params.id) : null;

  const vaga = campoRadio({
    nome: "vagaAplicada", legenda: "Área da entrevista", valor: atual?.vagaAplicada || "",
    opcoes: VAGAS.map((v) => ({ valor: v.valor, rotulo: v.valor, descricao: v.descricao })),
  });
  const perguntas = NUMS_TECNICAS.map((n) => campoArea({
    nome: `pergunta${n}`, idFixo: `pergunta-${n}`, rotulo: `Pergunta técnica ${n}`, maxlength: LIMITE_PERGUNTA, linhas: 3,
    valor: atual?.hardSkills?.[`pergunta${n}`] || "", msgObrigatorio: `Escreva a pergunta técnica ${n}.`,
  }));
  const campos = [vaga, ...perguntas];

  const enviar = h("button", { type: "submit", class: "botao botao--grande" }, edicao ? "Salvar alterações" : "Criar entrevista");
  const form = h("form", { class: "form form--largo" },
    vaga.el,
    h("fieldset", { class: "grupo grupo--caixa" },
      h("legend", {}, "Perguntas técnicas"),
      h("p", { class: "campo__ajuda" }, `Escreva 5 perguntas sobre a área, com até ${LIMITE_PERGUNTA} caracteres cada.`),
      perguntas.map((c) => c.el)),
    h("div", { class: "agrupar" }, enviar, botaoLink("#/entrevistas", "Cancelar", { variante: "discreto" })));

  ligarFormulario({
    form, campos, botaoEnviar: enviar, textoOcupado: "Salvando…",
    aoEnviar: async () => {
      const dados = {
        vagaAplicada: vaga.obter(),
        hardSkills: Object.fromEntries(NUMS_TECNICAS.map((n, i) => [`pergunta${n}`, perguntas[i].obter().trim()])),
      };
      if (edicao) await api.atualizarEntrevista(atual._id, dados); else await api.criarEntrevista(dados);
      flash.definir("sucesso", edicao ? "Entrevista atualizada." : "Entrevista criada. Candidatos dessa área já podem respondê-la.");
      irPara("#/entrevistas");
    },
  });

  const titulo = edicao ? "Editar entrevista" : "Nova entrevista";
  const el = h("div", { class: "contenedor pagina" },
    cabecalhoPagina({
      titulo, descricao: "As 5 perguntas de comportamento já vêm prontas e são iguais em todas as áreas.",
      voltar: { href: "#/entrevistas", texto: "Voltar às entrevistas" },
    }),
    h("div", { class: "avisos", "data-avisos": "" }),
    form);
  return { titulo, el };
}
