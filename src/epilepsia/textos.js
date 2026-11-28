import { cids, nomeCrise, inclusao, PORTARIA, pedidos, apresentacoes } from "./dados.js";
import { idadeDe } from "../pacienteComum.jsx";
import {
  fmt, minusc, maiusc, semPonto, fazCidDesc, tempoLivre, inicioLivre, aberturaPaciente,
  textoSolicitado, cabecalhoRelatorio, fechoRelatorio,
} from "../textoComum.js";

export const cidDesc = fazCidDesc(cids);

/* tempo de doença: idade de início, em campo livre.
   tempoDoenca → "aos 14 anos" (depois de "Início dos sintomas");
   inicioDoenca → "início aos 14 anos" (depois do diagnóstico). */
const tempoDoenca = (h) => tempoLivre(h.idadeInicio, "aos");
const inicioDoenca = (h) => inicioLivre(h.idadeInicio, "aos");

const textoCrises = (d, der) => {
  const l = der.crisesMarcadas.map((id) => nomeCrise[id]).filter(Boolean);
  if (d.crisesOutras?.trim()) l.push(semPonto(d.crisesOutras));
  return l.join("; ");
};
const textoEEG = (h) => (h.eegLaudo || h.eegData ? `EEG${h.eegData ? ` (${fmt(h.eegData)})` : ""}${h.eegLaudo ? `: ${semPonto(h.eegLaudo)}` : ""}` : "");
const textoRM = (h) => (h.rmLaudo || h.rmData ? `RM do encéfalo${h.rmData ? ` (${fmt(h.rmData)})` : ""}${h.rmLaudo ? `: ${semPonto(h.rmLaudo)}` : ""}` : "");
const textoEmUso = (der) => der.emUso.map((x) => x.nome.split("/")[0].toLowerCase()).join(" + ");
const sn = (x) => (x === "sim" ? "sim" : x === "nao" ? "não" : "—");

/* campo 11 do LME */
export function anamneseLME(pac, d, der) {
  const h = d.hist, idade = idadeDe(pac);
  const t = inicioDoenca(h);
  const p = [];
  p.push(`${aberturaPaciente(pac, idade)}epilepsia${t ? `, ${t}` : ""}${h.etiologia ? ` (${minusc(semPonto(h.etiologia))})` : ""}.`);
  const cr = textoCrises(d, der);
  if (cr) p.push(`Crises (ILAE 2017): ${cr}.`);
  if (h.frequencia) p.push(`Frequência: ${minusc(semPonto(h.frequencia))}.`);
  const ex = [textoEEG(h), textoRM(h)].filter(Boolean).join(". ");
  if (ex) p.push(`${ex}.`);
  const t2 = d.trat;
  if (t2.mono1 === "sim" || t2.mono2 === "sim") p.push(`Falha ou intolerância à ${t2.mono2 === "sim" ? "primeira e à segunda monoterapia" : "primeira monoterapia"}${h.tratTexto ? ` (${minusc(semPonto(h.tratTexto))})` : ""}.`);
  else if (h.tratTexto) p.push(`Tratamento prévio: ${minusc(semPonto(h.tratTexto))}.`);
  if (der.emUso.length) p.push(`Em uso: ${textoEmUso(der)}.`);
  if (d.tipo !== "inicio" && t2.justif) p.push(`Justificativa: ${minusc(semPonto(t2.justif))}.`);
  p.push("Diagnóstico estabelecido de epilepsia, sem critérios de exclusão do PCDT.");
  return p.join(" ");
}

