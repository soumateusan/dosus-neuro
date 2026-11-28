import { apresentacoes, cids, criterios, acessoTxt, PORTARIA, todosExames, pedidos } from "./dados.js";
import { idadeDe } from "../pacienteComum.jsx";
import {
  fmt, v, minusc, semPonto, lista, fazCidDesc, tempoLivre, textoCognitivo, aberturaPaciente,
  medsSolicitados, cabecalhoRelatorio, fechoRelatorio,
} from "../textoComum.js";

export const cidDesc = fazCidDesc(cids);

/* tempo de doença: campo livre ("há cerca de 3 anos") */
const tempoDoenca = (h) => tempoLivre(h.inicio, "há");

const textoNeuro = (d) => {
  const h = d.hist;
  if (!h.neuroLaudo && !h.neuroData) return "";
  const tipo = h.neuroTipo === "TC" ? "TC de crânio" : "RM de encéfalo";
  return `${tipo}${h.neuroData ? ` (${fmt(h.neuroData)})` : ""}${h.neuroLaudo ? `: ${semPonto(h.neuroLaudo)}` : ""}`;
};

const textoExames = (d) => {
  const feitos = todosExames.filter((e) => e.id !== "img" && d.exames[e.id]?.feito);
  return feitos.map((e) => {
    const r = d.exames[e.id];
    return `${e.nome}${r.resultado ? ` ${semPonto(r.resultado)}` : ""}${r.data ? ` (${fmt(r.data)})` : ""}`;
  }).join("; ");
};

/* "donepezila 5 mg e 10 mg (comprimido), associada a memantina 10 mg (comprimido revestido)" */
const textoTratamento = (der) => {
  const p = medsSolicitados(der, apresentacoes, true);
  return p.length > 1 ? `${p[0]}, associada a ${lista(p.slice(1))}` : p[0] || "";
};

/* campo 11 do LME — curto e objetivo */
export function anamneseLME(pac, d, der) {
  const idade = idadeDe(pac);
  const h = d.hist;
  const t = tempoDoenca(h);
  const partes = [];
  partes.push(`${aberturaPaciente(pac, idade)}quadro de declínio cognitivo progressivo, de início insidioso${t ? ` ${t}` : ""}${h.queixas ? `, caracterizado por ${minusc(semPonto(h.queixas))}` : ""}.`);
  if (h.funcional) partes.push(`Repercussão funcional: ${minusc(semPonto(h.funcional))}.`);
  const aval = textoCognitivo(pac, d, der);
  if (aval) partes.push(`${aval}.`);
  const neuro = textoNeuro(d);
  if (neuro) partes.push(`${neuro}.`);
  if (d.tipo === "continuidade") partes.push(`Em tratamento, ${h.estab === "sim" ? "com estabilização ou melhora clínica" : h.estab === "nao" ? "sem estabilização clínica" : "em reavaliação"}.`);
  partes.push("Preenche critérios do PCDT da Doença de Alzheimer, sem critérios de exclusão ou contraindicações ao tratamento.");
  return partes.join(" ");
}

