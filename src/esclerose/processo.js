import { hojeISO } from "../shared/ui.jsx";
import { situacaoExame } from "../alzheimer/dados.js";
import { idadeDe } from "../pacienteComum.jsx";
import { semPonto, lista } from "../textoComum.js";
import { apresentacoes, familias, ordemFam, exames, eventos, exclusao, sistemas, marchas, mcdonald } from "./dados.js";

export const novoEDSS = () => ({ sf: {}, marcha: null, escore: null, data: hojeISO() });
export const novaEM = () => ({
  cid: "G35",
  tipo: "inicio",
  hist: { inicio: "", historia: "", surtos: "", rm: "", adversos: "", comorbidades: "", outrosMeds: "", semPotencial: false, dmUveite: false },
  form: {
    forma: null, atividade: null, lemp: null, gestante: null,
    previas: {}, semPrevio: false, mcd: null, espaco: {}, tempo: {},
    mud: {}, excl: {}, contra: {}, linf: "", cladAno: "1", data: hojeISO(),
  },
  edss: novoEDSS(),
  teri: { concorda: null, lab: "", met1: "", met1d: "", met2: "", met2d: "", orgao: "", respOrgao: "", data: hojeISO() },
  presc: { itens: [], data: hojeISO() },
  lme: { anamnese: "", anamneseEditada: false, preenchidoPor: "medico", outroNome: "", outroCPF: "", docTipo: "CPF", data: hojeISO() },
  termo: { autoriza: null, data: hojeISO() },
  rel: { extra: "", usadoEm: null },
  exames: {},
  solic: { marcados: {}, codigos: {}, outros: [], motivo: "", data: hojeISO(), agrupar: false, principal: null, apacObs: "" },
  docs: { ident: false, resid: false, cardio: false },
});

const vazio = (v) => v == null || String(v).trim() === "";
const n1 = (x) => String(Math.round(x * 10) / 10).replace(".", ",");
export const pesoDe = (pac) => { const p = parseFloat(String(pac.peso ?? "").replace(",", ".")); return p > 0 ? p : null; };
export const escoreTxt = (n) => (n == null ? "" : Number(n).toFixed(1).replace(".", ","));

/* escore sugerido pela tabela de interpretação do PCDT. Com marcha livre, conta os graus dos sistemas funcionais;
   com marcha limitada, vale a distância. null = a tabela não define, o médico escolhe. */
export function sugerirEDSS(e) {
  const m = marchas.find(([id]) => id === e.marcha);
  if (!m) return null;
  if (m[2] != null) return m[2];
  if (!sistemas.every((s) => e.sf?.[s.id] != null)) return null;
  const g = sistemas.filter((s) => e.sf[s.id] !== "x").map((s) => [s.id, e.sf[s.id]]);
  const q = (n) => g.filter(([, v]) => v === n).length;
  if (g.some(([, v]) => v >= 5)) return null;
  const n2 = q(2), n3 = q(3), n4 = q(4);
  if (n4) return n4 === 1 && !n2 && !n3 ? 4 : null;
  if (n3) {
    if (n3 === 1) return n2 === 0 ? 3 : n2 <= 2 ? 3.5 : 4;
    return n3 === 2 && n2 === 0 ? 3.5 : 4;
  }
  if (n2) return n2 === 1 ? 2 : n2 === 2 ? 2.5 : n2 <= 4 ? 3 : n2 === 5 ? 3.5 : 4;
  const sinais = g.filter(([id, v]) => v === 1 && id !== "men").length;
  return sinais === 0 ? 0 : sinais === 1 ? 1 : 1.5;
}

const evNome = (ev) => eventos.find(([id]) => id === ev)?.[2] || "";
/* uma linha por medicamento: "Glatirâmer (40 mg por 14 meses; falha terapêutica)" */
export const textoPrevia = (id, r) => {
  const par = [semPonto(r.txt), r.nunca ? "não usou: contraindicação" : evNome(r.ev)].filter(Boolean).join("; ");
  return `${familias[id].nome}${par ? ` (${par})` : ""}`;
};
/* campo 12 do LME (uma linha): só o medicamento e o desfecho; o detalhe vai na anamnese */
export const textoPreviaCurto = (r) => {
  const ev = evNome(r.ev) || semPonto(r.txt);
  return `${familias[r.id].nome}${ev ? ` (${ev})` : ""}`;
};
/* complemento da linha no item 6 do formulário */
export const textoEvento = (r) => [evNome(r.ev), semPonto(r.txt)].filter(Boolean).join(" — ");

