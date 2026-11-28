/* Auxiliares dos geradores de texto clínico (anamnese do LME e relatório médico).
   Ficam aqui para que as patologias escrevam a mesma coisa da mesma forma —
   datas, siglas, tempo de doença, escalas cognitivas e medicamentos solicitados. */
import { meemCutoffs } from "./shared/meem.jsx";

/* ---------- formatação ---------- */

/* 2026-11-28 → 28/11/2026 */
export const fmt = (iso) => (iso && /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso.split("-").reverse().join("/") : iso || "");

/* 0.5 → "0,5" */
export const v = (n) => String(n).replace(".", ",");

/* primeira letra minúscula, para encaixar o texto digitado dentro de uma frase.
   Não rebaixa siglas (HAS, DM2, IAM, AIT...). */
export const minusc = (s) => {
  const t = String(s ?? "");
  return /^[A-ZÀ-Ý]{2}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);
};
export const maiusc = (s) => {
  const t = String(s ?? "");
  return t.charAt(0).toUpperCase() + t.slice(1);
};

/* tira o ponto ou ponto-e-vírgula final do texto digitado, para não duplicar pontuação */
export const semPonto = (s) => String(s ?? "").trim().replace(/[.;]\s*$/, "");

export const sexoTxt = (p) => (p?.sexo === "F" ? "sexo feminino" : p?.sexo === "M" ? "sexo masculino" : "");

/* abertura da anamnese: "Paciente de 78 anos, sexo feminino, com " — sem vírgula
   solta quando não há idade nem sexo informados */
export const aberturaPaciente = (pac, idade) => {
  const q = [idade ? `de ${idade} anos` : "", sexoTxt(pac)].filter(Boolean);
  return q.length ? `Paciente${idade ? " " : ", "}${q.join(", ")}, com ` : "Paciente com ";
};

/* "a", "a e b", "a, b e c" — evita lista terminando em vírgula */
export const lista = (itens) => {
  const l = (itens || []).filter(Boolean);
  return l.length < 2 ? l[0] || "" : `${l.slice(0, -1).join(", ")} e ${l[l.length - 1]}`;
};

/* descrição do CID-10 a partir da lista da patologia */
export const fazCidDesc = (cids) => (cod) => cids.find((c) => c.cod === cod)?.desc || "";

/* ---------- tempo de doença ---------- */

/* campo de data → "início em 10/05/2021" */
export const inicioEm = (iso) => (iso ? `início em ${fmt(iso)}` : "");

/* texto livre do médico → "há cerca de 3 anos", "aos 14 anos", "em 2019".
   `prep` é a preposição usada quando o médico escreve só o valor ("14 anos" → "aos 14 anos"). */
export const tempoLivre = (txt, prep = "em") => {
  const t = semPonto(txt);
  if (!t) return "";
  /* já vem com preposição ("há 3 anos", "desde 2019"); \b não serve depois de letra acentuada */
  if (/^(h[áa]|desde|em|ap[óo]s|aos?|no|na)(?=\s|$)/i.test(t)) return minusc(t);
  /* ano ou data isolados pedem "em", não "há"/"aos" */
  if (/^(\d{4}|\d{1,2}\/\d{4}|\d{1,2}\/\d{1,2}\/\d{2,4})$/.test(t)) return `em ${t}`;
  return `${prep} ${minusc(t)}`;
};

/* mesma coisa, já pronta para entrar depois do diagnóstico: "início aos 14 anos",
   "início há 3 anos", "desde 2019" — não repete a preposição que o médico escreveu */
export const inicioLivre = (txt, prep = "em") => {
  const t = tempoLivre(txt, prep);
  return t && !/^desde\s/i.test(t) ? `início ${t}` : t;
};

/* data de aplicação de uma escala → " em 10/11/2026" (exames e laudos usam parênteses) */
export const emData = (iso) => (iso ? ` em ${fmt(iso)}` : "");

