import { todosCids, apresentacoes, ashworth, tiposCervicais, pedidos } from "./dados.js";
import { nBR } from "./processo.js";
import {
  fmt, minusc, maiusc, semPonto, lista, fazCidDesc, inicioLivre, aberturaPaciente, textoSolicitado, cabecalhoRelatorio, fechoRelatorio,
} from "../textoComum.js";

export const cidDesc = fazCidDesc(todosCids);

const EXT = { focal: "espasticidade focal", segm: "espasticidade segmentar", gener: "espasticidade generalizada" };

/* "distonia cervical (tipo II: cabeça rodada para um lado)" / "espasticidade focal por sequelas de infarto cerebral" */
export function textoDoenca(d, der) {
  if (!der.dis) return `${EXT[d.form.extensao] || "espasticidade"}${d.cid ? ` (${minusc(cidDesc(d.cid))})` : ""}`;
  const l = der.formasSel.map((f) => {
    const t = f.id === "cerv" && d.form.cervical && tiposCervicais.find(([id]) => id === d.form.cervical)[1];
    return `${f.nome.toLowerCase()}${t ? ` (${minusc(t)})` : ""}`;
  });
  return lista(l) || (d.cid ? minusc(cidDesc(d.cid)) : "distonia");
}
export const textoAshworth = (d) => (d.form.ashworth ? `Ashworth modificada grau ${d.form.ashworth} (${minusc(ashworth.find(([g]) => g === d.form.ashworth)[1])})` : "");
export const textoCompr = (d, der) => [maiusc(der.comprTexto), minusc(semPonto(d.form.comprTxt))].filter(Boolean).join(": ");
export const textoReab = (d) => (d.form.reab ? `Em reabilitação${d.form.reabTxt ? `: ${minusc(semPonto(d.form.reabTxt))}` : ", com fisioterapia ou terapia ocupacional"}` : "");
export function textoUltima(d) {
  const h = d.hist, p = [];
  if (h.ultima) p.push(`última aplicação de toxina botulínica em ${fmt(h.ultima)}`);
  if (h.resposta) p.push(`resposta: ${minusc(semPonto(h.resposta))}`);
  if (h.adversos) p.push(`efeitos adversos: ${minusc(semPonto(h.adversos))}`);
  return maiusc(p.join("; "));
}
export const textoPlano = (d, der) => (der.plano.total ? `${nBR(der.plano.total)} U por sessão, apresentação de ${d.plano.produto} U: ${der.plano.texto}` : "");

/* campo 11 do LME */
export function anamneseLME(pac, d, der) {
  const h = d.hist, t = inicioLivre(h.inicio, "há"), p = [];
  const add = (s) => s && p.push(`${maiusc(semPonto(s))}.`);
  add(`${aberturaPaciente(pac, der.idade)}${textoDoenca(d, der)}${t ? `, ${t}` : ""}`);
  add(h.historia);
  add(textoAshworth(d));
  if (!der.dis) { add(textoCompr(d, der)); add(textoReab(d)); }
  if (der.examesTexto) add(`Exames: ${der.examesTexto}`);
  if (der.tratTexto) add(`Tratamentos prévios: ${der.tratTexto}`);
  add(textoUltima(d));
  if (textoPlano(d, der)) add(`Plano de aplicação: ${textoPlano(d, der)}`);
  if (!der.excluido) p.push("Sem critérios de exclusão do PCDT.");
  return p.join(" ");
}

