import path from "node:path";
import curriculoService from "../services/curriculoService.js";

async function mostrarCurriculos(req, res){
    let curriculos = await curriculoService.mostrarCurriculos()
    res.send(curriculos)
}

async function mostrarCurriculoEspecifico(req, res){
    try{
    let curriculo = await curriculoService.mostrarCurriculoEspecifico(req.params.id)
    
    if(curriculo === null){
        return res.status(404).send({mensagem: "O ID não retornou nada"})
    }

    res.send(curriculo)
    }catch(erro){
        res.status(400).send({erro: erro.message})
    }
}

async function criarCurriculo(req, res){
    try{
        req.body.nome = req.usuario.nome
        req.body.email = req.usuario.email

        let curriculo = await curriculoService.criarCurriculo(req.body)

        // O id foi acrescentado para o site abrir o currículo recém-criado
        res.status(201).send({mensagem: "Curriculo criado com sucesso!", id: curriculo._id})
    }catch(erro){
        res.status(400).send({erro: erro.message})
    }
}

async function atualizarCurriculo(req, res){
    try{
        let curriculoAtual = await curriculoService.mostrarCurriculoEspecifico(req.params.id)

        if(curriculoAtual === null){
            return res.status(404).send({mensagem: "O ID não retornou nada"})
        }

        if(curriculoAtual.email !== req.usuario.email){
            return res.status(403).send({erro: "Este curriculo pertence a outra pessoa!"})
        }

        delete req.body.nome
        delete req.body.email

        let curriculo = await curriculoService.atualizarCurriculo(req.params.id, req.body)
    
        if(curriculo === null){
            return res.status(404).send({mensagem: "O ID não retornou nada"})
        }

        res.send({mensagem: "Curriculo atualizado com sucesso!"})
    }catch(erro){
        res.status(400).send({erro: erro.message})
    }
}

async function excluirCurriculo(req, res){
    try{
        let curriculoAtual = await curriculoService.mostrarCurriculoEspecifico(req.params.id)

        if(curriculoAtual === null){
            return res.status(404).send({mensagem: "O ID não retornou nada"})
        }

        if(curriculoAtual.email !== req.usuario.email){
            return res.status(403).send({erro: "Este curriculo pertence a outra pessoa!"})
        }

        let curriculo = await curriculoService.excluirCurriculo(req.params.id)

        if(curriculo === null){
            return res.status(404).send({mensagem: "O ID não retornou nada"})
        }

        res.send({mensagem: "Curriculo removido com sucesso!"})
    }catch(erro){
        res.status(400).send({erro: erro.message})
    }
}

async function criarPDF(req, res) {
    try{
        let curriculo = await curriculoService.criarPDFdoCurriculo(req.params.id)

        if(curriculo === null){
            return res.status(404).send({mensagem: "O ID não retornou nada"})
        }

        // Site: com ?download=true o PDF gerado é enviado como arquivo.
        // Sem o parâmetro, o comportamento original continua (devolve o nome do arquivo).
        if(req.query.download === "true"){
            return res.download(path.resolve(curriculo), "curriculo.pdf")
        }

        res.send(curriculo)
    }catch(erro){
        res.status(400).send({erro: erro.message})
    }
}

export default {mostrarCurriculos, mostrarCurriculoEspecifico, criarCurriculo, atualizarCurriculo, excluirCurriculo, criarPDF}