export default function permitirUser(req, res, next){
    if(req.usuario.cargo !== "user"){
        return res.status(403).send({erro: "Sem permissão"})
    }
    next()
}