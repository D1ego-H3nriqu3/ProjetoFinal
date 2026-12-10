// Armazenamento local com proteção: se o navegador bloquear, o site continua funcionando.

function lerJSON(storage, chave, padrao) {
  try { const v = storage.getItem(chave); return v ? JSON.parse(v) : padrao; } catch { return padrao; }
}
function gravarJSON(storage, chave, valor) {
  try { storage.setItem(chave, JSON.stringify(valor)); return true; } catch { return false; }
}
function remover(storage, chave) {
  try { storage.removeItem(chave); } catch { /* ignora */ }
}

// --- Preferências de acessibilidade (ficam neste navegador) ------------------
const CHAVE_PREFS = "vinculo.prefs";
export const prefs = {
  ler() { return lerJSON(localStorage, CHAVE_PREFS, {}); },
  salvar(p) { gravarJSON(localStorage, CHAVE_PREFS, p); },
  limpar() { remover(localStorage, CHAVE_PREFS); },
};

// --- Histórico de entrevistas enviadas ---------------------------------------
// O back-end não liga uma resposta ao candidato, então guardamos aqui o que ele enviou neste navegador.
const chaveHist = (email) => `vinculo.historico.${email}`;
export const historico = {
  listar(email) { return lerJSON(localStorage, chaveHist(email), []); },
  adicionar(email, item) {
    const lista = this.listar(email).filter((i) => i.id !== item.id);
    lista.unshift(item);
    gravarJSON(localStorage, chaveHist(email), lista.slice(0, 50));
  },
  remover(email, id) {
    gravarJSON(localStorage, chaveHist(email), this.listar(email).filter((i) => i.id !== id));
  },
};

// --- Rascunho das respostas (sessionStorage: some ao fechar a aba) ------------
const chaveRascunho = (email, entrevistaId) => `vinculo.rascunho.${email}.${entrevistaId}`;
export const rascunho = {
  ler(email, id) { return lerJSON(sessionStorage, chaveRascunho(email, id), null); },
  salvar(email, id, dados) { gravarJSON(sessionStorage, chaveRascunho(email, id), dados); },
  apagar(email, id) { remover(sessionStorage, chaveRascunho(email, id)); },
};
