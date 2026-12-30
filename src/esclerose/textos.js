import { cids, apresentacoes, familias, formas, dispEspaco, dispTempo, exames, PORTARIA, pedidos } from "./dados.js";
import {
  fmt, minusc, maiusc, semPonto, fazCidDesc, inicioLivre, aberturaPaciente, lista,
  textoSolicitado, cabecalhoRelatorio, fechoRelatorio,
} from "../textoComum.js";

export const cidDesc = fazCidDesc(cids);
const marcados = (ops, o) => lista(ops.filter(([id]) => o?.[id]).map(([, , t]) => t));

const doenca = (d) => (d.form.forma === "CIS" ? "síndrome clinicamente isolada (CIS)"
  : `esclerose múltipla${d.form.forma ? `, ${formas.find(([id]) => id === d.form.forma)[2]}` : ""}`);
const atividade = (d) => (d.form.atividade === "alta" ? "alta atividade" : d.form.atividade === "baixa" ? "baixa ou moderada atividade" : "");

/* "1 surto e 1 lesão, com disseminação no espaço por ressonância magnética e no tempo por bandas oligoclonais no líquor" */
export function textoMcDonald(d, der) {
  const m = der.mcd;
  if (!m) return "";
  const esp = m.espaco ? marcados(dispEspaco, d.form.espaco) : "", tmp = m.tempo ? marcados(dispTempo, d.form.tempo) : "";
  const dis = [esp && `no espaço por ${esp}`, tmp && `no tempo por ${tmp}`].filter(Boolean).join(" e ");
  return `${m.surtos} e ${m.lesoes}${dis ? `, com disseminação ${dis}` : ""}`;
}
export const textoEDSS = (d, der) => (der.edssTxt ? `EDSS ${der.edssTxt}${d.edss.data ? ` (${fmt(d.edss.data)})` : ""}` : "");

/* exames com resultado digitado: "hemograma completo: normal (10/12/2026)" */
const textoExames = (d) => exames.filter((e) => e.id !== "rm" && d.exames[e.id]?.feito && semPonto(d.exames[e.id].resultado))
  .map((e) => { const r = d.exames[e.id]; return `${minusc(e.nome.replace(" (prova tuberculínica)", ""))}: ${semPonto(r.resultado)}${r.data ? ` (${fmt(r.data)})` : ""}`; }).join("; ");
function textoRM(d) {
  const r = d.exames.rm || {};
  const t = [semPonto(d.hist.rm), r.feito && semPonto(r.resultado)].filter(Boolean).join("; ");
  return t ? `Ressonância magnética${r.feito && r.data ? ` (${fmt(r.data)})` : ""}: ${minusc(t)}` : "";
}
export function textoMudanca(d) {
  const m = d.form.mud || {}, rot = { intol: "intolerância", adv: "reações adversas", adesao: "falta de adesão", falha: "falha terapêutica" };
  return Object.keys(rot).filter((k) => m[k]?.on).map((k) => `${rot[k]}${semPonto(m[k].txt) ? ` (${semPonto(m[k].txt)})` : ""}`).join("; ");
}

/* campo 11 do LME */
export function anamneseLME(pac, d, der) {
  const h = d.hist, t = inicioLivre(h.inicio, "há"), p = [];
  const add = (s) => s && p.push(`${maiusc(semPonto(s))}.`);
  add(`${aberturaPaciente(pac, der.idade)}${doenca(d)}${t ? `, ${t}` : ""}`);
  add(h.historia);
  add(h.surtos && `Surtos no último ano: ${minusc(h.surtos)}`);
  add([textoEDSS(d, der), atividade(d)].filter(Boolean).join("; "));
  add(textoMcDonald(d, der) && `McDonald 2017: ${textoMcDonald(d, der)}`);
  add(textoRM(d));
  if (der.tratTexto) add(`Tratamentos prévios: ${der.tratTexto}`);
  if (der.troca && textoMudanca(d)) add(`Motivo da mudança: ${textoMudanca(d)}`);
  if (der.renovacao && h.adversos) add(`Eventos adversos: ${minusc(h.adversos)}`);
  if (der.gestante) p.push("Gestante ou lactante.");
  if (!der.excluido) p.push("Sem critérios de exclusão do PCDT.");
  return p.join(" ");
}

