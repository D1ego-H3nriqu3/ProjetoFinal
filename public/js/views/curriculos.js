// Currículos: lista, detalhe e formulário (criar/editar).
import { h, icone } from "../dom.js";
import { api } from "../api.js";
import { sessao } from "../sessao.js";
import { VAGAS, GENEROS, FORMACOES, CATEGORIAS, LIMITE_DETALHES } from "../dominio.js";
import { dataCurta, paraInputData, hojeISO, rotuloCategoria, plural } from "../formatar.js";
import { campoTexto, campoSelect, campoRadio, campoArea, ligarFormulario } from "../campos.js";
import { cabecalhoPagina, botaoLink, botao, estadoVazio, confirmar, flash, tabelaRolavel, baixarPdf, mostrarAviso, aviso } from "../ui.js";
import { irPara } from "../router.js";
import { anunciar } from "../a11y.js";
import { doUsuario } from "./painel.js";

// --- Lista --------------------------------------------------------------------------------------
export async function visaoListaCurriculos() {
  const todos = await api.listarCurriculos();
  return sessao.ehAdmin() ? listaRecrutador(todos) : listaCandidato(todos);
}

function listaCandidato(todos) {
  const u = sessao.usuario();
  const meus = doUsuario(todos, u.email).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  const el = h("div", { class: "contenedor pagina" },
    cabecalhoPagina({
      titulo: "Meus currículos", descricao: meus.length ? plural(meus.length, "currículo cadastrado", "currículos cadastrados") + "." : "Cadastre seu currículo para fazer a entrevista.",
      acoes: [botaoLink("#/curriculos/novo", "Novo currículo", { icone: "mais" })],
    }),
    h("div", { class: "avisos", "data-avisos": "" }),
    meus.length
      ? h("ul", { class: "itens" }, meus.map((c) =>
          h("li", { class: "item" },
            h("div", {},
              h("h2", {}, c.vaga),
              h("p", {}, `Atualizado em ${dataCurta(c.updatedAt)}`),
              h("div", { class: "item__meta" }, h("span", { class: "chip" }, rotuloCategoria(c.categoria)), h("span", { class: "chip" }, c.formacao))),
            h("div", { class: "agrupar" },
              botaoLink(`#/curriculos/${c._id}`, "Abrir", { variante: "secundario", extra: "botao--pequeno" }),
              botaoLink(`#/entrevista/${c._id}`, "Fazer entrevista", { extra: "botao--pequeno" })))))
      : estadoVazio({ titulo: "Nenhum currículo ainda", texto: "Seu currículo reúne seus dados e a área em que você quer atuar.", acoes: [botaoLink("#/curriculos/novo", "Cadastrar currículo", { icone: "mais" })], icone: "arquivo" }));
  return { titulo: "Meus currículos", el };
}

function listaRecrutador(todos) {
  const lista = [...todos].sort((a, b) => String(a.nome).localeCompare(String(b.nome), "pt-BR"));
  const busca = campoTexto({ nome: "busca", rotulo: "Buscar por nome", obrigatorio: false, autocomplete: "off" });
  const vaga = campoSelect({ nome: "vaga", rotulo: "Área", opcoes: VAGAS.map((v) => v.valor), obrigatorio: false, vazio: "Todas as áreas" });
  const categoria = campoSelect({ nome: "categoria", rotulo: "Categoria", opcoes: CATEGORIAS, obrigatorio: false, vazio: "Todas as categorias" });
  const corpo = h("tbody");
  const contagem = h("p", { class: "texto-suave", role: "status" });
  let temporizador;

  const filtrar = () => {
    const t = busca.obter().trim().toLocaleLowerCase("pt-BR");
    const resultado = lista.filter((c) =>
      (!t || String(c.nome).toLocaleLowerCase("pt-BR").includes(t)) &&
      (!vaga.obter() || c.vaga === vaga.obter()) &&
      (!categoria.obter() || rotuloCategoria(c.categoria) === categoria.obter()));
    corpo.replaceChildren(...resultado.map((c) =>
      h("tr", {},
        h("th", { scope: "row" }, c.nome),
        h("td", {}, c.vaga),
        h("td", {}, rotuloCategoria(c.categoria)),
        h("td", {}, c.formacao),
        h("td", { class: "acoes" }, botaoLink(`#/curriculos/${c._id}`, h("span", {}, "Ver ", h("span", { class: "sr-only" }, `currículo de ${c.nome}`)), { variante: "secundario", extra: "botao--pequeno" })))));
    contagem.textContent = resultado.length === 0 ? "Nenhum candidato encontrado com esses filtros." : `${plural(resultado.length, "candidato encontrado", "candidatos encontrados")}.`;
  };
  // Anuncia o total ao leitor de tela só depois de uma pausa na digitação
  const filtrarComPausa = () => { filtrar(); clearTimeout(temporizador); temporizador = setTimeout(() => anunciar(contagem.textContent), 700); };
  [busca, vaga, categoria].forEach((c) => c.controle.addEventListener(c.controle.tagName === "SELECT" ? "change" : "input", filtrarComPausa));
  filtrar();

  const tabela = h("table", { class: "tabela" },
    h("caption", { class: "sr-only" }, "Candidatos com currículo cadastrado"),
    h("thead", {}, h("tr", {}, ["Nome", "Área", "Categoria", "Formação", "Ações"].map((t) => h("th", { scope: "col" }, t)))),
    corpo);

  const el = h("div", { class: "contenedor pagina" },
    cabecalhoPagina({ titulo: "Candidatos", descricao: "Currículos enviados por quem se cadastrou." }),
    h("div", { class: "avisos", "data-avisos": "" }),
    lista.length
      ? [h("form", { class: "filtros", role: "search", "aria-label": "Filtrar candidatos", onsubmit: (e) => e.preventDefault() }, busca.el, vaga.el, categoria.el), contagem, tabelaRolavel("Tabela de candidatos", tabela)]
      : estadoVazio({ titulo: "Nenhum currículo recebido", texto: "Quando alguém cadastrar um currículo, ele aparece aqui.", icone: "pessoas" }));
  return { titulo: "Candidatos", el };
}

