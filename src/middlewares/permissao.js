export default function permitir(req, res, next){
    if(req.usuario.cargo !== "admin"){
        return res.status(403).send({erro: "Sem permissão"})
    }
    next()
}