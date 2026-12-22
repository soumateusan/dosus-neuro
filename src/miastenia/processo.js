import { hojeISO } from "../shared/ui.jsx";
import { situacaoExame } from "../alzheimer/dados.js";
import { idadeDe } from "../pacienteComum.jsx";
import { semPonto, lista } from "../textoComum.js";
import { apresentacoes, familias, exames, confirmatorios, gruposMusculares, tratamentos, justificativas } from "./dados.js";

export const novaMiastenia = () => ({
  cid: "",
  tipo: "inicio",
  hist: { inicio: "", historia: "", comorbidades: "", outrosMeds: "", timo: null, prednisona: false, predDose: "", semPotencial: false },
  form: {
    gestante: null, osserman: null, mgfa: null, grupos: {},
    previas: {}, semPrevio: false, prova: null,
    just: {}, justTxt: "", outras: "", exclusao: [], data: hojeISO(),
  },
  presc: { itens: [], data: hojeISO() },
  lme: { anamnese: "", anamneseEditada: false, preenchidoPor: "medico", outroNome: "", outroCPF: "", docTipo: "CPF", data: hojeISO() },
  termo: { autoriza: null, data: hojeISO() },
  rel: { extra: "", usadoEm: null },
  exames: {},
  solic: { marcados: {}, codigos: {}, outros: [], motivo: "", data: hojeISO(), agrupar: false, principal: null, apacObs: "" },
  docs: { ident: false, resid: false },
});

const vazio = (v) => v == null || String(v).trim() === "";
const n1 = (x) => String(Math.round(x * 10) / 10).replace(".", ",");
export const pesoDe = (pac) => { const p = parseFloat(String(pac.peso ?? "").replace(",", ".")); return p > 0 ? p : null; };

/* sintomas marcados + texto livre do grupo muscular */
export const textoGrupo = (r) => (r?.on ? [...(r.sint || []), semPonto(r.txt)].filter(Boolean).join(", ") : "");

/* tratamentos anteriores → texto do formulário e do LME */
function previasTexto(f) {
  const l = tratamentos.filter(([id]) => f.previas?.[id]?.on).map(([id, nome]) => { const t = semPonto(f.previas[id].txt); return `${nome}${t ? ` (${t})` : ""}`; });
  if (f.prova === "resp") l.push("Prova terapêutica com piridostigmina por 3 meses, com resposta");
  if (f.prova === "semresp") l.push("Prova terapêutica com piridostigmina por 3 meses, sem resposta");
  return l.join("; ");
}

/* dose diária (mg) no mês de maior quantidade, só para comprimidos e cápsulas */
function mgDia(itens, fam) {
  const meses = [0, 1, 2, 3, 4, 5].map((j) => itens.reduce((s, i) => {
    const a = apresentacoes[i.ap];
    return a?.fam === fam && a.mg ? s + (Number(i.meses[j]) || 0) * a.mg : s;
  }, 0) / 30);
  return Math.max(...meses);
}

