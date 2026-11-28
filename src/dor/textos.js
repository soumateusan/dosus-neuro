import { cids, apresentacoes, degraus, PORTARIA, pedidos } from "./dados.js";
import {
  minusc, maiusc, semPonto, lista, fazCidDesc, inicioEm, emData, aberturaPaciente,
  textoSolicitado, cabecalhoRelatorio, fechoRelatorio,
} from "../textoComum.js";

export const cidDesc = fazCidDesc(cids);

/* tempo de doença: campo de data (início da dor), via inicioEm() */

/* tipo de dor com a localização da osteoartrite */
function tipoTexto(d, der) {
  if (!der.tipoNome) return "dor crônica";
  if (d.form.tipoDor === "oa") {
    const l = ["joelho", "quadril"].filter((x) => d.form.oaLocal?.[x]);
    return `dor crônica por osteoartrite${l.length ? ` de ${lista(l)}` : ""}`;
  }
  return `${minusc(der.tipoNome)} crônica`;
}

/* resultado das escalas em uma frase */
const textoEscalas = (d, der) => {
  const sc = der.sc, p = [];
  if (sc.descritor || sc.eva != null) p.push(`intensidade: ${[sc.descritor && minusc(sc.descritor), sc.eva != null && `EVA ${sc.eva}/10`].filter(Boolean).join(", ")}`);
  if (sc.lanssOk) p.push(`LANSS ${sc.lanssTotal}/24 (mecanismos neuropáticos ${sc.lanssNeuro ? "prováveis" : "improváveis"})`);
  if (sc.dn4Ok) p.push(`DN4 ${sc.dn4Total}/10 (${sc.dn4Neuro ? "dor neuropática" : "dor nociceptiva"})`);
  return p.length ? `${p.join("; ")}${emData(d.esc.data)}` : "";
};

/* campo 11 do LME */
export function anamneseLME(pac, d, der) {
  const h = d.hist, f = d.form, idade = der.idade;
  const p = [];
  p.push(`${aberturaPaciente(pac, idade)}${tipoTexto(d, der)}${h.inicio ? `, ${inicioEm(h.inicio)}` : ""}${f.duracao === "mais" ? ", com duração superior a três meses" : ""}.`);
  if (h.historia) p.push(`${maiusc(semPonto(h.historia))}.`);
  const esc = textoEscalas(d, der);
  if (esc) p.push(`${maiusc(esc)}.`);
  if (f.tipoDor === "oncologica" && f.degrau) p.push(`Escada analgésica: ${minusc(degraus.find(([id]) => id === f.degrau)[1])}.`);
  if (der.tratTexto) p.push(`Tratamentos prévios: ${semPonto(der.tratTexto)}.`);
  p.push("Sem intolerância ou contraindicação ao medicamento solicitado.");
  return p.join(" ");
}

/* relatório médico (alternativa ao formulário de acesso) */
export function textoRelatorio(pac, d, der, med) {
  const h = d.hist, f = d.form;
  const L = cabecalhoRelatorio({ titulo: "DOR CRÔNICA", pac, idade: der.idade, cid: d.cid, cidDesc });
  L.push("", "HISTÓRIA CLÍNICA");
  L.push(`${maiusc(tipoTexto(d, der))}${h.inicio ? `, ${inicioEm(h.inicio)}` : ""}${f.duracao === "mais" ? ", com duração superior a três meses" : ""}.${h.historia ? ` ${maiusc(semPonto(h.historia))}.` : ""}${h.comorbidades ? ` Comorbidades: ${minusc(semPonto(h.comorbidades))}.` : ""}`);
  const esc = textoEscalas(d, der);
  L.push(esc ? `${maiusc(esc)}.` : "Escalas: ___");
  if (f.tipoDor === "oncologica" && f.degrau) L.push(`Escada analgésica da OMS: ${minusc(degraus.find(([id]) => id === f.degrau)[1])}.`);
  L.push("", "TRATAMENTO MEDICAMENTOSO REALIZADO");
  L.push(der.tratPrevio ? `${semPonto(der.tratTexto)}.` : der.tratPrevio === false ? "Sem tratamento medicamentoso prévio." : "___");
  if (h.outrosMeds) L.push(`Em uso: ${minusc(semPonto(h.outrosMeds))}.`);
  L.push("", "CRITÉRIOS DO PCDT");
  L.push([
    f.duracao === "mais" ? "Preenche o critério de inclusão (dor crônica com duração de três meses ou mais)." : "Duração da dor: ___",
    f.intolerancia === false ? "Sem intolerância ou contraindicação ao medicamento solicitado (ausência de critério de exclusão)."
      : f.intolerancia ? "ATENÇÃO: há intolerância ou contraindicação ao medicamento." : "",
  ].filter(Boolean).join(" "));
  L.push("", "CONDUTA");
  L.push(der.itens.length ? `Solicito ${textoSolicitado(der, apresentacoes)}, conforme o Protocolo Clínico e Diretrizes Terapêuticas da Dor Crônica (${PORTARIA}), associado a medidas não medicamentosas.` : "___");
  L.push(...fechoRelatorio(d, med));
  return L.join("\n");
}

/* configuração da solicitação de exames (aba Exames) */
export function configSolicitacao(pac, d, der) {
  const ids = pedidos.map((p) => p.id);
  const grupos = [{ id: "monit", nome: "Monitoramento anual (hemograma, função renal e hepática, sódio, potássio, lipídios)", ids,
    atalho: { rot: "marcar todos", ids } }];
  return {
    catalogo: pedidos, grupos,
    motivoPadrao: `Dor crônica${d.cid ? ` (CID-10 ${d.cid})` : ""}. Exames de monitoramento de medicamento do Componente Especializado, conforme PCDT.`,
    obsAPAC: anamneseLME(pac, d, der), cid: d.cid, diagnostico: cidDesc(d.cid),
  };
}
