import respostaController from "../controllers/respostaController.js";
import { autenticarUser } from "../middlewares/autenticarUser.js";
import permitir from "../middlewares/permissao.js";
import permitirUser from "../middlewares/permissaoUser.js";

export function respostasRoutes(router) {
    router.get("/respostas", autenticarUser, respostaController.mostrarRespostas);
    router.get("/respostas/:id", autenticarUser, respostaController.mostrarRespostaEspecifica);
    router.post("/respostas/:id", autenticarUser, permitirUser, respostaController.enviarRespostas);
    router.get("/criarPDF-Respostas/:id", autenticarUser, respostaController.criarPDFdaEntrevistaeRespostas);
}