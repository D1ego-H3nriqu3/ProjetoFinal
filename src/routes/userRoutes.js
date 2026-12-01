import userController from "../controllers/userController.js";

export function userRoutes(router){
    router.post("/cadastro", userController.criarUsuario);
    router.post("/login", userController.logarComoUsuario)
}