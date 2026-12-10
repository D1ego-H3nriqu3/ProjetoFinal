// Calcula a idade exata, considerando se a pessoa já fez aniversário neste ano.
export default async function calcIdade(dataNascimento){
    let hoje = new Date()
    let nascimento = new Date(dataNascimento)

    let idade = hoje.getUTCFullYear() - nascimento.getUTCFullYear()
    let mes = hoje.getUTCMonth() - nascimento.getUTCMonth()
    if (mes < 0 || (mes === 0 && hoje.getUTCDate() < nascimento.getUTCDate())) {
        idade--
    }
    return idade
}
