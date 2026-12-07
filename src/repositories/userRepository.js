import Usuario from "../models/user.js";

async function salvar(dados){
    return await Usuario.create(dados)
}

async function buscarTodos(){
    return await Usuario.find()
}

async function buscarPeloEmail(email){
    return await Usuario.find({email: email}).select("+senhaHash")
}

export default {salvar, buscarTodos, buscarPeloEmail}