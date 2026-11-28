import { hojeISO } from "../shared/ui.jsx";
import { situacaoExame } from "../alzheimer/dados.js";
import { idadeDe } from "../pacienteComum.jsx";
import { apresentacoes, familias, exames, pontosHF } from "./dados.js";

export const novoDislipidemia = () => ({
  cid: "",
  tipo: "inicio",
  hist: {
    inicio: "", historia: "", comorbidades: "", outrosMeds: "", tratPrevio: null, tratTexto: "",
    lab: { ct: "", hdl: "", tg: "", ldl: "", data: "" },
    semPotencial: false,
  },
  form: {
    hipercol: false, hipertrig: false,
    dm: false, fatores: {}, fram: false, framPct: "", ateros: [], hf: false, quadro: {},
    exclusao: [], tel: "", data: hojeISO(),
  },
  presc: { itens: [], data: hojeISO() },
  lme: { anamnese: "", anamneseEditada: false, preenchidoPor: "medico", outroNome: "", outroCPF: "", docTipo: "CPF", data: hojeISO() },
  termo: { autoriza: null, local: "", data: hojeISO() },
  rel: { extra: "", usadoEm: null },
  exames: {},
  solic: { marcados: {}, codigos: {}, outros: [], motivo: "", data: hojeISO(), agrupar: false, principal: null, apacObs: "" },
  docs: { ident: false, resid: false },
});

const vazio = (v) => v == null || String(v).trim() === "";
const algum = (arr) => (arr || []).some(Boolean);
const num = (v) => { const n = parseFloat(String(v ?? "").replace(",", ".")); return Number.isFinite(n) ? n : null; };

/* LDL pela fórmula de Friedewald (TG < 400) ou não-HDL (TG ≥ 400); LDL direto, se informado, tem prioridade */
export function lipidios(lab = {}) {
  const ct = num(lab.ct), hdl = num(lab.hdl), tg = num(lab.tg), ldlDireto = num(lab.ldl);
  const naoHDL = ct != null && hdl != null ? Math.round(ct - hdl) : null;
  let ldl = ldlDireto, ldlOrigem = ldlDireto != null ? "direto" : null;
  if (ldl == null && naoHDL != null && tg != null && tg < 400) { ldl = Math.round(ct - hdl - tg / 5); ldlOrigem = "Friedewald"; }
  return { ct, hdl, tg, ldl, ldlOrigem, naoHDL, tgAlto400: tg != null && tg >= 400 };
}

