// Comunicação com o back-end (rotas definidas em src/routes).
import { CONFIG } from "./config.js";
import { sessao } from "./sessao.js";

export class ErroApi extends Error {
  constructor(mensagens, { status = 0, tipo = "api" } = {}) {
    const lista = Array.isArray(mensagens) ? mensagens : [mensagens];
    super(lista.join(" "));
    this.mensagens = lista;
    this.status = status;
    this.tipo = tipo;
  }
}

// Converte as mensagens técnicas do back-end (Mongoose, JWT) em frases claras, uma por problema.
export function traduzirErro(texto = "") {
  const t = String(texto);
  if (/jwt expired/i.test(t)) return ["Sua sessão expirou. Entre novamente."];
  if (/jwt|invalid token|invalid signature|Token não recebido|Padrão de acesso/i.test(t)) return ["Sua sessão não é mais válida. Entre novamente."];
  if (/O ID não retornou nada/i.test(t)) return ["Não encontramos esse registro. Ele pode ter sido removido."];
  if (/Cast to ObjectId/i.test(t)) return ["Não encontramos esse registro. O endereço pode estar incorreto ou o item foi removido."];
  if (/E11000|duplicate key/i.test(t)) return ["Já existe um cadastro com esses dados."];
  const validacao = t.match(/validation failed:\s*(.*)$/is);
  if (validacao) {
    return validacao[1]
      .split(/,\s(?=[A-Za-z_.0-9]+:\s)/)
      .map((p) => p.replace(/^[A-Za-z_.0-9]+:\s*/, "").trim())
      .filter(Boolean);
  }
  return [t];
}

async function requisitar(metodo, caminho, { corpo, blob = false, semSessao = false } = {}) {
  const cabecalhos = {};
  if (corpo !== undefined) cabecalhos["Content-Type"] = "application/json";
  const token = sessao.token();
  if (token && !semSessao) cabecalhos.Authorization = `Bearer ${token}`;

  let resposta;
  try {
    resposta = await fetch(CONFIG.apiBase + caminho, {
      method: metodo,
      headers: cabecalhos,
      body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    throw new ErroApi("Não foi possível conectar ao servidor. Verifique sua internet e tente de novo.", { tipo: "rede" });
  }

  if (resposta.ok) {
    if (blob) return resposta.blob();
    const tipo = resposta.headers.get("content-type") || "";
    return tipo.includes("application/json") ? resposta.json() : resposta.text();
  }

  let dados = null;
  try { dados = await resposta.json(); } catch { /* resposta sem JSON */ }
  const bruto = dados?.erro || dados?.mensagem || `O servidor respondeu com erro ${resposta.status}.`;

  if (resposta.status === 401 && token && !semSessao) {
    sessao.encerrar();
    window.dispatchEvent(new CustomEvent("sessao:expirou"));
    throw new ErroApi("Sua sessão expirou. Entre novamente.", { status: 401, tipo: "sessao" });
  }
  throw new ErroApi(traduzirErro(bruto), { status: resposta.status });
}

const get = (c, o) => requisitar("GET", c, o);
const post = (c, corpo, o) => requisitar("POST", c, { corpo, ...o });
const put = (c, corpo) => requisitar("PUT", c, { corpo });
const del = (c) => requisitar("DELETE", c);

export const api = {
  // Usuários
  cadastrar: (dados) => post("/cadastro", dados, { semSessao: true }),
  entrar: (dados) => post("/login", dados, { semSessao: true }),

  // Currículos
  listarCurriculos: () => get("/curriculos"),
  obterCurriculo: (id) => get(`/curriculos/${encodeURIComponent(id)}`),
  criarCurriculo: (dados) => post("/curriculos", dados),
  atualizarCurriculo: (id, dados) => put(`/curriculos/${encodeURIComponent(id)}`, dados),
  excluirCurriculo: (id) => del(`/curriculos/${encodeURIComponent(id)}`),
  pdfCurriculo: (id) => get(`/criarPDF/${encodeURIComponent(id)}?download=true`, { blob: true }),

  // Entrevistas
  listarEntrevistas: () => get("/entrevistas"),
  obterEntrevista: (id) => get(`/entrevistas/${encodeURIComponent(id)}`),
  criarEntrevista: (dados) => post("/entrevistas", dados),
  atualizarEntrevista: (id, dados) => put(`/entrevistas/${encodeURIComponent(id)}`, dados),
  excluirEntrevista: (id) => del(`/entrevistas/${encodeURIComponent(id)}`),
  entrevistasDoCurriculo: (idCurriculo) => get(`/entrevistas-Especificas/${encodeURIComponent(idCurriculo)}`),

  // Respostas
  listarRespostas: () => get("/respostas"),
  obterResposta: (id) => get(`/respostas/${encodeURIComponent(id)}`),
  enviarRespostas: (idEntrevista, dados) => post(`/respostas/${encodeURIComponent(idEntrevista)}`, dados),
  pdfRespostas: (id) => get(`/criarPDF-Respostas/${encodeURIComponent(id)}?download=true`, { blob: true }),
};

// Entrega um Blob ao navegador como download.
export function salvarArquivo(blob, nome) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