/* relatório médico (alternativa ao formulário de acesso) */
export function textoRelatorio(pac, d, der, med) {
  const h = d.hist, t = d.trat;
  const tempo = tempoDoenca(h);
  const L = cabecalhoRelatorio({ titulo: "EPILEPSIA", pac, idade: idadeDe(pac), cid: d.cid, cidDesc });
  L.push("", "HISTÓRIA CLÍNICA");
  L.push((semPonto(h.descricao) ? `${semPonto(h.descricao)}.` : "___") + (tempo ? ` Início dos sintomas ${tempo}.` : "")
    + (h.etiologia ? ` Etiologia: ${minusc(semPonto(h.etiologia))}.` : "") + (h.frequencia ? ` Frequência das crises: ${minusc(semPonto(h.frequencia))}.` : "")
    + (h.ultimaCrise ? ` Última crise: ${semPonto(h.ultimaCrise)}.` : "") + (h.comorbidades ? ` Comorbidades: ${minusc(semPonto(h.comorbidades))}.` : ""));
  L.push("", "DIAGNÓSTICO E CLASSIFICAÇÃO DAS CRISES (ILAE 2017)");
  const cr = textoCrises(d, der);
  L.push(cr ? `${maiusc(cr)}.` : "___");
  const incl = inclusao.filter((_, i) => d.incl[i]).map((x) => minusc(semPonto(x)));
  if (incl.length) L.push(`Critério de inclusão: ${incl.join("; ")}.`);
  const ex = [textoEEG(h), textoRM(h)].filter(Boolean);
  if (ex.length) L.push(`${ex.join(". ")}.`);
  L.push("", "TRATAMENTO MEDICAMENTOSO");
  L.push(`Primeira monoterapia com intolerância ou falha: ${sn(t.mono1)}. Segunda monoterapia com intolerância ou falha: ${sn(t.mono2)}. Em associação medicamentosa: ${sn(t.assoc)}.`);
  if (h.tratTexto) L.push(`Tratamentos realizados: ${minusc(semPonto(h.tratTexto))}.`);
  if (der.emUso.length) L.push(`Fármacos antiepilépticos em uso: ${textoEmUso(der)}.`);
  if (t.justif) L.push(`Justificativa da associação: ${minusc(semPonto(t.justif))}.`);
  L.push("", "CRITÉRIOS DE EXCLUSÃO");
  L.push("Diagnóstico de epilepsia estabelecido, sem suspeita de eventos paroxísticos não epilépticos. Sem intolerância, hipersensibilidade ou contraindicação ao medicamento solicitado.");
  L.push("", "CONDUTA");
  L.push(der.itens.length ? `Solicito ${textoSolicitado(der, apresentacoes)}, conforme o Protocolo Clínico e Diretrizes Terapêuticas da Epilepsia (${PORTARIA.replace("PORTARIA CONJUNTA", "Portaria Conjunta").replace(" DE JUNHO DE ", " de junho de ").replace(", DE ", ", de ")}).` : "___");
  L.push(...fechoRelatorio(d, med));
  return L.join("\n");
}

/* configuração da solicitação de exames (aba Exames) */
const MONIT = ["hemo", "plaq", "tgp", "tgo", "na", "k", "ct", "hdl", "ldl", "tg", "vitd", "tsh", "t4"];
export function configSolicitacao(pac, d, der) {
  const ok = (ref) => der.exStatus.find((e) => e.id === ref)?.sit.ok;
  const tagOk = { txt: "já tem válido", cls: "bg-teal-100 text-teal-800" };
  const grupos = [
    { id: "diag", nome: "Diagnóstico (não obrigatórios; RM só para epilepsia focal refratária)", ids: ["eeg", "rm"] },
    { id: "monit", nome: "Monitoramento anual", ids: MONIT, atalho: { rot: "marcar todos", ids: MONIT } },
  ].map((g) => ({ ...g, tags: Object.fromEntries(g.ids.map((id) => [id, ok(pedidos.find((p) => p.id === id).ref) ? tagOk : null])) }));
  const etapa = d.tipo === "inicio" ? "abertura de processo" : "monitoramento";
  const motivoPadrao = d.cid
    ? `Epilepsia (CID-10 ${d.cid}). Exames para ${etapa} de medicamento do Componente Especializado, conforme PCDT.`
    : `Epilepsia. Exames para ${etapa} de medicamento do Componente Especializado, conforme PCDT.`;
  return { catalogo: pedidos, grupos, motivoPadrao, obsAPAC: anamneseLME(pac, d, der), cid: d.cid, diagnostico: cidDesc(d.cid) };
}
