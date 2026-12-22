import { cids, apresentacoes, confirmatorios, osserman, timoOpcoes, PORTARIA, pedidos } from "./dados.js";
import { textoGrupo } from "./processo.js";
import {
  fmt, minusc, maiusc, semPonto, fazCidDesc, inicioLivre, aberturaPaciente,
  textoSolicitado, cabecalhoRelatorio, fechoRelatorio,
} from "../textoComum.js";

export const cidDesc = fazCidDesc(cids);

const tempoDoenca = (h) => inicioLivre(h.inicio, "há");
const doenca = (d) => (d.cid === "G70.2" ? "miastenia congênita" : "miastenia gravis");

/* "anti-AChR positivo (5,2 nmol/L, 10/11/2026); eletroneuromiografia negativa (…)" */
export function textoConfirmacao(d, der) {
  return confirmatorios.filter((c) => der.res(c.id)).map((c) => {
    const r = d.exames[c.id];
    const par = [semPonto(r.resultado), r.data && fmt(r.data)].filter(Boolean).join(", ");
    return `${c.curto} ${c.opcoes.find(([v]) => v === r.res)[1].toLowerCase()}${par ? ` (${par})` : ""}`;
  }).join("; ");
}
export const textoClassificacao = (d) => [
  d.form.mgfa && `MGFA classe ${d.form.mgfa}`,
  d.form.osserman && `Osserman e Genkins ${minusc(osserman.find(([id]) => id === d.form.osserman)[1]).replace(/: (\S)/, (_, c) => ` (${c.toLowerCase()}`)})`,
].filter(Boolean).join("; ");
export const textoGrupos = (d, der) => der.grupos.map((g) => { const t = textoGrupo(d.form.grupos[g.id]); return `${g.id === "outros" ? "outros grupos" : g.nome.toLowerCase()}${t ? `: ${t}` : ""}`; }).join("; ");
export const textoTimo = (h) => (h.timo && h.timo !== "nao" ? `Imagem do mediastino: ${minusc(timoOpcoes.find(([id]) => id === h.timo)[1])}` : "");
export const textoPred = (h) => (h.prednisona ? `Em uso de prednisona${h.predDose ? ` ${semPonto(h.predDose)}` : ""}` : "");
export const textoJust = (d, der) => [der.justTexto && maiusc(der.justTexto), semPonto(d.form.justTxt)].filter(Boolean).map((t) => `${t}.`).join(" ");

/* campo 11 do LME */
export function anamneseLME(pac, d, der) {
  const h = d.hist, t = tempoDoenca(h), p = [];
  const add = (s) => s && p.push(`${maiusc(semPonto(s))}.`);
  add(`${aberturaPaciente(pac, der.idade)}${doenca(d)}${t ? `, ${t}` : ""}`);
  add(h.historia);
  add(textoGrupos(d, der) && `Acometimento de ${textoGrupos(d, der)}`);
  add(textoClassificacao(d));
  add(textoConfirmacao(d, der));
  add(textoTimo(h));
  if (der.tratTexto) add(`Tratamentos prévios: ${der.tratTexto}`);
  add(textoPred(h));
  if (textoJust(d, der)) p.push(`Justificativa: ${minusc(textoJust(d, der))}`);
  if (der.gestante) p.push("Gestante ou lactante.");
  if (!der.excluido) p.push("Sem critérios de exclusão do PCDT.");
  return p.join(" ");
}

/* relatório médico (alternativa ao formulário de acesso) */
export function textoRelatorio(pac, d, der, med) {
  const h = d.hist, t = tempoDoenca(h);
  const L = cabecalhoRelatorio({ titulo: "MIASTENIA GRAVIS", pac, idade: der.idade, cid: d.cid, cidDesc });
  L.push("", "HISTÓRIA CLÍNICA");
  L.push(`${maiusc(doenca(d))}${t ? `, ${t}` : ""}.${h.historia ? ` ${maiusc(semPonto(h.historia))}.` : ""}${h.comorbidades ? ` Comorbidades: ${minusc(semPonto(h.comorbidades))}.` : ""}`);
  if (der.grupos.length) L.push(`Acometimento de ${textoGrupos(d, der)}.`);
  if (textoClassificacao(d)) L.push(`Classificação: ${textoClassificacao(d)}.`);
  if (der.gestante) L.push("Gestante ou lactante.");
  L.push("", "CRITÉRIOS DE INCLUSÃO (PCDT)");
  const conf = textoConfirmacao(d, der);
  const prova = d.form.prova === "resp" ? "prova terapêutica com piridostigmina por três meses, com resposta" : "";
  if (d.cid === "G70.2") L.push(`Miastenia congênita.${conf ? ` ${maiusc(conf)}.` : ""}`);
  else if (der.confirmado) L.push(`Manifestações clínicas compatíveis com miastenia gravis, com confirmação diagnóstica: ${[conf, prova].filter(Boolean).join("; ")}.`);
  else L.push(conf ? `${maiusc(conf)}. ___` : "___");
  if (textoTimo(h)) L.push(`${textoTimo(h)}.`);
  L.push("", "CRITÉRIOS DE EXCLUSÃO");
  L.push(der.excluido ? "ATENÇÃO: há critério de exclusão marcado."
    : `Ausência de ${d.cid === "G70.2" ? "" : "outras formas de miastenia e de "}toxicidade ou contraindicação absoluta ao medicamento solicitado.`);
  L.push("", "TRATAMENTO MEDICAMENTOSO REALIZADO");
  L.push(der.tratPrevio ? `${der.tratTexto}.` : der.tratPrevio === false ? "Sem tratamento medicamentoso prévio." : "___");
  if (textoPred(h)) L.push(`${textoPred(h)}.`);
  if (h.outrosMeds) L.push(`Outros medicamentos: ${minusc(semPonto(h.outrosMeds))}.`);
  L.push("", "CONDUTA");
  L.push(der.itens.length ? `Solicito ${textoSolicitado(der, apresentacoes)}, conforme o Protocolo Clínico e Diretrizes Terapêuticas da Miastenia Gravis (${PORTARIA}).` : "___");
  if (textoJust(d, der)) L.push(`Justificativa: ${minusc(textoJust(d, der))}`);
  L.push(...fechoRelatorio(d, med));
  return L.join("\n");
}

/* configuração da solicitação de exames (aba Exames) */
export function configSolicitacao(pac, d, der) {
  const conf = pedidos.filter((p) => ["enmg", "achr", "musk", "timo"].includes(p.ref)).map((p) => p.id);
  const lab = pedidos.filter((p) => !conf.includes(p.id)).map((p) => p.id);
  const st = (id) => der.exStatus.find((e) => e.id === id);
  const temConf = der.feitoConf.length > 0;
  const tag = (id) => {
    const s = st(id);
    if (s) return s.sit.ok ? { txt: "já tem válido", cls: "bg-teal-100 text-teal-800" } : { txt: "obrigatório", cls: "bg-amber-100 text-amber-800" };
    if ((id === "enmg" || id === "achr") && !der.renovacao)
      return temConf ? { txt: "exigência cumprida", cls: "bg-teal-100 text-teal-800" } : { txt: "um dos dois", cls: "bg-amber-100 text-amber-800" };
    return null;
  };
  const tags = (ids) => Object.fromEntries(ids.map((id) => [id, tag(id)]));
  const grupos = [
    { id: "conf", nome: "Confirmação do diagnóstico e timo", ids: conf, tags: tags(conf) },
    { id: "lab", nome: der.renovacao ? "Monitoramento do medicamento" : "Exames de abertura", ids: lab,
      atalho: { rot: "marcar obrigatórios", ids: lab.filter((id) => st(id) && !st(id).sit.ok) }, tags: tags(lab) },
  ];
  return {
    catalogo: pedidos, grupos,
    motivoPadrao: `${maiusc(doenca(d))}${d.cid ? ` (CID-10 ${d.cid})` : ""}. Exames para ${der.renovacao ? "monitoramento" : "abertura de processo"} de medicamento do Componente Especializado, conforme PCDT.`,
    obsAPAC: anamneseLME(pac, d, der), cid: d.cid, diagnostico: cidDesc(d.cid),
  };
}