/* relatório médico (alternativa ao formulário de acesso) */
export function textoRelatorio(pac, d, der, med) {
  const h = d.hist;
  const a = d.acesso;
  const t = tempoDoenca(h);
  const L = cabecalhoRelatorio({ titulo: "DOENÇA DE ALZHEIMER", pac, idade: idadeDe(pac), cid: d.cid, cidDesc });
  L.push("", "HISTÓRIA CLÍNICA");
  L.push(`Quadro de declínio cognitivo progressivo, de início insidioso${t ? ` ${t}` : ""}${h.queixas ? `, caracterizado por ${minusc(semPonto(h.queixas))}` : ""}.` +
    (h.funcional ? ` Repercussão funcional: ${minusc(semPonto(h.funcional))}.` : "") +
    (h.comorbidades ? ` Comorbidades: ${minusc(semPonto(h.comorbidades))}.` : "") +
    (h.medicamentos ? ` Medicamentos em uso: ${minusc(semPonto(h.medicamentos))}.` : ""));
  L.push("", "AVALIAÇÃO COGNITIVA E EXAMES");
  const aval = textoCognitivo(pac, d, der, ". ");
  const neuro = textoNeuro(d);
  const lab = textoExames(d);
  if (!aval && !neuro && !lab) L.push("___");
  if (aval) L.push(`${aval}.`);
  if (neuro) L.push(`${neuro}.`);
  if (lab) L.push(`Exames laboratoriais: ${lab}.`);
  L.push("", "TRATAMENTO MEDICAMENTOSO REALIZADO");
  L.push(h.tratPrevio ? `${semPonto(h.tratTexto) || "Em tratamento prévio para a doença"}.` : h.tratPrevio === false ? "Sem tratamento prévio específico para a doença." : "___");
  if (d.tipo === "continuidade") L.push(`Em continuidade de tratamento, ${h.estab === "sim" ? "com estabilização ou melhora clínica" : h.estab === "nao" ? "sem estabilização ou melhora clínica" : "em reavaliação"}.`);
  L.push("", "CRITÉRIOS DE INCLUSÃO (PCDT)");
  const incl = [];
  if (a.a.every(Boolean)) incl.push("Apresenta sintomas cognitivos/comportamentais que interferem nas atividades usuais, representam declínio em relação ao nível prévio e não são explicados por delirium ou doença psiquiátrica maior.");
  const b = acessoTxt.b.filter((_, i) => a.b[i]).map((x) => minusc(semPonto(x)));
  if (b.length) incl.push(`Características clínicas: ${b.join("; ")}.`);
  if (der.crit && der.avaliacao) {
    const c = criterios.find((x) => x.id === der.crit);
    incl.push(`Escores para ${minusc(c.nome)}: MEEM ${der.meem.total} (faixa exigida ${der.avaliacao.faixa[0]}–${der.avaliacao.faixa[1]} para escolaridade ${der.escBaixa ? "≤ 4" : "> 4"} anos) e CDR ${v(der.cdr.global)} (exigido ${c.cdr.join(" ou ")})${der.avaliacao.ok ? "." : " — ATENÇÃO: fora da faixa do PCDT."}`);
  }
  L.push(incl.length ? incl.join("\n") : "___");
  L.push("", "CRITÉRIOS DE EXCLUSÃO E CONTRAINDICAÇÕES");
  const excl = acessoTxt.excl.filter((_, i) => a.excl[i]);
  L.push(excl.length ? `Presente(s): ${excl.map((x) => minusc(semPonto(x))).join("; ")}.`
    : a.exclNenhuma ? "Não apresenta doença cerebrovascular importante, características de demência com corpos de Lewy, de demência frontotemporal variante comportamental ou de afasia progressiva primária, nem outra doença ou medicamento com efeito substancial sobre a cognição." : "___");
  const ci = [];
  if (a.adesao === "incapaz") ci.push("incapacidade de adesão ao tratamento");
  acessoTxt.iache.forEach((x, i) => a.iache[i] && ci.push(minusc(semPonto(x))));
  if (a.gal === "sim") ci.push(minusc(semPonto(acessoTxt.gal[0])));
  if (a.mem === "sim") ci.push(minusc(semPonto(acessoTxt.mem[0])));
  L.push(ci.length ? `Contraindicação(ões) presente(s): ${ci.join("; ")}.` : "Sem contraindicações ao medicamento solicitado e sem incapacidade de adesão ao tratamento.");
  L.push("", "CONDUTA");
  L.push(der.itens.length ? `Solicito ${textoTratamento(der)}, conforme o Protocolo Clínico e Diretrizes Terapêuticas da Doença de Alzheimer (${PORTARIA.replace("PORTARIA CONJUNTA", "Portaria Conjunta").replace(", DE ", ", de ").replace(" DE NOVEMBRO DE ", " de novembro de ")}).` : "___");
  L.push(...fechoRelatorio(d, med));
  return L.join("\n");
}

/* configuração da solicitação de exames (aba Exames) */
const tagObrig = { txt: "obrigatório", cls: "bg-amber-100 text-amber-800" };
const tagOk = { txt: "já tem válido", cls: "bg-teal-100 text-teal-800" };

export function configSolicitacao(pac, d, der) {
  const ok = (ref) => der.exStatus.find((e) => e.id === ref)?.sit.ok;
  const ref = (id) => pedidos.find((p) => p.id === id).ref;
  const obrigIds = [];
  if (der.fams.includes("gal")) obrigIds.push("creat", "tgo", "tgp");
  else if (der.fams.includes("mem")) obrigIds.push("creat");
  const tag = (id) => (ok(ref(id)) ? tagOk : id === "rm" || id === "tc" || obrigIds.includes(id) ? tagObrig : null);
  const complementares = pedidos.filter((p) => p.grupo === "lab" && !obrigIds.includes(p.id)).map((p) => p.id);
  const grupos = [
    { id: "img", nome: "Neuroimagem (obrigatória: TC ou, de preferência, RM)", ids: ["rm", "tc"] },
    ...(obrigIds.length ? [{ id: "obrig", nome: `Obrigatórios para ${der.nomesFam.join(" + ")}`, ids: obrigIds,
      atalho: { rot: "marcar pendentes", ids: obrigIds.filter((id) => !ok(ref(id))) } }] : []),
    { id: "compl", nome: "Complementares (PCDT, a critério médico)", ids: complementares, atalho: { rot: "marcar todos", ids: complementares } },
  ].map((g) => ({ ...g, tags: Object.fromEntries(g.ids.map((id) => [id, tag(id)])) }));
  const etapa = d.tipo === "inicio" ? "abertura de processo" : "acompanhamento/renovação";
  const motivoPadrao = d.cid
    ? `${cidDesc(d.cid)} (CID-10 ${d.cid}). Exames para ${etapa} de medicamento do Componente Especializado, conforme PCDT.`
    : `Investigação de síndrome demencial. Exames para ${etapa} de medicamento do Componente Especializado, conforme PCDT.`;
  return { catalogo: pedidos, grupos, motivoPadrao, obsAPAC: anamneseLME(pac, d, der), cid: d.cid, diagnostico: cidDesc(d.cid) };
}
