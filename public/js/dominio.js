// Valores aceitos pelo back-end (espelham os "enum" dos models em src/models).

export const VAGAS = [
  { valor: "Desenvolvimento de Software", icone: "codigo",
    descricao: "Criação, teste e manutenção de sistemas e aplicativos." },
  { valor: "Segurança da Informação", icone: "escudo",
    descricao: "Proteção de dados, sistemas e redes contra riscos e ataques." },
  { valor: "Projetos e Gerenciamento", icone: "quadro",
    descricao: "Planejamento e acompanhamento de prazos, equipes e entregas." },
];

export const GENEROS = ["Masculino", "Feminino", "Outro", "Prefiro não dizer"];

export const FORMACOES = [
  "Ensino Médio incompleto",
  "Ensino Médio completo",
  "Graduando",
  "Ensino Superior completo",
];

export const CATEGORIAS = ["Estagiário", "Jovem Aprendiz", "Servidor"];

export const LIMITE_DETALHES = 150;   // models/curriculo.js
export const LIMITE_PERGUNTA = 200;   // models/entrevista.js
export const LIMITE_RESPOSTA = 200;   // models/respostas.js
export const TAMANHO_MIN_SENHA = 8;   // controllers/userController.js

export const NUMS_COMPORTAMENTAIS = [1, 2, 3, 4, 5];     // softSkills.pergunta1..5
export const NUMS_TECNICAS = [6, 7, 8, 9, 10];           // hardSkills.pergunta6..10

export function iconeDaVaga(vaga) {
  return (VAGAS.find((v) => v.valor === vaga) || { icone: "maleta" }).icone;
}
