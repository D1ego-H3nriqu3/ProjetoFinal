import entrevistaController from "../controllers/entrevistaController.js";
import { autenticarUser } from "../middlewares/autenticarUser.js";
import permitir from "../middlewares/permissao.js";

export function entrevistaRoutes(router) {
    router.get("/entrevistas", autenticarUser, entrevistaController.mostrarEntrevistas);
    router.get("/entrevistas/:id", autenticarUser, entrevistaController.mostrarEntrevistaEspecifica);
    router.post("/entrevistas", autenticarUser, permitir, entrevistaController.criarEntrevista);
    router.put("/entrevistas/:id", autenticarUser, permitir, entrevistaController.atualizarEntrevista);
    router.delete("/entrevistas/:id", autenticarUser, permitir, entrevistaController.excluirEntrevista);
    router.get("/entrevistas-Especificas/:id", autenticarUser, entrevistaController.encontrarEntrevistaVagaAplicada)
}