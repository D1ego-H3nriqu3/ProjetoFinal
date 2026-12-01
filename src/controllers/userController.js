import userService from "../services/userService.js";
import jwt from "jsonwebtoken"
import bcrypt from "bcryptjs"

async function criarUsuario(req, res){
    try{
        if(!req.body.nome || !req.body.email || !req.body.senha || !req.body.cargo){
            return res.status(400).send({erro: "Nome, email, cargo e senha são obrigatórios"})
        }
    
        if(req.body.senha.length <= 8){
            return res.status(400).send({erro: "Senha deve ter no minimo 8 caracteres"})
        }
    
        let email = req.body.email.trim()
        let existente = await userService.buscarUsuariosPeloEmail(email) 
    
        if(existente.length > 0){
            return res.status(400).send({erro: "Email já esta cadastrado!"})
        }
    
        let senhaHash = await bcrypt.hash(req.body.senha, 8)
        let usuario = await userService.criarUsuario({
            nome: req.body.nome,
            email: email,
            senhaHash: senhaHash,
            cargo: req.body.cargo
        })
    
        res.status(201).send(usuario)
    }catch(erro){
        res.status(400).send({erro: erro.message})
    }
}

async function logarComoUsuario(req, res) {
    if(!req.body.email || !req.body.senha){
        return res.status(400).send({erro: "Email e senha são obrigatórios"})
    }

    let email = req.body.email
    let senha = req.body.senha

    let encontrados = await userService.buscarUsuariosPeloEmail(email)

    if(encontrados.length === 0){
        return res.status(401).send({erro: "Acesso não autorizado"})
    }

    let usuario = encontrados[0]

    let senhaCorreta = await bcrypt.compare(senha, usuario.senhaHash)

    if(senhaCorreta === false){
        return res.status(401).send({erro: "Credenciais inválidas"})
    }

    let token = jwt.sign(
        {
            email: usuario.email,
            nome: usuario.nome,
            cargo: usuario.cargo
        },
        process.env.JWT_SECRET,
        {expiresIn: process.env.JWT_EXPIRES_IN}
    )

    res.send({token: token})
}

export default {criarUsuario, logarComoUsuario}