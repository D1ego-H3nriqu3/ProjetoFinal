import respostasRepository from "../repositories/respostasRepository.js";
import entrevistaRepository from "../repositories/entrevistaRepository.js";
import mensagemAleatoria from "../utils/mensagemAleatoria.js";
import PDFEntrevista from "../utils/criarPDFRespostas.js";

async function mostrarRespostas() {
    return await respostasRepository.buscarTodos()
}

async function mostrarRespostaEspecifica(id) {
    return await respostasRepository.buscarPorId(id)
}

async function enviarRespostas(dados, nome) {

    let entrevista = await entrevistaRepository.buscarPorId(dados.idEntrevista)

    let vaga = entrevista.vagaAplicada

    let mensagem = await mensagemAleatoria(vaga, nome)

    dados.analise = mensagem

    return await respostasRepository.salvar(dados)
}

async function criarPDFdaEntrevistaeRespostas(id) {
    let respostas = await respostasRepository.buscarPorId(id)
    let entrevista = await entrevistaRepository.buscarPorId(respostas.idEntrevista)

    let textoFormatado = `Pergunta 1 - ${entrevista.softSkills.pergunta1}
Resposta - ${respostas.softSkills.resposta1};

Pergunta 2 - ${entrevista.softSkills.pergunta2}
Resposta - ${respostas.softSkills.resposta2};

Pergunta 3 - ${entrevista.softSkills.pergunta3}
Resposta - ${respostas.softSkills.resposta3};

Pergunta 4 - ${entrevista.softSkills.pergunta4}
Resposta - ${respostas.softSkills.resposta4};

Pergunta 5 - ${entrevista.softSkills.pergunta5}
Resposta - ${respostas.softSkills.resposta5};

Pergunta 6 - ${entrevista.hardSkills.pergunta6}
Resposta - ${respostas.hardSkills.resposta6};

Pergunta 7 - ${entrevista.hardSkills.pergunta7}
Resposta - ${respostas.hardSkills.resposta7};

Pergunta 8 - ${entrevista.hardSkills.pergunta8}
Resposta - ${respostas.hardSkills.resposta8};

Pergunta 9 - ${entrevista.hardSkills.pergunta9}
Resposta - ${respostas.hardSkills.resposta9};

Pergunta 10 - ${entrevista.hardSkills.pergunta10}
Resposta - ${respostas.hardSkills.resposta10};
`
    let PDF = await PDFEntrevista(textoFormatado)
    return await PDF
}

export default {mostrarRespostas, mostrarRespostaEspecifica, enviarRespostas, criarPDFdaEntrevistaeRespostas}