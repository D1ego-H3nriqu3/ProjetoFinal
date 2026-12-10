// Páginas simples: início, declaração de acessibilidade e "não encontrada".
import { h, icone } from "../dom.js";
import { CONFIG } from "../config.js";
import { sessao } from "../sessao.js";
import { VAGAS } from "../dominio.js";
import { botaoLink, cartaoCandidato, aviso } from "../ui.js";
import { abrirPainelAcessibilidade } from "../a11y.js";

export async function visaoInicio() {
  const logado = sessao.estaLogado();
  const passos = [
    ["Crie sua conta", "Informe nome, e-mail e uma senha de pelo menos 8 caracteres."],
    ["Cadastre o currículo", "Conte quem você é, sua formação e a área em que quer atuar."],
    ["Responda à entrevista", "São dez perguntas: cinco sobre comportamento e cinco técnicas."],
    ["Receba o retorno", "Veja o resultado na tela e baixe suas respostas em PDF."],
  ];

  const el = h("div", {},
    h("section", { class: "heroi", "aria-labelledby": "titulo-heroi" },
      h("div", { class: "contenedor heroi__grade" },
        h("div", {},
          h("h1", { id: "titulo-heroi", tabindex: "-1" }, "Do currículo à entrevista, tudo em um só lugar."),
          h("p", { class: "lide" }, "Cadastre seus dados, responda às perguntas da área escolhida e receba o retorno da equipe de seleção. O site funciona com teclado, leitor de tela, zoom e mouse."),
          h("div", { class: "agrupar" },
            logado
              ? botaoLink("#/painel", "Ir para o meu painel", { extra: "botao--grande" })
              : [botaoLink("#/cadastro", "Criar minha conta", { extra: "botao--grande" }),
                 botaoLink("#/entrar", "Já tenho conta", { variante: "secundario", extra: "botao--grande" })])),
        h("div", { class: "heroi__palco", "aria-hidden": "true" },
          h("span", { class: "heroi__fio" }),
          cartaoCandidato({ nome: "Maria Souza", vaga: "Segurança da Informação", categoria: "Jovem Aprendiz", formacao: "Ensino Médio completo", exemplo: true })))),

    h("section", { class: "secao secao--suave", "aria-labelledby": "titulo-passos" },
      h("div", { class: "contenedor" },
        h("div", { class: "secao__cab" }, h("h2", { id: "titulo-passos" }, "Como funciona"),
          h("p", {}, "Quatro passos, na ordem. Você pode parar e continuar depois.")),
        h("ol", { class: "trilha" }, passos.map(([t, d]) => h("li", {}, h("h3", {}, t), h("p", {}, d)))))),

    h("section", { class: "secao", "aria-labelledby": "titulo-areas" },
      h("div", { class: "contenedor" },
        h("div", { class: "secao__cab" }, h("h2", { id: "titulo-areas" }, "Áreas disponíveis"),
          h("p", {}, "Cada área tem a sua entrevista. Sua categoria (Estagiário, Jovem Aprendiz ou Servidor) é definida pelo sistema, a partir da sua idade e de você estar ou não estudando.")),
        h("ul", { class: "areas" }, VAGAS.map((v) => h("li", {}, h("h3", {}, v.valor), h("p", {}, v.descricao)))))),

    h("section", { class: "secao secao--suave", "aria-labelledby": "titulo-a11y-home" },
      h("div", { class: "contenedor" },
        h("div", { class: "secao__cab" }, h("h2", { id: "titulo-a11y-home" }, "Feito para todas as pessoas")),
        h("ul", { class: "recursos" },
          [["teclado", "Uso completo só com teclado, com foco sempre visível."],
           ["chat", "Compatível com leitores de tela, com avisos claros de erro e sucesso."],
           ["texto", "Texto ajustável em quatro tamanhos, com mais espaço entre letras e linhas."],
           ["contraste", "Temas claro, escuro e de alto contraste, todos em tons de azul."],
           ["pessoas", "Linguagem simples e tradução em Libras pelo VLibras."]]
            .map(([i, t]) => h("li", {}, icone(i), h("span", {}, t)))),
        h("div", { class: "agrupar" },
          h("button", { type: "button", class: "botao botao--secundario", onclick: abrirPainelAcessibilidade }, icone("acessibilidade"), "Ajustar preferências"),
          botaoLink("#/acessibilidade", "Ler a declaração de acessibilidade", { variante: "discreto" })))));

  return { titulo: "Currículo e entrevista online", el: el };
}

