// Ponto de entrada do site.
import { registrar, iniciarRoteador, irPara } from "./router.js";
import { renderizarTopo, renderizarRodape, vigiarSessao } from "./topo.js";
import { aplicarPreferencias, ligarLinksDePulo, carregarVLibras } from "./a11y.js";
import { flash } from "./ui.js";

aplicarPreferencias();
ligarLinksDePulo();

// Páginas carregadas só quando visitadas (o site abre mais rápido).
const pagina = (arquivo, nome) => (ctx) => import(`./views/${arquivo}.js`).then((m) => m[nome](ctx));

registrar("/", pagina("simples", "visaoInicio"));
registrar("/acessibilidade", pagina("simples", "visaoAcessibilidade"));
registrar("/entrar", pagina("conta", "visaoEntrar"), { acesso: "visitante" });
registrar("/cadastro", pagina("conta", "visaoCadastro"), { acesso: "visitante" });
registrar("/painel", pagina("painel", "visaoPainel"), { acesso: "logado" });

registrar("/curriculos", pagina("curriculos", "visaoListaCurriculos"), { acesso: "logado" });
registrar("/curriculos/novo", pagina("curriculos", "visaoFormCurriculo"), { acesso: "candidato" });
registrar("/curriculos/:id", pagina("curriculos", "visaoDetalheCurriculo"), { acesso: "logado" });
registrar("/curriculos/:id/editar", pagina("curriculos", "visaoFormCurriculo"), { acesso: "candidato" });

registrar("/entrevista/:id", pagina("responder", "visaoEscolherEntrevista"), { acesso: "candidato" });
registrar("/responder/:id", pagina("responder", "visaoResponder"), { acesso: "candidato" });

registrar("/respostas", pagina("respostas", "visaoListaRespostas"), { acesso: "logado" });
registrar("/respostas/:id", pagina("respostas", "visaoDetalheResposta"), { acesso: "logado" });

registrar("/entrevistas", pagina("entrevistas", "visaoListaEntrevistas"), { acesso: "admin" });
registrar("/entrevistas/nova", pagina("entrevistas", "visaoFormEntrevista"), { acesso: "admin" });
registrar("/entrevistas/:id/editar", pagina("entrevistas", "visaoFormEntrevista"), { acesso: "admin" });

renderizarRodape();
renderizarTopo();
vigiarSessao();

window.addEventListener("sessao:mudou", () => { renderizarTopo(); vigiarSessao(); });
window.addEventListener("rota:mudou", renderizarTopo);
window.addEventListener("sessao:expirou", () => {
  flash.definir("atencao", "Sua sessão expirou. Entre novamente para continuar.");
  irPara(`#/entrar?retorno=${encodeURIComponent(location.hash)}`);
});

iniciarRoteador();
carregarVLibras();