// --- Detalhe ------------------------------------------------------------------------------------
export async function visaoDetalheCurriculo({ params }) {
  const c = await api.obterCurriculo(params.id);
  const u = sessao.usuario();
  const dono = u.cargo === "user" && String(c.email).toLowerCase() === u.email;

  const botaoPdf = botao("Baixar PDF", () => baixarPdf(botaoPdf, () => api.pdfCurriculo(c._id), `curriculo-${String(c.nome).split(" ")[0].toLowerCase()}.pdf`), { variante: "secundario", icone: "baixar" });

  const excluir = async () => {
    const sim = await confirmar({
      titulo: "Excluir este currículo?", perigo: true, confirmarTexto: "Excluir currículo",
      mensagem: `O currículo de ${c.vaga} será removido de forma definitiva. Essa ação não pode ser desfeita.`,
    });
    if (!sim) return;
    try {
      await api.excluirCurriculo(c._id);
      flash.definir("sucesso", "Currículo excluído.");
      irPara("#/curriculos");
    } catch (erro) { if (erro.tipo !== "sessao") mostrarAviso("erro", erro.mensagens.join(" "), "Não foi possível excluir"); }
  };

  const acoes = dono
    ? [botaoLink(`#/entrevista/${c._id}`, "Fazer entrevista", { icone: "chat" }), botaoLink(`#/curriculos/${c._id}/editar`, "Editar", { variante: "secundario", icone: "editar" }), botaoPdf]
    : [botaoPdf];

  const el = h("div", { class: "contenedor pagina" },
    cabecalhoPagina({
      titulo: dono ? `Currículo de ${c.vaga}` : c.nome, descricao: dono ? undefined : `Currículo para ${c.vaga}`,
      voltar: { href: "#/curriculos", texto: sessao.ehAdmin() ? "Voltar aos candidatos" : "Voltar aos meus currículos" }, acoes,
    }),
    h("div", { class: "avisos", "data-avisos": "" }),
    h("section", { class: "painel", "aria-labelledby": "t-dados" },
      h("h2", { id: "t-dados", class: "sr-only" }, "Dados do currículo"),
      h("dl", { class: "detalhes" },
        linha("Nome", c.nome), linha("E-mail", c.email), linha("Telefone", c.telefone),
        linha("Data de nascimento", dataCurta(c.dataNascimento, { utc: true })), linha("Gênero", c.genero),
        linha("Está estudando", c.estudando ? "Sim" : "Não"), linha("Formação", c.formacao), linha("Área desejada", c.vaga),
        linha("Categoria", rotuloCategoria(c.categoria)),
        linha("Sobre você", c.detalhesDescricao || "Não informado"), linha("Atualizado em", dataCurta(c.updatedAt)))),
    h("p", { class: "texto-suave", style: "margin-top:1rem" }, "A categoria é definida automaticamente pelo sistema, a partir da idade e de estar ou não estudando."),
    dono ? h("div", { class: "agrupar", style: "margin-top:2rem" }, botao("Excluir currículo", excluir, { variante: "perigo-contorno", icone: "lixeira" })) : null);
  return { titulo: dono ? `Currículo de ${c.vaga}` : `Currículo de ${c.nome}`, el };
}
const linha = (t, v) => h("div", {}, h("dt", {}, t), h("dd", {}, v));

// --- Formulário (criar e editar) --------------------------------------------------------------------
const apenasDigitos = (v) => v.replace(/\D/g, "");

