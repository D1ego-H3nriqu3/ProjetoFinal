export default function permitirUser(req, res, next){
    if(req.usario.cargo !== "user"){
        return res.status(403).send({erro: "Sem permissão"})
    }
    next()
}