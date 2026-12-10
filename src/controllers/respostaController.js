import path from "node:path";
import respostasService from "../services/respostasService.js";
import entrevistaService from "../services/entrevistaService.js";

async function mostrarRespostas(req, res){
    let respostas = await respostasService.mostrarRespostas()
    res.send(respostas)
}

async function mostrarRespostaEspecifica(req, res){
    try{
    
    let respostas = await respostasService.mostrarRespostaEspecifica(req.params.id)
    
    if(respostas === null){
        return res.status(404).send({mensagem: "O ID não retornou nada"})
    }

    res.send(respostas)
    }catch(erro){
        res.status(400).send({erro: erro.message})
    }
}

async function enviarRespostas(req, res){
    try{
        let entrevista = await entrevistaService.mostrarEntrevistaEspecifica(req.params.id)
            
        if(entrevista === null){
            return res.status(404).send({mensagem: "O ID não retornou nada"})
        }

        req.body.idEntrevista = req.params.id

        let nome = req.usuario.nome 

        let respostas = await respostasService.enviarRespostas(req.body, nome)

        // Além da mensagem original, devolve o id e o retorno para o site mostrar o resultado na hora
        res.status(201).send({mensagem: "Respostas enviadas com sucesso!", id: respostas._id, analise: respostas.analise})
    }catch(erro){
        res.status(400).send({erro: erro.message})
    }
}

async function criarPDFdaEntrevistaeRespostas(req, res) {
    try{
        let EntrevistaRespostas = await respostasService.criarPDFdaEntrevistaeRespostas(req.params.id)

        if(EntrevistaRespostas === null){
            return res.status(404).send({mensagem: "O ID não retornou nada"})
        }

        // Site: com ?download=true o PDF gerado é enviado como arquivo.
        if(req.query.download === "true"){
            return res.download(path.resolve(EntrevistaRespostas), "entrevista.pdf")
        }

        res.send(EntrevistaRespostas)
    }catch(erro){
        res.status(400).send({erro: erro.message})
    }
}

export default {mostrarRespostas, mostrarRespostaEspecifica, enviarRespostas, criarPDFdaEntrevistaeRespostas}