export async function visaoFormCurriculo({ params }) {
  const edicao = Boolean(params.id);
  const u = sessao.usuario();
  const atual = edicao ? await api.obterCurriculo(params.id) : null;
  if (edicao && String(atual.email).toLowerCase() !== u.email) {
    flash.definir("atencao", "Você só pode editar os seus próprios currículos.");
    irPara("#/curriculos");
    return { titulo: "Currículos", el: h("div") };
  }

  const telefone = campoTexto({
    nome: "telefone", rotulo: "Telefone com DDD", tipo: "tel", autocomplete: "tel", inputmode: "tel", valor: atual?.telefone || "",
    ajuda: "Exemplo: (11) 91234-5678", validar: (v) => (apenasDigitos(v).length >= 10 ? null : "Informe o telefone com DDD, por exemplo (11) 91234-5678."),
  });
  const nascimento = campoTexto({
    nome: "dataNascimento", rotulo: "Data de nascimento", tipo: "date", autocomplete: "bday", min: "1900-01-01", max: dataLimite14(), valor: paraInputData(atual?.dataNascimento),
    ajuda: "Escolha no calendário ou digite dia, mês e ano. É preciso ter 14 anos ou mais.",
    validar: (v) => (v < "1900-01-01" ? "O ano mínimo é 1900." : v > hojeISO() ? "A data de nascimento não pode ser no futuro." : v > dataLimite14() ? "É preciso ter pelo menos 14 anos para cadastrar um currículo." : null),
  });
  const genero = campoSelect({ nome: "genero", rotulo: "Gênero", opcoes: GENEROS, valor: atual?.genero || "Prefiro não dizer", vazio: "Selecione" });
  const estudando = campoRadio({
    nome: "estudando", legenda: "Você está estudando agora?", linha: true,
    ajuda: "Usamos esta resposta, junto com a idade, para definir sua categoria.",
    valor: atual ? (atual.estudando ? "sim" : "nao") : "",
    opcoes: [{ valor: "sim", rotulo: "Sim" }, { valor: "nao", rotulo: "Não" }],
  });
  const formacao = campoSelect({ nome: "formacao", rotulo: "Formação", opcoes: FORMACOES, valor: atual?.formacao || "Ensino Médio completo", vazio: "Selecione" });
  const vaga = campoRadio({
    nome: "vaga", legenda: "Área em que você quer atuar", valor: atual?.vaga || VAGAS[0].valor,
    opcoes: VAGAS.map((v) => ({ valor: v.valor, rotulo: v.valor, descricao: v.descricao })),
  });
  const detalhes = campoArea({
    nome: "detalhesDescricao", rotulo: "Conte um pouco sobre você", obrigatorio: false, maxlength: LIMITE_DETALHES, linhas: 4,
    valor: atual?.detalhesDescricao || "", ajuda: `Escreva até ${LIMITE_DETALHES} caracteres: experiências, cursos ou o que você busca.`,
  });

  const campos = [telefone, nascimento, genero, estudando, formacao, vaga, detalhes];
  const enviar = h("button", { type: "submit", class: "botao botao--grande" }, edicao ? "Salvar alterações" : "Salvar currículo");
  const form = h("form", { class: "form" },
    campos.map((c) => c.el),
    h("div", { class: "agrupar" }, enviar, botaoLink(edicao ? `#/curriculos/${atual._id}` : "#/curriculos", "Cancelar", { variante: "discreto" })));

  ligarFormulario({
    form, campos, botaoEnviar: enviar, textoOcupado: "Salvando…",
    aoEnviar: async () => {
      // O back-end recalcula a categoria com data de nascimento e "estudando", então enviamos sempre os dois.
      const dados = {
        telefone: telefone.obter().trim(), dataNascimento: nascimento.obter(), genero: genero.obter(),
        estudando: estudando.obter() === "sim", formacao: formacao.obter(), vaga: vaga.obter(),
        detalhesDescricao: detalhes.obter().trim(),
      };
      if (edicao) {
        await api.atualizarCurriculo(atual._id, dados);
        flash.definir("sucesso", "Currículo atualizado.");
        irPara(`#/curriculos/${atual._id}`);
      } else {
        const criado = await api.criarCurriculo(dados);
        flash.definir("sucesso", "Currículo salvo! Agora você já pode fazer a entrevista.");
        irPara(criado?.id ? `#/curriculos/${criado.id}` : "#/curriculos");
      }
    },
  });

  const titulo = edicao ? "Editar currículo" : "Novo currículo";
  const el = h("div", { class: "contenedor pagina" },
    cabecalhoPagina({ titulo, descricao: `Seu nome (${u.nome}) e seu e-mail vêm da sua conta.`, voltar: { href: edicao ? `#/curriculos/${atual._id}` : "#/curriculos", texto: "Voltar" } }),
    h("div", { class: "avisos", "data-avisos": "" }),
    form);
  return { titulo, el };
}

// Data máxima de nascimento para quem já completou 14 anos hoje (formato AAAA-MM-DD).
function dataLimite14() {
  const hoje = new Date();
  const limite = new Date(Date.UTC(hoje.getFullYear() - 14, hoje.getMonth(), hoje.getDate()));
  return limite.toISOString().slice(0, 10);
}
