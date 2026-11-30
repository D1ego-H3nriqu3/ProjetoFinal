 export default async function calcIdade(dataNascimento){
    let hoje = new Date()
    let nascimento = new Date(dataNascimento)

    let idade = hoje.getFullYear() - nascimento.getFullYear()
    return idade
}