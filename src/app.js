import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { registrarLog } from "./middlewares/registrarLog.js";
import { curriculoRoutes } from "./routes/curriculoRoutes.js";
import { entrevistaRoutes } from "./routes/entrevistaRoutes.js";
import { respostasRoutes } from "./routes/respostasRoutes.js";
import { userRoutes } from "./routes/userRoutes.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let router = express();

router.use(express.json());

// Front-end: serve o site (HTML, CSS e JS da pasta /public) no mesmo endereço da API.
// Fica antes do log para não poluir o console com cada arquivo estático.
router.use(express.static(path.join(__dirname, "../public")));

// router.use aplica o middleware em TODAS as rotas
router.use(registrarLog);

// Rotas: cada recurso cadastra as suas
curriculoRoutes(router);
entrevistaRoutes(router);
respostasRoutes(router)
userRoutes(router);

export default router;
