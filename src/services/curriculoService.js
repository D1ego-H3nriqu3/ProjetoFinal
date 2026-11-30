import curriculoRepository from "../repositories/curriculoRepository.js";
import PDFCurriculo from "../utils/criarPDF.js";
import calcIdade from "../utils/calcIdade.js";

async function mostrarCurriculos() {
    return await curriculoRepository.buscarTodos()
}

async function mostrarCurriculoEspecifico(id) {
    return await curriculoRepository.buscarPorId(id)
}

async function criarCurriculo(dados) {
    let idade = await calcIdade(dados.dataNascimento)
    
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

    let idade = await calcIdade(dados.dataNascimento)
    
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

    let textoFormatado = `Nome: ${curriculo.nome}
    Email: ${curriculo.email}
    Telefone: ${curriculo.telefone}
    Data Nascimento: ${curriculo.dataNascimento}
    Genero: ${curriculo.genero}
    Formação: ${curriculo.formacao}
    Vaga: ${curriculo.vaga}
    Categoria: ${curriculo.categoria}
    Detalhes e informações extras: ${curriculo.detalhesDescricao}
    `
    let PDF = await PDFCurriculo(textoFormatado)
    return await PDF
}
export default {mostrarCurriculos, mostrarCurriculoEspecifico, criarCurriculo, atualizarCurriculo, excluirCurriculo, criarPDFdoCurriculo}