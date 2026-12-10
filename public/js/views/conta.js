// Entrar e criar conta.
import { h } from "../dom.js";
import { CONFIG } from "../config.js";
import { api, ErroApi } from "../api.js";
import { sessao } from "../sessao.js";
import { TAMANHO_MIN_SENHA } from "../dominio.js";
import { campoTexto, campoSenha, campoRadio, ligarFormulario } from "../campos.js";
import { flash, botaoLink } from "../ui.js";
import { irPara, caminhoAtual } from "../router.js";
import { primeiroNome } from "../formatar.js";

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const validarEmail = (v) => (EMAIL_VALIDO.test(v.trim()) ? null : "Informe um e-mail válido, como nome@exemplo.com.");

// Só aceita voltar para rotas internas do próprio site.
function destinoSeguro(retorno) {
  return retorno && retorno.startsWith("#/") && !retorno.startsWith("#/entrar") && !retorno.startsWith("#/cadastro") ? retorno : "#/painel";
}

async function entrarEIr(email, senha, retorno, mensagemFlash) {
  const { token } = await api.entrar({ email, senha });
  sessao.iniciar(token);
  const u = sessao.usuario();
  flash.definir("sucesso", mensagemFlash || `Bem-vindo(a), ${primeiroNome(u?.nome)}.`);
  irPara(destinoSeguro(retorno));
}

export async function visaoEntrar() {
  const { consulta } = caminhoAtual();
  const retorno = consulta.get("retorno");

  const email = campoTexto({ nome: "email", rotulo: "E-mail", tipo: "email", autocomplete: "email", validar: validarEmail });
  const senha = campoSenha({ autocomplete: "current-password" });
  const enviar = h("button", { type: "submit", class: "botao botao--grande" }, "Entrar");
  const form = h("form", { class: "form" }, email.el, senha.el, h("div", {}, enviar));

  ligarFormulario({
    form, campos: [email, senha], botaoEnviar: enviar, textoOcupado: "Entrando…",
    aoEnviar: async () => {
      try {
        await entrarEIr(email.obter().trim().toLowerCase(), senha.obter(), retorno);
      } catch (erro) {
        if (erro.tipo === "rede") throw erro;
        // Mesma mensagem para e-mail desconhecido e senha errada (não revela quais e-mails existem).
        throw new ErroApi("Não encontramos uma conta com esses dados. Confira o e-mail e a senha e tente de novo.", { status: erro.status });
      }
    },
  });

  const el = h("div", { class: "contenedor pagina pagina--estreita" },
    h("h1", { tabindex: "-1" }, "Entrar"),
    h("p", { class: "texto-suave" }, "Use o e-mail e a senha do seu cadastro."),
    h("div", { class: "avisos", "data-avisos": "" }),
    h("div", { class: "cartao-form" }, form),
    h("p", { style: "margin-top:1.5rem" }, "Ainda não tem conta? ", h("a", { href: "#/cadastro" }, "Criar conta")));
  return { titulo: "Entrar", el };
}

export async function visaoCadastro() {
  const nome = campoTexto({ nome: "nome", rotulo: "Nome completo", autocomplete: "name", maxlength: 120 });
  const email = campoTexto({ nome: "email", rotulo: "E-mail", tipo: "email", autocomplete: "email", validar: validarEmail, ajuda: "Você vai usar este e-mail para entrar." });
  const senha = campoSenha({
    rotulo: "Senha", autocomplete: "new-password", ajuda: `Use pelo menos ${TAMANHO_MIN_SENHA} caracteres. Você pode colar a senha ou usar um gerenciador de senhas.`,
    validar: (v) => (v.length >= TAMANHO_MIN_SENHA ? null : `A senha precisa ter pelo menos ${TAMANHO_MIN_SENHA} caracteres.`),
  });
  const tipo = CONFIG.permitirEscolherTipoConta
    ? campoRadio({
        nome: "cargo", legenda: "Tipo de conta", valor: "user",
        opcoes: [
          { valor: "user", rotulo: "Candidato", descricao: "Cadastro meu currículo e faço entrevistas." },
          { valor: "admin", rotulo: "Recrutador", descricao: "Crio entrevistas e vejo candidatos e respostas." },
        ],
      })
    : null;

  const campos = [nome, email, senha, tipo].filter(Boolean);
  const enviar = h("button", { type: "submit", class: "botao botao--grande" }, "Criar conta");
  const form = h("form", { class: "form" }, campos.map((c) => c.el), h("div", {}, enviar));

  ligarFormulario({
    form, campos, botaoEnviar: enviar, textoOcupado: "Criando conta…",
    aoEnviar: async () => {
      const emailNorm = email.obter().trim().toLowerCase();
      await api.cadastrar({ nome: nome.obter().trim(), email: emailNorm, senha: senha.obter(), cargo: tipo ? tipo.obter() : "user" });
      await entrarEIr(emailNorm, senha.obter(), null, "Conta criada! Você já está conectado(a).");
    },
  });

  const el = h("div", { class: "contenedor pagina pagina--estreita" },
    h("h1", { tabindex: "-1" }, "Criar conta"),
    h("p", { class: "texto-suave" }, "Leva menos de um minuto. Os campos marcados como obrigatórios precisam ser preenchidos."),
    h("div", { class: "avisos", "data-avisos": "" }),
    h("div", { class: "cartao-form" }, form),
    h("p", { style: "margin-top:1.5rem" }, "Já tem conta? ", h("a", { href: "#/entrar" }, "Entrar")));
  return { titulo: "Criar conta", el };
}