/* relatório médico */
export function textoRelatorio(pac, d, der, med) {
  const h = d.hist, t = inicioLivre(h.inicio, "há");
  const L = cabecalhoRelatorio({ titulo: der.q.doenca, pac, idade: der.idade, cid: d.cid, cidDesc });
  L.push("", "HISTÓRIA CLÍNICA");
  L.push(`${maiusc(textoDoenca(d, der))}${t ? `, ${t}` : ""}.${h.historia ? ` ${maiusc(semPonto(h.historia))}.` : ""}${h.comorbidades ? ` Comorbidades: ${minusc(semPonto(h.comorbidades))}.` : ""}`);
  if (der.examesTexto) L.push(`Exames: ${der.examesTexto}.`);
  L.push("", "CRITÉRIOS DE INCLUSÃO (PCDT)");
  if (der.dis) {
    L.push(der.formasSel.length ? `Diagnóstico clínico de ${textoDoenca(d, der)}.` : "___");
    if (textoAshworth(d)) L.push(`${textoAshworth(d)}.`);
  } else {
    L.push(`${maiusc(EXT[d.form.extensao] || "___")}.`);
    L.push(textoAshworth(d) ? `${textoAshworth(d)}.` : "Ashworth modificada: ___");
    L.push(der.compr.length ? `${textoCompr(d, der)}.` : "Comprometimento funcional, dor ou risco de deformidade: ___");
    L.push(textoReab(d) ? `${textoReab(d)}.` : "Reabilitação: ___");
  }
  L.push("", "CRITÉRIOS DE EXCLUSÃO");
  L.push(der.excluido ? `ATENÇÃO: há critério de exclusão marcado (${der.excluidos.map((e) => minusc(e.t)).join("; ")}).`
    : `Ausência dos critérios de exclusão do PCDT: ${der.exclLista.map((e) => minusc(e.t)).join("; ")}.`);
  L.push("", "TRATAMENTOS REALIZADOS");
  L.push(der.tratPrevio ? `${der.tratTexto}.` : der.tratPrevio === false ? "Sem tratamento prévio." : "___");
  if (textoUltima(d)) L.push(`${textoUltima(d)}.`);
  if (h.outrosMeds) L.push(`Outros medicamentos: ${minusc(semPonto(h.outrosMeds))}.`);
  L.push("", "PLANO DE APLICAÇÃO");
  if (der.plano.total) {
    L.push(`Apresentação de ${d.plano.produto} U. Dose total por sessão: ${nBR(der.plano.total)} U (${der.plano.frascos} frasco${der.plano.frascos > 1 ? "s" : ""}).`);
    der.plano.texto.split("; ").forEach((x) => L.push(`- ${maiusc(x)}`));
    L.push(d.plano.aplicacoes === 2 ? `Duas aplicações no semestre (1º e ${d.plano.segundoMes || 4}º mês), com intervalo mínimo de 3 meses.` : "Uma aplicação no semestre.");
  } else L.push("___");
  L.push("", "CONDUTA");
  L.push(der.itens.length ? `Solicito ${textoSolicitado(der, apresentacoes)}, conforme o Protocolo Clínico e Diretrizes Terapêuticas de ${der.q.pcdt} (${der.q.portaria}).` : "___");
  L.push(...fechoRelatorio(d, med));
  return L.join("\n");
}

/* configuração da solicitação de exames (aba Exames) */
export function configSolicitacao(pac, d, der) {
  const cerv = der.dis && !!d.form.formas?.cerv;
  const tag = (p) => {
    const s = der.exStatus.find((e) => e.id === p.ref);
    if (s) return s.sit.ok ? { txt: "já tem válido", cls: "bg-teal-100 text-teal-800" } : { txt: "obrigatório", cls: "bg-amber-100 text-amber-800" };
    if (cerv && (p.ref === "emg" || p.ref === "tccerv")) return { txt: "a critério médico", cls: "bg-slate-100 text-slate-600" };
    return null;
  };
  const cat = der.dis ? pedidos : pedidos.filter((p) => p.id === "bhcg" || p.id === "emg");
  const ids = cat.map((p) => p.id);
  const falta = cat.filter((p) => der.exStatus.some((e) => e.id === p.ref && !e.sit.ok)).map((p) => p.id);
  return {
    catalogo: pedidos,
    grupos: [{ id: "ex", nome: der.renovacao ? "Exames (a critério médico na renovação)" : "Exames de abertura", ids,
      atalho: falta.length ? { rot: "marcar obrigatórios", ids: falta } : null, tags: Object.fromEntries(cat.map((p) => [p.id, tag(p)])) }],
    motivoPadrao: `${maiusc(textoDoenca(d, der))}${d.cid ? ` — CID-10 ${d.cid}` : ""}. Exames para ${der.renovacao ? "monitoramento" : "abertura de processo"} de toxina botulínica pelo Componente Especializado, conforme PCDT.`,
    obsAPAC: anamneseLME(pac, d, der), cid: d.cid, diagnostico: cidDesc(d.cid),
  };
}