export function derivar(pac, d, med) {
  const itens = d.presc.itens || [];
  const fams = [...new Set(itens.map((i) => apresentacoes[i.ap]?.fam).filter(Boolean))];
  const nomesFam = fams.map((f) => familias[f].nome);
  const f = d.form, h = d.hist;
  const temEstatina = fams.includes("ator");
  const temFibrato = fams.some((x) => familias[x].classe === "fibrato");
  const idade = idadeDe(pac);
  const lip = lipidios(h.lab);

  /* mulher com potencial gestacional: exige Beta-HCG e termo próprio */
  const fertil = pac.sexo === "F" && idade !== "" && idade != null && Number(idade) >= 10 && Number(idade) < 50 && !h.semPotencial;

  /* critérios de inclusão */
  const idadeDM = idade === "" || idade == null ? null : pac.sexo === "M" ? Number(idade) > 45 : pac.sexo === "F" ? Number(idade) > 50 : null;
  const critA = f.dm && Object.values(f.fatores || {}).some(Boolean);
  const critB = !!f.fram;
  const critC = algum(f.ateros);
  const hf = pontosHF(f.quadro);
  const critD = !!f.hf;
  const temDislip = f.hipercol || f.hipertrig;
  const temCriterio = critA || critB || critC || critD;
  const inclusaoOk = temDislip && temCriterio;

  /* alertas */
  const alertas = [];
  if (f.dm && idadeDM === false) alertas.push(`Critério de diabetes exige idade acima de ${pac.sexo === "M" ? 45 : 50} anos (${pac.sexo === "M" ? "homens" : "mulheres"}).`);
  if (f.dm && !critA) alertas.push("Diabetes só conta como critério com pelo menos um fator: HAS, tabagismo ou história familiar de DAC precoce.");
  if (critD && hf.total <= 8) alertas.push(`Hipercolesterolemia familiar marcada, mas o Quadro 1 soma ${hf.total} ponto(s) — o diagnóstico definitivo exige mais de 8.`);
  if (temFibrato && lip.tg != null && lip.tg <= 500) alertas.push(`Fibrato: o PCDT inclui pacientes com triglicerídeos acima de 500 mg/dL (atual: ${lip.tg} mg/dL).`);
  if (temEstatina && temFibrato) alertas.push("Estatina + fibrato: o risco de rabdomiólise aumenta com a associação. Tome o fibrato pela manhã e a estatina à noite.");
  const excluido = algum(f.exclusao);
  const contraind = excluido;

  /* exames obrigatórios conforme os medicamentos */
  const exStatus = itens.length
    ? exames.filter((e) => (e.para === "todos" || e.para.some((x) => fams.includes(x))) && (!e.fertil || fertil)).map((e) => ({ ...e, sit: situacaoExame(e, d.exames[e.id]) }))
    : [];
  const exPend = exStatus.filter((e) => !e.sit.ok);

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
  if (h.tratPrevio == null) faltaLME.push("tratamento prévio (sim/não)");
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

  const faltaFertil = [];
  if (vazio(pac.nome)) faltaFertil.push("nome da paciente");
  if (vazio(d.termo.data)) faltaFertil.push("data do atendimento");
  if (pac.incapaz && vazio(pac.responsavel)) faltaFertil.push("responsável legal");

  const faltaAcesso = [];
  if (vazio(pac.nome)) faltaAcesso.push("nome do paciente");
  if (idade === "" || idade == null) faltaAcesso.push("idade (data de nascimento)");
  if (!d.cid) faltaAcesso.push("CID-10");
  if (!itens.length) faltaAcesso.push("medicamento");
  if (!temDislip) faltaAcesso.push("hipercolesterolemia ou hipertrigliceridemia");
  if (!temCriterio) faltaAcesso.push("pelo menos um critério associado (a, b, c ou d)");
  if (f.dm && !critA) faltaAcesso.push("fator associado ao diabetes");
  if (critD && hf.total <= 8) faltaAcesso.push("Quadro 1 com mais de 8 pontos");
  faltaAcesso.push(...faltaMed);

  const faltaRel = [];
  if (!d.cid) faltaRel.push("CID-10");
  if (lip.ct == null && lip.tg == null) faltaRel.push("perfil lipídico");
  if (!itens.length) faltaRel.push("medicamento solicitado");
  if (h.tratPrevio == null) faltaRel.push("tratamento prévio");
  if (!inclusaoOk) faltaRel.push("critérios de inclusão");
  if (excluido) faltaRel.push("há critério de exclusão marcado");
  if (!d.rel.usadoEm) faltaRel.push("copiar ou imprimir o relatório");

  const checklist = [
    { id: "ident", nome: "Identidade e CPF do paciente (cópia)", ok: d.docs.ident, manual: true, falta: ["confirmar que o paciente trouxe a cópia"] },
    { id: "resid", nome: "Comprovante de residência (cópia)", ok: d.docs.resid, manual: true, falta: ["confirmar a cópia; se em nome de terceiros, formulário específico"] },
  ];
  if (exStatus.length) checklist.push({ id: "exames", nome: "Exames obrigatórios", sec: "exames", ok: exPend.length === 0, falta: exPend.map((e) => `${e.nome}: ${e.sit.txt}`) });
  checklist.push(
    { id: "presc", nome: "Prescrição médica", sec: "prescricao", ok: faltaPresc.length === 0, falta: faltaPresc },
    { id: "lme", nome: "LME", sec: "lme", ok: faltaLME.length === 0, falta: faltaLME },
    { id: "ter", nome: "Termo de Esclarecimento (TER)", sec: "termo", ok: faltaTER.length === 0, falta: faltaTER },
  );
  if (fertil) checklist.push({ id: "terFertil", nome: "Termo para mulheres em idade fértil", sec: "termoFertil", ok: faltaFertil.length === 0, falta: faltaFertil });
  checklist.push(
    { id: "acessoOuRel", nome: "Formulário de acesso OU relatório", sec: faltaAcesso.length <= faltaRel.length ? "acesso" : "relatorio",
      ok: faltaAcesso.length === 0 || faltaRel.length === 0,
      falta: faltaAcesso.length <= faltaRel.length ? faltaAcesso.map((x) => `formulário: ${x}`) : faltaRel.map((x) => `relatório: ${x}`) },
  );
  const feitos = checklist.filter((c) => c.ok).length;

  return { itens, fams, nomesFam, temEstatina, temFibrato, idade, lip, fertil, critA, critB, critC, critD, hf, temDislip, inclusaoOk,
    alertas, excluido, contraind, exStatus, exPend,
    faltaLME, faltaPresc, faltaTER, faltaFertil, faltaAcesso, faltaRel, checklist, feitos };
}
