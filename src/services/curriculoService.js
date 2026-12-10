import curriculoRepository from "../repositories/curriculoRepository.js";
import PDFCurriculo from "../utils/criarPDF.js";
import calcIdade from "../utils/calcIdade.js";

async function mostrarCurriculos() {
    return await curriculoRepository.buscarTodos()
}

async function mostrarCurriculoEspecifico(id) {
    return await curriculoRepository.buscarPorId(id)
}

export const IDADE_MINIMA = 14

async function validarIdadeMinima(dataNascimento) {
    let idade = await calcIdade(dataNascimento)
    if (isNaN(idade)) {
        throw new Error("Informe uma data de nascimento válida!")
    }
    if (idade < IDADE_MINIMA) {
        throw new Error(`É preciso ter pelo menos ${IDADE_MINIMA} anos para cadastrar um currículo.`)
    }
    return idade
}

async function criarCurriculo(dados) {
    let idade = await validarIdadeMinima(dados.dataNascimento)
    
    if(idade >= 16 && idade <= 21 && dados.estudando === true){
        dados.categoria = "Estágiario"
    }else if(idade >= 14 && idade <= 21){
        dados.categoria = "Jovem Aprendiz"
    }else{
        dados.categoria = "Servidor"
    }

    return await curriculoRepository.salvar(dados);
}

async function atualizarCurriculo(id, dados) {

    let idade = await validarIdadeMinima(dados.dataNascimento)
    
    if(idade >= 16 && idade <= 21 && dados.estudando === true){
        dados.categoria = "Estágiario"
    }else if(idade >= 14 && idade <= 21){
        dados.categoria = "Jovem Aprendiz"
    }else{
        dados.categoria = "Servidor"
    }

    return await curriculoRepository.atualizarPorId(id, dados);
}

async function excluirCurriculo(id) {
    return await curriculoRepository.removerPorId(id);
}

async function criarPDFdoCurriculo(id) {
    let curriculo = await curriculoRepository.buscarPorId(id)
    if (curriculo === null) {
        throw new Error("O ID não retornou nada")
    }
    let idade = await calcIdade(curriculo.dataNascimento)
    return await PDFCurriculo({ ...curriculo.toObject(), idade })
}
export default {mostrarCurriculos, mostrarCurriculoEspecifico, criarCurriculo, atualizarCurriculo, excluirCurriculo, criarPDFdoCurriculo}