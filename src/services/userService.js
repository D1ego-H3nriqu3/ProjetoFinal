import userRepository from "../repositories/userRepository.js";

async function criarUsuario(dados) {
    return await userRepository.salvar(dados)
}

async function buscarUsuarios(){
    return await userRepository.buscarTodos()
}

async function buscarUsuariosPeloEmail(email) {
    return await userRepository.buscarPeloEmail(email)
}

export default {criarUsuario, buscarUsuarios, buscarUsuariosPeloEmail}