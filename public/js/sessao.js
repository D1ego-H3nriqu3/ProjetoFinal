// Sessão do usuário: guarda o token JWT em sessionStorage (some ao fechar a aba)
// e lê nome, e-mail e cargo do próprio token. A segurança real continua no back-end.

const CHAVE = "vinculo.token";
let memoria = null; // reserva caso o navegador bloqueie o armazenamento

function ler() {
  try { return sessionStorage.getItem(CHAVE) || memoria; } catch { return memoria; }
}
function gravar(token) {
  memoria = token;
  try { token ? sessionStorage.setItem(CHAVE, token) : sessionStorage.removeItem(CHAVE); } catch { /* ignora */ }
}

function decodificar(token) {
  try {
    const b64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

export const sessao = {
  token() { return ler(); },

  // Retorna { nome, email, cargo, exp } ou null (sem login ou token vencido).
  usuario() {
    const token = ler();
    if (!token) return null;
    const dados = decodificar(token);
    if (!dados || (dados.exp && dados.exp * 1000 <= Date.now())) {
      gravar(null);
      return null;
    }
    return { nome: dados.nome, email: String(dados.email || "").toLowerCase(), cargo: dados.cargo, exp: dados.exp };
  },

  iniciar(token) { gravar(token); window.dispatchEvent(new CustomEvent("sessao:mudou")); },
  encerrar() { gravar(null); window.dispatchEvent(new CustomEvent("sessao:mudou")); },

  estaLogado() { return this.usuario() !== null; },
  ehAdmin() { return this.usuario()?.cargo === "admin"; },
  ehCandidato() { return this.usuario()?.cargo === "user"; },
};
