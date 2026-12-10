// Formatação de dados para exibição.

const FUSO = "America/Sao_Paulo";

export function dataCurta(valor, { utc = false } = {}) {
  if (!valor) return "—";
  const d = new Date(valor);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("pt-BR", { timeZone: utc ? "UTC" : FUSO, day: "2-digit", month: "2-digit", year: "numeric" });
}

export function dataHora(valor) {
  if (!valor) return "—";
  const d = new Date(valor);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("pt-BR", { timeZone: FUSO, day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

// Valor para <input type="date"> (AAAA-MM-DD), sem deslocar o dia por fuso horário.
export function paraInputData(valor) {
  if (!valor) return "";
  const d = new Date(valor);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
}

export function hojeISO() {
  return new Date().toISOString().slice(0, 10);
}

export function primeiroNome(nome = "") {
  return String(nome).trim().split(/\s+/)[0] || "";
}

export function iniciais(nome = "") {
  const partes = String(nome).trim().split(/\s+/).filter(Boolean);
  if (!partes.length) return "?";
  const a = partes[0][0];
  const b = partes.length > 1 ? partes[partes.length - 1][0] : "";
  return (a + b).toLocaleUpperCase("pt-BR");
}

// O back-end grava "Estágiario" (com erro de digitação). Exibimos a grafia correta.
export function rotuloCategoria(categoria) {
  if (!categoria) return "Em análise";
  return categoria === "Estágiario" ? "Estagiário" : categoria;
}

// Limpa o texto do retorno (o back-end envia com recuos e, às vezes, aspas nas pontas).
export function limparRetorno(texto = "") {
  return String(texto).replace(/^\s*"/, "").replace(/"\s*$/, "").split("\n").map((l) => l.trim()).join("\n").trim();
}

// Classifica o retorno automático do back-end (utils/mensagemAleatoria.js) para exibir um selo.
export function statusDoRetorno(texto = "") {
  const t = texto.toLocaleLowerCase("pt-BR");
  if (t.includes("foi aprovado")) return { tipo: "sucesso", rotulo: "Aprovado(a)", icone: "check-circulo" };
  if (t.includes("infelizmente")) return { tipo: "info", rotulo: "Não selecionado(a) desta vez", icone: "info" };
  return { tipo: "atencao", rotulo: "Em análise", icone: "relogio" };
}

export function plural(n, singular, pluralTxt) {
  return `${n} ${n === 1 ? singular : pluralTxt}`;
}