/* critérios de inclusão por medicamento (item 4 do PCDT); devolve o que não é atendido */
function criterios(fam, f) {
  const p = (id) => (f.previas?.[id]?.on ? f.previas[id].ev || null : null);
  const nome = familias[fam].nome, l = [];
  if (["fing", "nata", "clad", "alen"].includes(fam) && f.forma && f.forma !== "EMRR") l.push(`${nome}: o PCDT prevê só na forma remitente-recorrente`);
  if (fam === "fing") {
    if (f.atividade === "alta") l.push("Fingolimode: o PCDT prevê só na baixa ou moderada atividade");
    if (!ordemFam.some((x) => familias[x].linha1 && p(x) && p(x) !== "contra")) l.push("Fingolimode: exige falha prévia a medicamento da 1ª linha");
  }
  if (fam === "nata" && f.atividade === "baixa" && !p("fing")) l.push("Natalizumabe na baixa ou moderada atividade: exige falha ou contraindicação ao fingolimode");
  if (fam === "clad") {
    if (f.atividade === "baixa") l.push("Cladribina: o PCDT prevê só na alta atividade");
    if (!p("nata")) l.push("Cladribina: exige falha ou contraindicação ao natalizumabe");
  }
  if (fam === "alen") {
    if (f.atividade === "baixa") l.push("Alentuzumabe: o PCDT prevê só na alta atividade");
    if (!p("clad")) l.push("Alentuzumabe: exige falha ou contraindicação à cladribina");
  }
  return l;
}

