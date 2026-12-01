import curriculoController from "../controllers/curriculoController.js";
import { autenticarUser } from "../middlewares/autenticarUser.js";
import permitir from "../middlewares/permissao.js";
import permitirUser from "../middlewares/permissaoUser.js";

export function curriculoRoutes(router) {
    router.get("/curriculos", autenticarUser, curriculoController.mostrarCurriculos);
    router.get("/curriculos/:id", autenticarUser, curriculoController.mostrarCurriculoEspecifico);
    router.post("/curriculos", autenticarUser, permitirUser, curriculoController.criarCurriculo);
    router.put("/curriculos/:id", autenticarUser, permitirUser, curriculoController.atualizarCurriculo);
    router.delete("/curriculos/:id", autenticarUser, permitirUser, curriculoController.excluirCurriculo);
    router.get("/criarPDF/:id", autenticarUser, curriculoController.criarPDF)
}
