import { cids, apresentacoes, degraus, PORTARIA, pedidos } from "./dados.js";

const fmt = (iso) => (iso && /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso.split("-").reverse().join("/") : iso || "");
const minusc = (s) => (/^[A-ZÀ-Ý]{2}/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
const maiusc = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const semPonto = (s) => String(s || "").trim().replace(/[.;]\s*$/, "");
const sexoTxt = (p) => (p.sexo === "F" ? "sexo feminino" : p.sexo === "M" ? "sexo masculino" : "");

export const cidDesc = (cod) => cids.find((c) => c.cod === cod)?.desc || "";

const textoSolicitado = (der) => der.fams.map((f) => {
  const aps = [...new Set(der.itens.map((i) => i.ap).filter((ap) => apresentacoes[ap].fam === f))];
  return aps.map((ap) => apresentacoes[ap].lme).join(" e ");
}).join("; ");

/* tipo de dor com a localização da osteoartrite */
function tipoTexto(d, der) {
  if (!der.tipoNome) return "dor crônica";
  if (d.form.tipoDor === "oa") {
    const l = ["joelho", "quadril"].filter((x) => d.form.oaLocal?.[x]);
    return `dor crônica por osteoartrite${l.length ? ` de ${l.join(" e ")}` : ""}`;
  }
  return `${minusc(der.tipoNome)} crônica`;
}

/* resultado das escalas em uma frase */
export function textoEscalas(d, der) {
  const sc = der.sc, p = [];
  if (sc.descritor || sc.eva != null) p.push(`intensidade: ${[sc.descritor && minusc(sc.descritor), sc.eva != null && `EVA ${sc.eva}/10`].filter(Boolean).join(", ")}`);
  if (sc.lanssOk) p.push(`LANSS ${sc.lanssTotal}/24 (mecanismos neuropáticos ${sc.lanssNeuro ? "prováveis" : "improváveis"})`);
  if (sc.dn4Ok) p.push(`DN4 ${sc.dn4Total}/10 (${sc.dn4Neuro ? "dor neuropática" : "dor nociceptiva"})`);
  return p.length ? `${p.join("; ")}${d.esc.data ? ` — ${fmt(d.esc.data)}` : ""}` : "";
}

export function anamneseLME(pac, d, der) {
  const h = d.hist, f = d.form, idade = der.idade;
  const p = [];
  p.push(`Paciente${idade ? ` de ${idade} anos` : ""}${sexoTxt(pac) ? `, ${sexoTxt(pac)}` : ""}, com ${tipoTexto(d, der)}${f.duracao === "mais" ? " há mais de 3 meses" : ""}${h.inicio ? ` (início em ${fmt(h.inicio)})` : ""}.`);
  if (h.historia) p.push(`${maiusc(semPonto(h.historia))}.`);
  const esc = textoEscalas(d, der);
  if (esc) p.push(`${maiusc(esc)}.`);
  if (f.tipoDor === "oncologica" && f.degrau) p.push(`Escada analgésica: ${minusc(degraus.find(([id]) => id === f.degrau)[1])}.`);
  if (der.tratTexto) p.push(`Tratamentos prévios: ${der.tratTexto}.`);
  p.push("Sem intolerância ou contraindicação ao medicamento solicitado.");
  return p.join(" ");
}

export function textoRelatorio(pac, d, der, med) {
  const h = d.hist, f = d.form, idade = der.idade;
  const L = ["RELATÓRIO MÉDICO — DOR CRÔNICA", ""];
  L.push(`Paciente: ${pac.nome || "_______________"}${idade ? `, ${idade} anos` : ""}${sexoTxt(pac) ? `, ${sexoTxt(pac)}` : ""}.`);
  if (pac.cns || pac.cpf) L.push([pac.cns && `CNS ${pac.cns}`, pac.cpf && `CPF ${pac.cpf}`].filter(Boolean).join(" · ") + ".");
  L.push(`CID-10: ${d.cid ? `${d.cid} — ${cidDesc(d.cid)}` : "___"}.`);
  L.push("", "HISTÓRIA CLÍNICA");
  L.push(`${maiusc(tipoTexto(d, der))}${f.duracao === "mais" ? ", com duração superior a três meses" : ""}${h.inicio ? ` (início em ${fmt(h.inicio)})` : ""}.${h.historia ? ` ${maiusc(semPonto(h.historia))}.` : ""}${h.comorbidades ? ` Comorbidades: ${minusc(semPonto(h.comorbidades))}.` : ""}`);
  const esc = textoEscalas(d, der);
  L.push(esc ? `Escalas: ${esc}.` : "Escalas: ___");
  if (f.tipoDor === "oncologica" && f.degrau) L.push(`Escada analgésica da OMS: ${minusc(degraus.find(([id]) => id === f.degrau)[1])}.`);
  L.push("", "TRATAMENTO MEDICAMENTOSO REALIZADO");
  L.push(der.tratPrevio ? `${der.tratTexto}.` : der.tratPrevio === false ? "Sem tratamento medicamentoso prévio." : "___");
  if (h.outrosMeds) L.push(`Em uso: ${minusc(semPonto(h.outrosMeds))}.`);
  L.push("", "CRITÉRIOS DO PCDT");
  L.push(`${f.duracao === "mais" ? "Preenche o critério de inclusão (dor crônica com duração de três meses ou mais)." : "Duração da dor: ___"} ${f.intolerancia === false ? "Sem intolerância ou contraindicação ao medicamento solicitado (ausência de critério de exclusão)." : f.intolerancia ? "ATENÇÃO: há intolerância ou contraindicação ao medicamento." : ""}`.trim());
  L.push("", "CONDUTA");
  L.push(der.itens.length ? `Solicito ${textoSolicitado(der)}, conforme o Protocolo Clínico e Diretrizes Terapêuticas da Dor Crônica (${PORTARIA}), associado a medidas não medicamentosas.` : "___");
  if (d.rel.extra) L.push("", d.rel.extra.trim());
  L.push("", `${med.cidade ? `${med.cidade}, ` : ""}${fmt(d.lme.data)}`);
  L.push(`${med.nome || "_______________"} — CRM ${med.crm || "____"}/${med.uf || "__"}`);
  return L.join("\n");
}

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