/* ---------- escalas cognitivas (MEEM e CDR, iguais no Alzheimer e no Parkinson) ---------- */

export function escolaridadeTxt(pac, meem) {
  if (pac.escolaridade !== "" && pac.escolaridade != null) {
    const a = Number(pac.escolaridade);
    return a === 0 ? "analfabeto(a)" : `${a} ano${a === 1 ? "" : "s"} de escolaridade`;
  }
  if (meem?.escIdx != null) return `escolaridade ${meemCutoffs[meem.escIdx][0].toLowerCase()}`;
  return "";
}

export function textoMEEM(pac, d, der) {
  if (!der.meemAplicado) return "";
  const esc = escolaridadeTxt(pac, d.meem);
  return `MEEM ${der.meem.total}/30${emData(d.meemData)}${esc ? ` (${esc})` : ""}`;
}

export function textoCDR(d, der) {
  if (!d.cdrAplicado) return "";
  return `CDR global ${v(der.cdr.global)} (${minusc(der.cdr.label)}), CDR-SOB ${v(der.cdr.sob)}${emData(d.cdrData)}`;
}

/* as duas escalas em uma frase; `sep` é "; " na anamnese e ". " no relatório */
export const textoCognitivo = (pac, d, der, sep = "; ") =>
  [textoMEEM(pac, d, der), textoCDR(d, der)].filter(Boolean).join(sep);

/* ---------- medicamentos solicitados ---------- */

/* Uma entrada por medicamento, no texto exato da lista do LME, agrupando as doses
   que têm a mesma apresentação: "Lamotrigina 25 mg e 100 mg (comprimido)". */
export function medsSolicitados(der, apresentacoes, minuscula = false) {
  return der.fams.map((f) => {
    const aps = [...new Set(der.itens.map((i) => i.ap).filter((ap) => apresentacoes[ap]?.fam === f))];
    const grupos = [];
    aps.forEach((ap) => {
      const m = /^(\S+)\s+(.*?)\s*(\([^)]*\))?$/.exec(apresentacoes[ap].lme);
      const nome = m ? m[1] : apresentacoes[ap].lme;
      const dose = m ? m[2] : "";
      const forma = (m && m[3]) || "";
      const g = grupos.find((x) => x.forma === forma);
      if (g) g.doses.push(dose);
      else grupos.push({ nome, forma, doses: [dose] });
    });
    return lista(grupos.map((g) => `${minuscula ? minusc(g.nome) : g.nome} ${lista(g.doses)}${g.forma ? ` ${g.forma}` : ""}`.trim()));
  });
}

/* "Lamotrigina 25 mg e 100 mg (comprimido); Levetiracetam 250 mg (comprimido)" */
export const textoSolicitado = (der, apresentacoes) => medsSolicitados(der, apresentacoes).join("; ");

/* ---------- abertura e fecho do relatório médico ---------- */

export function cabecalhoRelatorio({ titulo, pac, idade, cid, cidDesc }) {
  const L = [`RELATÓRIO MÉDICO — ${titulo}`, ""];
  L.push(`Paciente: ${pac.nome || "_______________"}${idade ? `, ${idade} anos` : ""}${sexoTxt(pac) ? `, ${sexoTxt(pac)}` : ""}.`);
  if (pac.cns || pac.cpf) L.push([pac.cns && `CNS ${pac.cns}`, pac.cpf && `CPF ${pac.cpf}`].filter(Boolean).join(" · ") + ".");
  L.push(`CID-10: ${cid ? `${cid} — ${cidDesc(cid)}` : "___"}.`);
  return L;
}

/* observações livres do médico, local/data e assinatura */
export function fechoRelatorio(d, med) {
  const L = [];
  if (d.rel.extra) L.push("", d.rel.extra.trim());
  L.push("", `${med.cidade ? `${med.cidade}, ` : ""}${fmt(d.lme.data)}`);
  L.push(`${med.nome || "_______________"} — CRM ${med.crm || "____"}/${med.uf || "__"}`);
  return L;
}
