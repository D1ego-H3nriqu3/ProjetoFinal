// Configurações do site. Edite aqui sem mexer no restante do código.
export const CONFIG = {
  // Nome que aparece no topo, nos títulos das páginas e no rodapé.
  nomeDoSite: "Vínculo",

  // Endereço da API. Vazio = mesmo endereço do site (o Express serve os dois).
  apiBase: "",

  // O seu back-end aceita o campo "cargo" no cadastro. Com true, o formulário deixa a pessoa
  // escolher entre Candidato e Recrutador (admin). Em produção, prefira false e crie admins à parte.
  permitirEscolherTipoConta: true,

  // Tradutor de Libras do governo federal (VLibras). Carrega um script externo de vlibras.gov.br.
  usarVLibras: true,

  // E-mail para relatar barreiras de acessibilidade. Deixe vazio para não exibir.
  contatoAcessibilidade: "",
};