export function derivar(pac, d, med) {
  const itens = d.presc.itens || [];
  const fams = [...new Set(itens.map((i) => apresentacoes[i.ap]?.fam).filter(Boolean))];
  const nomesFam = fams.map((f) => familias[f].nome);
  const f = d.form, h = d.hist;
  const idade = idadeDe(pac), peso = pesoDe(pac);
  const tem = (x) => fams.includes(x);
  const renovacao = d.tipo === "continuidade";
  const fertil = pac.sexo === "F" && !vazio(idade) && Number(idade) >= 10 && Number(idade) < 50 && !h.semPotencial;
  const gestante = pac.sexo === "M" ? false : f.gestante;

  /* confirmação diagnóstica */
  const res = (id) => (d.exames[id]?.feito ? d.exames[id].res || null : null);
  const feitoConf = confirmatorios.filter((c) => c.id !== "musk" && d.exames[c.id]?.feito);
  const positivos = confirmatorios.filter((c) => res(c.id) === "pos");
  const soronegativo = res("achr") === "neg" && res("enmg") === "neg" && res("musk") !== "pos";
  const confirmado = positivos.length > 0 || f.prova === "resp";

  /* exames exigidos: lista de abertura (início e troca) ou monitoramento do medicamento (renovação) */
  const exStatus = exames
    .filter((e) => (renovacao ? e.monit.some(tem) : e.abertura && (!e.fertil || fertil)))
    .map((e) => ({ ...e, sit: situacaoExame(e, d.exames[e.id]) }));
  const exPend = exStatus.filter((e) => !e.sit.ok).map((e) => `${e.nome}: ${e.sit.txt}`);
  if (!renovacao && !feitoConf.length) exPend.unshift("eletroneuromiografia ou anticorpo antirreceptor de acetilcolina");

  /* textos derivados */
  const tratTexto = previasTexto(f);
  const tratPrevio = tratTexto ? true : f.semPrevio ? false : null;
  const grupos = gruposMusculares.filter((g) => f.grupos?.[g.id]?.on);
  const justs = justificativas.filter(([id]) => f.just?.[id]);

  /* alertas */
  const alertas = [];
  const excluido = (f.exclusao || []).some(Boolean);
  if (d.cid === "G70.2" && (tem("aza") || tem("cic") || tem("igh")))
    alertas.push("Miastenia congênita (G70.2): o PCDT informa que esses pacientes não se beneficiam de imunossupressor nem de imunoglobulina; o tratamento inicial é a piridostigmina.");
  if (d.cid === "G70.2" && tem("pir")) alertas.push("Miastenia congênita: alguns subtipos pioram com piridostigmina (canal lento, deficiência de acetilcolinesterase, DOK7).");
  if (res("musk") === "pos" && tem("pir")) alertas.push("Anti-MuSK positivo: a piridostigmina costuma não ser efetiva e pode até piorar a doença.");
  if (d.cid === "G70.0" && soronegativo && f.prova !== "resp") alertas.push("Anti-AChR e eletroneuromiografia negativos: o PCDT pede prova terapêutica com piridostigmina por três meses, com resposta, para confirmar o diagnóstico.");
  if (tem("aza") && tem("cic")) alertas.push("O fluxograma do PCDT prevê azatioprina OU ciclosporina, não as duas juntas.");
  if (tem("igh") && !f.just?.crise && !f.just?.refr && !f.just?.preop) alertas.push("Imunoglobulina: uso de curto prazo. Detalhe na justificativa se é crise miastênica, doença refratária ou preparo cirúrgico.");
  if (tem("igh") && renovacao) alertas.push("Imunoglobulina: o PCDT não a preconiza como terapia de manutenção.");
  if (gestante && tem("aza")) alertas.push("Gestante ou lactante com azatioprina: fator de risco D na gestação. Discuta risco e benefício.");
  if (gestante && (tem("cic") || tem("igh") || tem("pir"))) alertas.push("Gestante ou lactante: ciclosporina, imunoglobulina e piridostigmina são fator de risco C na gestação.");
  if (f.mgfa && f.osserman && (f.mgfa === "I") !== (f.osserman === "1")) alertas.push("As duas classificações não combinam: MGFA classe I e Osserman grupo 1 são, ambas, a forma ocular pura.");
  if (mgDia(itens, "pir") > 720) alertas.push(`Piridostigmina em ${n1(mgDia(itens, "pir"))} mg/dia: acima do máximo de 720 mg/dia (risco de crise colinérgica).`);
  if (peso) {
    [["aza", 3], ["cic", 6]].forEach(([x, lim]) => { const k = mgDia(itens, x) / peso; if (k > lim) alertas.push(`${familias[x].nome} em ${n1(k)} mg/kg/dia: acima de ${lim} mg/kg/dia (peso ${n1(peso)} kg).`); });
    itens.filter((i) => i.ap === "igh5").forEach((i) => { const g = Math.max(...i.meses.map(Number)) * 5; if (g > 2 * peso) alertas.push(`Imunoglobulina: ${g} g passam da dose total máxima de 2 g/kg (${n1(2 * peso)} g para ${n1(peso)} kg).`); });
  }
  itens.forEach((i) => { const a = apresentacoes[i.ap]; if (a?.max && i.meses.some((q) => Number(q) > a.max)) alertas.push(`${a.nome}: quantidade acima do máximo mensal do SIGTAP (${a.max}).`); });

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

  const faltaAcesso = [];
  if (vazio(pac.nome)) faltaAcesso.push("nome do paciente");
  if (!d.cid) faltaAcesso.push("CID-10");
  if (vazio(h.historia)) faltaAcesso.push("história clínica");
  if (gestante == null) faltaAcesso.push("gestante ou lactante (sim/não)");
  if (!f.osserman) faltaAcesso.push("classificação de Osserman e Genkins");
  if (!f.mgfa) faltaAcesso.push("classificação MGFA");
  if (!grupos.length) faltaAcesso.push("grupos musculares afetados");
  if (tratPrevio == null) faltaAcesso.push("tratamentos prévios");
  if (!justs.length && vazio(f.justTxt)) faltaAcesso.push("justificativa do tratamento");
  if (excluido) faltaAcesso.push("há critério de exclusão marcado");
  faltaAcesso.push(...faltaMed);

  const faltaRel = [];
  if (!d.cid) faltaRel.push("CID-10");
  if (vazio(h.historia)) faltaRel.push("história clínica");
  if (tratPrevio == null) faltaRel.push("tratamento medicamentoso realizado");
  if (d.cid !== "G70.2" && !confirmado) faltaRel.push("critério de inclusão (exame confirmatório ou prova terapêutica com resposta)");
  if (!itens.length) faltaRel.push("medicamento solicitado");
  if (excluido) faltaRel.push("há critério de exclusão marcado");
  if (!d.rel.usadoEm) faltaRel.push("copiar ou imprimir o relatório");

  const usaAcesso = faltaAcesso.length <= faltaRel.length;
  const checklist = [
    { id: "ident", nome: "Identidade e CPF do paciente (cópia)", ok: d.docs.ident, manual: true, falta: ["confirmar que o paciente trouxe a cópia"] },
    { id: "resid", nome: "Comprovante de residência (cópia)", ok: d.docs.resid, manual: true, falta: ["confirmar a cópia; se em nome de terceiros, formulário específico"] },
  ];
  if (exStatus.length || !renovacao) checklist.push({ id: "exames", nome: renovacao ? "Exames de monitoramento" : "Exames para abertura", sec: "exames", ok: exPend.length === 0, falta: exPend });
  checklist.push(
    { id: "presc", nome: "Prescrição médica", sec: "prescricao", ok: faltaPresc.length === 0, falta: faltaPresc },
    { id: "lme", nome: "LME", sec: "lme", ok: faltaLME.length === 0, falta: faltaLME },
    { id: "ter", nome: "Termo de Esclarecimento (TER)", sec: "termo", ok: faltaTER.length === 0, falta: faltaTER },
    { id: "acessoOuRel", nome: "Formulário de acesso OU relatório", sec: usaAcesso ? "acesso" : "relatorio",
      ok: faltaAcesso.length === 0 || faltaRel.length === 0,
      falta: usaAcesso ? faltaAcesso.map((x) => `formulário: ${x}`) : faltaRel.map((x) => `relatório: ${x}`) },
  );
  const feitos = checklist.filter((c) => c.ok).length;

  return { itens, fams, nomesFam, idade, peso, renovacao, fertil, gestante, res, feitoConf, positivos, confirmado, soronegativo,
    tratPrevio, tratTexto, grupos, justs, justTexto: lista(justs.map((j) => j[2])),
    alertas, excluido, contraind: excluido, exStatus, exPend,
    faltaLME, faltaPresc, faltaTER, faltaAcesso, faltaRel, checklist, feitos };
}