export function derivar(pac, d, med) {
  const itens = d.presc.itens || [];
  const fams = [...new Set(itens.map((i) => apresentacoes[i.ap]?.fam).filter(Boolean))];
  const nomesFam = fams.map((f) => familias[f].nome);
  const f = d.form, h = d.hist;
  const idade = idadeDe(pac), peso = pesoDe(pac);
  const idN = vazio(idade) ? null : Number(idade);
  const tem = (x) => fams.includes(x);
  const renovacao = d.tipo === "continuidade", troca = d.tipo === "troca";
  const fertil = pac.sexo === "F" && idN != null && idN >= 10 && idN < 50 && !h.semPotencial;
  const gestante = pac.sexo === "M" ? false : f.gestante;

  /* exames: lista de abertura (início e troca) ou monitoramento do medicamento (renovação) */
  const exStatus = exames.flatMap((e) => {
    if ((e.fertil && !fertil) || (e.olho && !h.dmUveite)) return [];
    if (!renovacao) return e.abre === true || e.abre?.some(tem) ? [e] : [];
    const vals = fams.map((x) => e.monit[x]).filter(Boolean);
    return vals.length ? [{ ...e, val: Math.min(...vals) }] : [];
  }).map((e) => ({ ...e, sit: situacaoExame(e, d.exames[e.id]) }));
  const exPend = exStatus.filter((e) => !e.sit.ok).map((e) => `${e.nome}: ${e.sit.txt}`);

  /* tratamentos anteriores */
  const previas = ordemFam.filter((id) => f.previas?.[id]?.on).map((id) => ({ id, ...f.previas[id] }));
  const usados = previas.filter((r) => !r.nunca);
  const comEvento = previas.filter((r) => r.ev);
  const tratTexto = previas.map((r) => textoPrevia(r.id, r)).join("; ");
  const tratPrevio = usados.length ? true : f.semPrevio || previas.length ? false : null;

  /* critérios de McDonald */
  const mcd = mcdonald.find((m) => m.id === f.mcd) || null;
  const marc = (o) => Object.values(o || {}).some(Boolean);
  const faltaMcd = !mcd ? "critério de McDonald" : mcd.espaco && !marc(f.espaco) ? "como foi demonstrada a disseminação no espaço"
    : mcd.tempo && !marc(f.tempo) ? "como foi demonstrada a disseminação no tempo" : null;

  /* EDSS */
  const edssTxt = escoreTxt(d.edss.escore);
  const edssFalta = sistemas.filter((s) => d.edss.sf?.[s.id] == null).map((s) => s.nome.toLowerCase());
  const edssSug = sugerirEDSS(d.edss);

  /* exclusão e contraindicações */
  const linf = vazio(f.linf) ? null : Number(String(f.linf).replace(/\./g, "").replace(",", "."));
  const linfMin = tem("clad") && f.cladAno === "2" ? 800 : 1000;
  const exclusoes = exclusao.filter(([id]) => f.excl?.[id]).map(([, t]) => t);
  if (f.forma === "EMPP") exclusoes.push("Forma primariamente progressiva");
  if (linf != null && linf < linfMin) exclusoes.push(`Linfócitos abaixo de ${linfMin === 800 ? "800" : "1.000"}/mm³`);
  const contras = fams.flatMap((x) => familias[x].contra.filter((_, i) => f.contra?.[`${x}${i}`]).map((t) => `${familias[x].nome}: ${t}`));
  if (f.lemp && (tem("nata") || tem("dmf"))) contras.push("LEMP: contraindica natalizumabe e fumarato de dimetila");
  if (gestante && (tem("teri") || tem("clad"))) contras.push("Gestação ou lactação: teriflunomida e cladribina são contraindicadas");
  if (idN != null && idN < 18) {
    const l = fams.filter((x) => familias[x].adulto).map((x) => familias[x].nome.toLowerCase());
    if (l.length) contras.push(`Menor de 18 anos: ${lista(l)} sem aprovação para a idade`);
    if (tem("fing") && idN < 10) contras.push("Fingolimode: só a partir de 10 anos");
  }
  const excluido = exclusoes.length > 0 || contras.length > 0;
  /* na continuidade a atividade pode ter caído com o próprio tratamento: não se reaplica o critério de entrada */
  const naoAtende = renovacao ? [] : fams.flatMap((x) => criterios(x, f));
  if (f.forma === "CIS" && !renovacao) naoAtende.push("Síndrome clinicamente isolada: o PCDT só inicia o tratamento depois de confirmada a esclerose múltipla");

  /* alertas */
  const alertas = [];
  if (fams.length > 1) alertas.push("O PCDT não recomenda associar medicamentos modificadores do curso da doença: use um só.");
  if (!renovacao && f.atividade === "alta" && fams.some((x) => familias[x].linha1)) alertas.push("Alta atividade: a 1ª linha do PCDT é o natalizumabe.");
  if (!renovacao && f.forma === "EMSP" && fams.some((x) => familias[x].linha1)) alertas.push("EMSP está nos critérios de inclusão, mas as linhas de tratamento do PCDT são descritas para a EMRR. Justifique a escolha no relatório.");
  if (tem("aza") && !renovacao) alertas.push("Azatioprina: opção menos eficaz, prevista só para pouca adesão às formas parenterais.");
  if (tem("fing") && !renovacao) {
    if (!naoAtende.some((x) => x.startsWith("Fingolimode: exige")) && !["ifn", "glat", "teri"].some((x) => f.previas?.[x]?.on && f.previas[x].ev))
      alertas.push("Fingolimode: a página da SESAB cita falha a betainterferona, glatirâmer ou teriflunomida; o PCDT aceita qualquer medicamento da 1ª linha. Explique no relatório.");
    alertas.push("Fingolimode: eletrocardiograma antes e 6 horas após a primeira dose, com pressão e pulso de hora em hora. Repetir se ficar mais de 14 dias sem o medicamento.");
  }
  if (tem("alen") && !renovacao && f.previas?.nata?.on && !f.previas?.clad?.on) alertas.push("Alentuzumabe: um trecho da página da SESAB pede falha ao natalizumabe; o PCDT e outro trecho da mesma página pedem falha ou contraindicação à cladribina.");
  if (!renovacao && fams.some((x) => familias[x].tb) && !d.exames.rxt?.feito) alertas.push(troca
    ? "Tuberculose: na troca de medicamento o PCDT dispensa repetir o rastreio já feito. Registre o resultado anterior."
    : `Tuberculose: o PCDT revisto em 2025 pede radiografia de tórax e PPD ou IGRA antes deste medicamento${fams.some((x) => ["teri", "clad", "alen"].includes(x)) ? "" : ", embora a lista da SESAB não os exija"}.`);
  if (tem("nata")) alertas.push("Natalizumabe: o risco de LEMP aumenta com anticorpo anti-JCV, uso por mais de 2 anos e imunossupressor prévio.");
  if (renovacao && (tem("fing") || tem("nata"))) alertas.push("Renovação: a SESAB lista só o hemograma como rotina, mas o PCDT pede também TGO, TGP, fosfatase alcalina e bilirrubina a cada 6 meses.");
  if (f.lemp && !tem("nata") && !tem("dmf") && fams.length) alertas.push("LEMP informada: reveja a indicação do medicamento.");
  if (gestante && !tem("teri") && !tem("clad") && fams.length) alertas.push("Gestante ou lactante: o PCDT prefere não usar o medicamento se a doença estiver estável. Discuta risco e benefício.");
  if (fertil && (tem("teri") || tem("clad"))) alertas.push("Potencial gestacional: contracepção eficaz durante o tratamento" + (tem("clad") ? " e por pelo menos 6 meses após a última dose de cladribina." : "; na teriflunomida, até o nível sérico cair a 0,02 mg/L ou menos."));
  if (idN != null && idN < 18 && tem("aza")) alertas.push("Menor de 18 anos: o PCDT cita betainterferona, glatirâmer ou fingolimode (a partir de 10 anos).");
  if (tem("clad") && peso && peso < 40) alertas.push("Cladribina: a tabela de dose do PCDT começa em 40 kg.");
  if (tem("clad") && linf == null) alertas.push(`Cladribina: ${f.cladAno === "2" ? "no ano 2, linfócitos de pelo menos 800/mm³" : "no ano 1, linfócitos dentro do valor de referência"}. Registre o valor nos critérios de exclusão.`);
  if (tem("aza") && peso) {
    const mg = Math.max(...[0, 1, 2, 3, 4, 5].map((j) => itens.reduce((s, i) => s + (i.ap === "aza50" ? (Number(i.meses[j]) || 0) * 50 : 0), 0))) / 30;
    if (mg / peso > 3) alertas.push(`Azatioprina em ${n1(mg / peso)} mg/kg/dia: acima de 3 mg/kg/dia (peso ${n1(peso)} kg).`);
  }
  itens.forEach((i) => { const a = apresentacoes[i.ap]; if (a?.max && i.meses.some((q) => Number(q) > a.max)) alertas.push(`${a.nome}: quantidade acima do máximo mensal do SIGTAP (${a.max}).`); });

  /* termo da teriflunomida: um modelo para mulheres abaixo de 55 anos, outro para os demais */
  const teriFem = pac.sexo === "F" && idN != null && idN < 55;

  const faltaMed = [];
  if (vazio(med.nome)) faltaMed.push("nome do médico");
  if (vazio(med.crm)) faltaMed.push("CRM");
  if (vazio(med.uf)) faltaMed.push("UF do CRM");

  const faltaLME = [];
  if (vazio(med.cnes)) faltaLME.push("CNES");
  if (vazio(med.estabelecimento)) faltaLME.push("estabelecimento");
  if (vazio(pac.nome)) faltaLME.push("nome do paciente");
  if (vazio(pac.mae)) faltaLME.push("nome da mãe");
  if (vazio(pac.peso)) faltaLME.push("peso");
  if (vazio(pac.altura)) faltaLME.push("altura");
  if (!d.cid) faltaLME.push("CID-10");
  if (!itens.length) faltaLME.push("medicamento");
  if (tratPrevio == null) faltaLME.push("tratamentos prévios");
  if (vazio(med.nome)) faltaLME.push("nome do médico");
  if (vazio(med.cns)) faltaLME.push("CNS do médico");
  if (pac.incapaz && vazio(pac.responsavel)) faltaLME.push("nome do responsável");

  const faltaPresc = [];
  if (!itens.length) faltaPresc.push("escolher o medicamento");
  if (vazio(pac.nome)) faltaPresc.push("nome do paciente");
  faltaPresc.push(...faltaMed);

  const faltaTER = [];
  if (vazio(pac.nome)) faltaTER.push("nome do paciente");
  if (d.termo.autoriza == null) faltaTER.push("autorização de uso das informações");
  if (!itens.length) faltaTER.push("medicamento");
  if (pac.incapaz && vazio(pac.responsavel)) faltaTER.push("responsável legal");
  faltaTER.push(...faltaMed);

  const faltaTeri = [];
  if (tem("teri")) {
    const t = d.teri, ex = d.exames.bhcg || {};
    if (vazio(pac.nome)) faltaTeri.push("nome do paciente");
    if (vazio(pac.sexo)) faltaTeri.push("sexo");
    if (idN == null) faltaTeri.push("idade");
    if (vazio(pac.rg)) faltaTeri.push("RG");
    if (vazio(pac.endereco)) faltaTeri.push("endereço");
    if (teriFem) {
      if (!ex.feito || !ex.data || vazio(ex.resultado)) faltaTeri.push("data e resultado do teste de gravidez");
      else if (!situacaoExame({ val: 1 }, ex).ok) faltaTeri.push("teste de gravidez recente (o registrado tem mais de 1 mês)");
      if (vazio(t.lab)) faltaTeri.push("laboratório do teste");
      if (vazio(t.met1) || vazio(t.met2)) faltaTeri.push("dois métodos anticoncepcionais, um de barreira");
    }
    if (t.concorda == null) faltaTeri.push("concordância do paciente");
    if (pac.incapaz && vazio(pac.responsavel)) faltaTeri.push("responsável legal");
    faltaTeri.push(...faltaMed);
  }

  const faltaEDSS = [];
  if (d.edss.escore == null) faltaEDSS.push("escore final");
  if (edssFalta.length) faltaEDSS.push(...(edssFalta.length === sistemas.length ? ["graus dos sistemas funcionais"] : edssFalta));

  const bloqueio = [...(exclusoes.length ? ["há critério de exclusão"] : []), ...(contras.length ? ["há contraindicação ao medicamento"] : []), ...(naoAtende.length ? ["critério de inclusão do medicamento não atendido"] : [])];

  const faltaAcesso = [];
  if (vazio(pac.nome)) faltaAcesso.push("nome do paciente");
  if (!f.forma) faltaAcesso.push("forma de evolução clínica");
  if (d.edss.escore == null) faltaAcesso.push("escore da EDSS");
  if (!f.atividade) faltaAcesso.push("atividade da doença");
  if (f.lemp == null) faltaAcesso.push("LEMP (sim/não)");
  if (tratPrevio == null) faltaAcesso.push("tratamentos prévios");
  if (!mcd) faltaAcesso.push("critério de McDonald");
  if (troca && !marc(Object.fromEntries(Object.entries(f.mud || {}).map(([k, r]) => [k, r?.on])))) faltaAcesso.push("motivo da mudança no tratamento");
  faltaAcesso.push(...bloqueio, ...faltaMed);

  const faltaRel = [];
  if (!d.cid) faltaRel.push("CID-10");
  if (vazio(h.historia)) faltaRel.push("história clínica");
  if (!f.forma) faltaRel.push("forma de evolução clínica");
  if (!f.atividade) faltaRel.push("atividade da doença");
  if (faltaMcd) faltaRel.push(faltaMcd);
  if (d.edss.escore == null) faltaRel.push("escore da EDSS");
  if (tratPrevio == null) faltaRel.push("tratamentos prévios");
  if (!itens.length) faltaRel.push("medicamento solicitado");
  faltaRel.push(...bloqueio);
  if (!d.rel.usadoEm) faltaRel.push("copiar ou imprimir o relatório");

  const usaAcesso = faltaAcesso.length <= faltaRel.length;
  const checklist = [
    { id: "ident", nome: "Identidade e CPF do paciente (cópia)", ok: d.docs.ident, manual: true, falta: ["confirmar que o paciente trouxe a cópia"] },
    { id: "resid", nome: "Comprovante de residência (cópia)", ok: d.docs.resid, manual: true, falta: ["confirmar a cópia; se em nome de terceiros, formulário específico"] },
  ];
  if (exStatus.length || !renovacao) checklist.push({ id: "exames", nome: renovacao ? "Exames de monitoramento" : "Exames para abertura", sec: "exames", ok: exPend.length === 0, falta: exPend });
  if (tem("fing") && !renovacao) checklist.push({ id: "cardio", nome: "Relatório do cardiologista", ok: !!d.docs.cardio, manual: true, falta: ["avaliação cardiológica ou autorização de uso do fingolimode"] });
  checklist.push(
    { id: "presc", nome: "Prescrição médica", sec: "prescricao", ok: faltaPresc.length === 0, falta: faltaPresc },
    { id: "lme", nome: "LME", sec: "lme", ok: faltaLME.length === 0, falta: faltaLME },
    { id: "ter", nome: "Termo de Esclarecimento (TER)", sec: "termo", ok: faltaTER.length === 0, falta: faltaTER },
  );
  if (tem("teri")) checklist.push({ id: "terteri", nome: "Termo da teriflunomida", sec: "termoteri", ok: faltaTeri.length === 0, falta: faltaTeri });
  if (tem("alen")) checklist.push({ id: "edss", nome: "Escala EDSS", sec: "edss", ok: faltaEDSS.length === 0, falta: faltaEDSS });
  checklist.push({ id: "acessoOuRel", nome: "Formulário de acesso OU relatório", sec: usaAcesso ? "acesso" : "relatorio",
    ok: faltaAcesso.length === 0 || faltaRel.length === 0,
    falta: usaAcesso ? faltaAcesso.map((x) => `formulário: ${x}`) : faltaRel.map((x) => `relatório: ${x}`) });
  const feitos = checklist.filter((c) => c.ok).length;

  return { itens, fams, nomesFam, tem, idade, peso, renovacao, troca, fertil, gestante, previas, usados, comEvento, tratTexto, tratPrevio,
    mcd, edssTxt, edssSug, linf, exclusoes, contras, naoAtende, excluido, contraind: excluido, alertas, teriFem, exStatus, exPend,
    faltaLME, faltaPresc, faltaTER, faltaTeri, faltaEDSS, faltaAcesso, faltaRel, checklist, feitos };
}
