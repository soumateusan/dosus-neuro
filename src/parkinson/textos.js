import { cids, apresentacoes, obrigatorios, suporte, alerta, inclusaoDDP, PORTARIA, pedidos } from "./dados.js";
import { idadeDe } from "../pacienteComum.jsx";
import {
  minusc, maiusc, semPonto, lista, fazCidDesc, inicioEm, textoCognitivo, aberturaPaciente,
  textoSolicitado, cabecalhoRelatorio, fechoRelatorio,
} from "../textoComum.js";

export const cidDesc = fazCidDesc(cids);

/* tempo de doença: campos de data (início da DP e da demência), via inicioEm() */

const baixa = (s) => semPonto(s).toLowerCase().replace("hz", "Hz").replace("mao", "MAO");
const sinais = (d) => obrigatorios.filter(([id]) => d.form.obrig?.[id]).map(([, n]) => baixa(n.replace(" (Obrigatório)", "").replace(": Clinicamente", "")));
const classifTxt = (f) => (f.classif ? `doença de Parkinson ${f.classif === "estabelecida" ? "clinicamente estabelecida" : "provável"}` : "");

/* campo 11 do LME */
export function anamneseLME(pac, d, der) {
  const h = d.hist, f = d.form, idade = idadeDe(pac);
  const p = [];
  p.push(`${aberturaPaciente(pac, idade)}${classifTxt(f) || "doença de Parkinson"}${h.inicioDP ? `, ${inicioEm(h.inicioDP)}` : ""}.`);
  const s = sinais(d);
  if (s.length) p.push(`Apresenta ${lista(s)}.`);
  if (h.sintomas) p.push(`${maiusc(semPonto(h.sintomas))}.`);
  if (h.levodopa) p.push(`Em uso de levodopa${h.levodopaDose ? ` (${semPonto(h.levodopaDose)})` : ""}.`);
  if (h.tratTexto) p.push(`Tratamentos prévios: ${minusc(semPonto(h.tratTexto))}.`);
  if (der.temRiv && f.ddp === "sim") {
    p.push(`Demência na doença de Parkinson${h.inicioDDP ? `, ${inicioEm(h.inicioDDP)}` : ""}, com comprometimento das atividades de vida diária, sem depressão maior, delírio ou outra causa para a perda cognitiva.`);
    const esc = textoCognitivo(pac, d, der);
    if (esc) p.push(`${esc}.`);
  }
  p.push("Preenche critérios do PCDT, sem critérios de exclusão ou contraindicações ao medicamento solicitado.");
  return p.join(" ");
}

/* relatório médico (alternativa ao formulário de acesso) */
export function textoRelatorio(pac, d, der, med) {
  const h = d.hist, f = d.form;
  const L = cabecalhoRelatorio({ titulo: "DOENÇA DE PARKINSON", pac, idade: idadeDe(pac), cid: "G20", cidDesc });
  L.push("", "HISTÓRIA CLÍNICA");
  L.push(`Diagnóstico de doença de Parkinson${h.inicioDP ? `, ${inicioEm(h.inicioDP)}` : ""}.${h.sintomas ? ` ${maiusc(semPonto(h.sintomas))}.` : ""}${h.estadio ? ` Estadiamento: ${semPonto(h.estadio)}.` : ""}${h.comorbidades ? ` Comorbidades: ${minusc(semPonto(h.comorbidades))}.` : ""}`);
  L.push("", "CRITÉRIOS DIAGNÓSTICOS (PCDT)");
  const s = sinais(d);
  L.push(`${s.length ? `Presentes: ${lista(s)}.` : "___"}${f.classif ? ` Classificação: ${classifTxt(f)}.` : ""}`);
  const sup = suporte.filter((_, i) => f.suporte[i]).map(baixa);
  if (sup.length) L.push(`Critérios de suporte: ${sup.join("; ")}.`);
  const al = alerta.filter((_, i) => f.alerta[i]).map(baixa);
  L.push(al.length ? `Sinais de alerta: ${al.join("; ")}.` : "Sem sinais de alerta (red flags).");
  L.push(der.excluido ? "ATENÇÃO: há critério de exclusão marcado." : "Sem critérios de exclusão.");
  if (f.ddp === "sim") {
    L.push("", "DEMÊNCIA NA DOENÇA DE PARKINSON");
    const incl = inclusaoDDP.filter((_, i) => f.inclDDP[i]).map((x) => minusc(semPonto(x)));
    L.push(`Demência na doença de Parkinson${h.inicioDDP ? `, ${inicioEm(h.inicioDDP)}` : ""}.${incl.length ? ` Critérios de inclusão: ${incl.join("; ")}.` : ""}`);
    const esc = textoCognitivo(pac, d, der, ". ");
    if (esc) L.push(`${esc}.`);
  }
  L.push("", "TRATAMENTO MEDICAMENTOSO");
  L.push(h.tratPrevio ? `${semPonto(h.tratTexto) || "Em tratamento para a doença"}.` : h.tratPrevio === false ? "Sem tratamento prévio para a doença." : "___");
  if (h.levodopa != null) L.push(h.levodopa ? `Em uso de levodopa${h.levodopaDose ? ` (${semPonto(h.levodopaDose)})` : ""}.` : "Sem uso de levodopa.");
  if (h.outrosMeds) L.push(`Outros medicamentos: ${minusc(semPonto(h.outrosMeds))}.`);
  L.push("", "CONTRAINDICAÇÕES");
  L.push(der.contraind ? "ATENÇÃO: contraindicação marcada no formulário." : "Sem contraindicações ao medicamento solicitado.");
  L.push("", "CONDUTA");
  L.push(der.itens.length ? `Solicito ${textoSolicitado(der, apresentacoes)}, conforme o Protocolo Clínico e Diretrizes Terapêuticas da Doença de Parkinson (${PORTARIA}).` : "___");
  L.push(...fechoRelatorio(d, med));
  return L.join("\n");
}

/* configuração da solicitação de exames (aba Exames) */
export function configSolicitacao(pac, d, der) {
  const ok = (ref) => der.exStatus.find((e) => e.id === ref)?.sit.ok;
  const obrig = der.exStatus.map((e) => e.id);
  const tag = (id) => (ok(id) ? { txt: "já tem válido", cls: "bg-teal-100 text-teal-800" } : obrig.includes(id) ? { txt: "obrigatório", cls: "bg-amber-100 text-amber-800" } : null);
  const ids = pedidos.map((p) => p.id);
  const grupos = [{ id: "lab", nome: "Exames por medicamento (rasagilina: TGO/TGP · amantadina: ureia/creatinina · clozapina: hemograma)", ids,
    atalho: { rot: "marcar obrigatórios", ids: obrig.filter((id) => !ok(id)) }, tags: Object.fromEntries(ids.map((id) => [id, tag(id)])) }];
  const etapa = d.tipo === "inicio" ? "abertura de processo" : "monitoramento";
  return {
    catalogo: pedidos, grupos,
    motivoPadrao: `Doença de Parkinson (CID-10 G20). Exames para ${etapa} de medicamento do Componente Especializado, conforme PCDT.`,
    obsAPAC: anamneseLME(pac, d, der), cid: "G20", diagnostico: cidDesc("G20"),
  };
}