export async function visaoAcessibilidade() {
  const el = h("div", { class: "contenedor pagina declaracao" },
    h("h1", { tabindex: "-1" }, "Declaração de acessibilidade"),
    h("p", {}, `O ${CONFIG.nomeDoSite} foi pensado para que qualquer pessoa consiga cadastrar um currículo, fazer a entrevista e ler o resultado. Nossa meta é seguir as diretrizes WCAG 2.2, nível AA, e usar nível AAA no contraste do texto.`),

    h("h2", {}, "O que você encontra aqui"),
    h("ul", {},
      h("li", {}, "Links de pulo no início de cada página: ir para o conteúdo, o menu ou o rodapé."),
      h("li", {}, "Estrutura de títulos, menus e regiões que leitores de tela reconhecem."),
      h("li", {}, "Todos os campos com rótulo visível, instruções antes do campo e mensagens de erro que dizem como corrigir."),
      h("li", {}, "Resumo de erros no topo do formulário, com links que levam direto ao campo."),
      h("li", {}, "Texto do corpo com contraste mínimo de 7:1, e controles com contraste mínimo de 3:1."),
      h("li", {}, "Botões e links com área de pelo menos 44 por 44 pixels."),
      h("li", {}, "Página que se adapta a telas pequenas e a zoom de até 400%, sem rolagem lateral."),
      h("li", {}, "Respostas da entrevista salvas como rascunho enquanto você escreve, para não perder o que digitou."),
      h("li", {}, "Aviso antes de a sessão terminar e confirmação antes de ações sem volta."),
      h("li", {}, "Tradução em Libras pelo VLibras, quando houver conexão com a internet.")),

    h("h2", {}, "Preferências que você pode mudar"),
    h("p", {}, "Use o botão “Acessibilidade” no topo de qualquer página para ajustar:"),
    h("ul", {},
      h("li", {}, "tamanho do texto (padrão, grande, maior e máximo);"),
      h("li", {}, "cores: automático, claro, escuro ou alto contraste;"),
      h("li", {}, "espaço entre letras, palavras e linhas;"),
      h("li", {}, "fonte de leitura facilitada;"),
      h("li", {}, "redução de animações.")),
    h("div", { class: "agrupar" },
      h("button", { type: "button", class: "botao", onclick: abrirPainelAcessibilidade }, icone("acessibilidade"), "Abrir preferências")),

    h("h2", {}, "Atalhos de teclado"),
    h("ul", {},
      h("li", {}, h("kbd", {}, "Tab"), " e ", h("kbd", {}, "Shift"), " + ", h("kbd", {}, "Tab"), ": avançam e voltam entre links, botões e campos."),
      h("li", {}, h("kbd", {}, "Enter"), " ativa links e botões; ", h("kbd", {}, "Espaço"), " também ativa botões e marca opções."),
      h("li", {}, "Setas: trocam a opção selecionada em grupos de escolha."),
      h("li", {}, h("kbd", {}, "Esc"), " fecha janelas e o menu aberto.")),

    h("h2", {}, "Limitações conhecidas"),
    h("p", {}, "O botão do VLibras depende de um serviço externo do governo federal e pode não aparecer sem internet. Os PDFs gerados pelo sistema ainda não possuem marcação de acessibilidade."),
    h("p", {}, "Esta página será revisada à medida que o site evoluir."),

    CONFIG.contatoAcessibilidade
      ? [h("h2", {}, "Encontrou uma barreira?"),
         h("p", {}, "Conte para nós o que aconteceu e em qual página: ", h("a", { href: `mailto:${CONFIG.contatoAcessibilidade}` }, CONFIG.contatoAcessibilidade), ".")]
      : null);
  return { titulo: "Declaração de acessibilidade", el };
}

export async function visaoNaoEncontrada() {
  return {
    titulo: "Página não encontrada",
    el: h("div", { class: "contenedor pagina pagina--estreita" },
      h("h1", { tabindex: "-1" }, "Página não encontrada"),
      aviso({ tipo: "info", mensagem: "O endereço pode ter sido digitado errado ou a página não existe mais." }),
      h("div", { class: "agrupar", style: "margin-top:1.5rem" }, botaoLink("#/", "Voltar ao início", { icone: "casa" }))),
  };
}
