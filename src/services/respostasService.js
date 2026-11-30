import respostasRepository from "../repositories/respostasRepository.js";
import entrevistaRepository from "../repositories/entrevistaRepository.js";
import mensagemAleatoria from "../utils/mensagemAleatoria.js";

async function mostrarRespostas() {
    return await respostasRepository.buscarTodos()
}

async function mostrarRespostaEspecifica(id) {
    return await respostasRepository.buscarPorId(id)
}

async function enviarRespostas(dados) {

    let entrevista = await entrevistaRepository.buscarPorId(dados.idEntrevista)

    let vaga = entrevista.vagaAplicada

    let mensagem = await mensagemAleatoria(vaga)

    dados.analise = mensagem

    return await respostasRepository.salvar(dados)
}

export default {mostrarRespostas, mostrarRespostaEspecifica, enviarRespostas}