/* relatório do neurologista (alternativa ao formulário de acesso) */
export function textoRelatorio(pac, d, der, med) {
  const h = d.hist, f = d.form, t = inicioLivre(h.inicio, "há");
  const L = cabecalhoRelatorio({ titulo: "ESCLEROSE MÚLTIPLA", pac, idade: der.idade, cid: d.cid, cidDesc });
  L.push("", "HISTÓRIA CLÍNICA");
  L.push(`${maiusc(doenca(d))}${t ? `, ${t}` : ""}.${h.historia ? ` ${maiusc(semPonto(h.historia))}.` : ""}${h.comorbidades ? ` Comorbidades: ${minusc(semPonto(h.comorbidades))}.` : ""}`);
  if (h.surtos) L.push(`Surtos no último ano: ${minusc(semPonto(h.surtos))}.`);
  L.push(`${textoEDSS(d, der) || "EDSS ___"}. Doença de ${atividade(d) || "___"}.`);
  if (der.gestante) L.push("Gestante ou lactante.");
  L.push("", "DIAGNÓSTICO (MCDONALD 2017, REVISADO E ADAPTADO)");
  L.push(der.mcd ? `Critérios de McDonald atendidos: ${textoMcDonald(d, der)}.` : "___");
  if (textoRM(d)) L.push(`${textoRM(d)}.`);
  if (textoExames(d)) L.push(`Exames: ${textoExames(d)}.`);
  L.push("", "CRITÉRIOS DE EXCLUSÃO");
  L.push(der.excluido ? `ATENÇÃO: ${[...der.exclusoes, ...der.contras].join("; ")}.`
    : `Ausência dos critérios de exclusão do PCDT: sem intolerância, hipersensibilidade ou contraindicação ao medicamento solicitado, sem forma primariamente progressiva, sem alteração hepática ou linfopenia impeditivas${der.linf != null ? ` (linfócitos ${der.linf.toLocaleString("pt-BR")}/mm³)` : ""}.`);
  if (f.lemp === false) L.push("Sem diagnóstico de leucoencefalopatia multifocal progressiva (LEMP).");
  if (der.tem("fing") && !der.excluido) L.push(`Sem contraindicação ao fingolimode. Ausentes: ${familias.fing.contra.map(minusc).join("; ")}.`);
  L.push("", "TRATAMENTOS PRÉVIOS");
  L.push(der.tratTexto ? `${der.tratTexto}.` : der.tratPrevio === false ? "Sem uso prévio de medicamento modificador do curso da doença." : "___");
  if (der.renovacao && h.adversos) L.push(`Eventos adversos: ${minusc(semPonto(h.adversos))}.`);
  if (h.outrosMeds) L.push(`Outros medicamentos: ${minusc(semPonto(h.outrosMeds))}.`);
  L.push("", "CONDUTA");
  L.push(der.itens.length ? `${der.renovacao ? "Solicito a continuidade de" : "Solicito"} ${textoSolicitado(der, apresentacoes)}, conforme o Protocolo Clínico e Diretrizes Terapêuticas da Esclerose Múltipla (${PORTARIA}).` : "___");
  if (der.troca && textoMudanca(d)) L.push(`Motivo da mudança no tratamento: ${textoMudanca(d)}.`);
  L.push(...fechoRelatorio(d, med));
  return L.join("\n");
}

/* configuração da solicitação de exames (aba Exames) */
export function configSolicitacao(pac, d, der) {
  const lab = pedidos.filter((p) => p.grupo === "lab").map((p) => p.id);
  const img = pedidos.filter((p) => p.grupo !== "lab").map((p) => p.id);
  const ref = (id) => pedidos.find((p) => p.id === id).ref;
  const st = (id) => der.exStatus.find((e) => e.id === ref(id));
  const tags = (ids) => Object.fromEntries(ids.map((id) => {
    const s = st(id);
    return [id, !s ? null : s.sit.ok ? { txt: "já tem válido", cls: "bg-teal-100 text-teal-800" }
      : { txt: ref(id) === "tb" ? "um dos dois" : "obrigatório", cls: "bg-amber-100 text-amber-800" }];
  }));
  /* PPD e IGRA cumprem a mesma exigência: o atalho marca só o PPD */
  const pend = (ids) => ids.filter((id) => id !== "igra" && st(id) && !st(id).sit.ok);
  const grupos = [
    { id: "img", nome: "Imagem e outros", ids: img, atalho: { rot: "marcar obrigatórios", ids: pend(img) }, tags: tags(img) },
    { id: "lab", nome: der.renovacao ? "Monitoramento do medicamento" : "Laboratório", ids: lab, atalho: { rot: "marcar obrigatórios", ids: pend(lab) }, tags: tags(lab) },
  ];
  return {
    catalogo: pedidos, grupos,
    motivoPadrao: `${maiusc(doenca(d))} (CID-10 ${d.cid || "G35"}). Exames para ${der.renovacao ? "monitoramento" : "abertura de processo"} de medicamento do Componente Especializado, conforme PCDT.`,
    obsAPAC: anamneseLME(pac, d, der), cid: d.cid, diagnostico: cidDesc(d.cid),
  };
}
