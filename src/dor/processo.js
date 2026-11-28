import { hojeISO } from "../shared/ui.jsx";
import { idadeDe } from "../pacienteComum.jsx";
import { semPonto } from "../textoComum.js";
import { apresentacoes, familias, associacoesProibidas, exigeLanssDn4, terapiasPrevias, lanss, dn4Itens, tiposDor, descritores } from "./dados.js";

export const novaDor = () => ({
  cid: "",
  tipo: "inicio",
  hist: { historia: "", inicio: "", comorbidades: "", outrosMeds: "", neuropatiaDiabetica: false },
  form: {
    duracao: null, tipoDor: null, oaLocal: {}, intolerancia: null, degrau: null,
    previas: {}, semPrevio: false, data: hojeISO(),
  },
  esc: { data: hojeISO(), diagrama: [], descritor: null, eva: "", lanss: {}, dn4: {} },
  presc: { itens: [], data: hojeISO() },
  lme: { anamnese: "", anamneseEditada: false, preenchidoPor: "medico", outroNome: "", outroCPF: "", docTipo: "CPF", data: hojeISO() },
  termo: { autoriza: null, local: "", data: hojeISO() },
  rel: { extra: "", usadoEm: null },
  exames: {},
  solic: { marcados: {}, codigos: {}, outros: [], motivo: "", data: hojeISO(), agrupar: false, principal: null, apacObs: "" },
  docs: { ident: false, resid: false },
});

const vazio = (v) => v == null || String(v).trim() === "";

/* pontuação das escalas */
export function escalas(esc = {}) {
  const lanssResp = lanss.filter((q) => esc.lanss?.[q.id] != null).length;
  const lanssTotal = lanss.reduce((s, q) => s + (esc.lanss?.[q.id] ? q.pts : 0), 0);
  const lanssOk = lanssResp === lanss.length;
  const dn4Resp = dn4Itens.filter((t) => esc.dn4?.[t] != null).length;
  const dn4Total = dn4Itens.filter((t) => esc.dn4?.[t]).length;
  const dn4Ok = dn4Resp === dn4Itens.length;
  const eva = esc.eva === "" || esc.eva == null ? null : Number(esc.eva);
  const intensidadeOk = esc.descritor != null || eva != null;
  return {
    lanssResp, lanssTotal, lanssOk, lanssNeuro: lanssOk && lanssTotal >= 12,
    dn4Resp, dn4Total, dn4Ok, dn4Neuro: dn4Ok && dn4Total >= 4,
    eva, descritor: esc.descritor != null ? descritores[esc.descritor] : "", intensidadeOk,
    locais: (esc.diagrama || []).length,
  };
}

/* terapias prévias marcadas no formulário → texto */
export function previasTexto(form) {
  const p = form.previas || {}, l = [];
  Object.entries(terapiasPrevias).forEach(([tipo, sec]) => {
    sec.itens.forEach((nome, i) => { const r = p[`${tipo}:${i}`]; if (r?.on) l.push(`${nome}${r.txt ? ` (${semPonto(r.txt)})` : ""}`); });
    const o = p[`${tipo}:outros`]; if (o?.on && o.txt) l.push(semPonto(o.txt));
  });
  return [...new Set(l)];
}

export function derivar(pac, d, med) {
  const itens = d.presc.itens || [];
  const fams = [...new Set(itens.map((i) => apresentacoes[i.ap]?.fam).filter(Boolean))];
  const nomesFam = fams.map((f) => familias[f].nome);
  const f = d.form;
  const idade = idadeDe(pac);
  const temOpioide = fams.some((x) => familias[x].opioide);
  const sc = escalas(d.esc);
  const tipoNome = tiposDor.find(([id]) => id === f.tipoDor)?.[1] || "";

  /* tratamento prévio (LME): marcado no item 2.0 do formulário */
  const previas = previasTexto(f);
  const tratPrevio = previas.length ? true : f.semPrevio ? false : null;
  const tratTexto = previas.join("; ");

  const exigeEscala2 = exigeLanssDn4.includes(f.tipoDor);
  const escala2Ok = sc.lanssOk || sc.dn4Ok;
  const escalasOk = sc.intensidadeOk && (!exigeEscala2 || escala2Ok);

  /* alertas */
  const proibidas = associacoesProibidas.filter(([a, b]) => fams.includes(a) && fams.includes(b)).map(([a, b]) => `${familias[a].nome} + ${familias[b].nome}`);
  const alertas = [];
  if (f.duracao === "menos") alertas.push("O PCDT inclui apenas dor com duração de três meses ou mais.");
  if (f.tipoDor === "neuropatica" && (sc.lanssOk || sc.dn4Ok) && !sc.lanssNeuro && !sc.dn4Neuro)
    alertas.push("Dor marcada como neuropática, mas LANSS < 12 e/ou DN4 < 4 — revise a classificação.");
  if (f.tipoDor === "neuropatica") alertas.push("Dor neuropática: o diagnóstico definitivo exige lesão do sistema nervoso, distribuição neuroanatômica plausível e confirmação por imagem, biópsia ou exame neurofisiológico.");
  if (f.tipoDor === "oa") alertas.push("Osteoartrite de joelho ou quadril: o PCDT prioriza paracetamol, dipirona e AINE (naproxeno); opioides com parcimônia.");
  if (temOpioide && f.tipoDor && f.tipoDor !== "oncologica") alertas.push("Dor não oncológica: opioide na menor dose e pelo menor tempo, dentro de tratamento multimodal; o uso prolongado não é recomendado.");
  const contraind = f.intolerancia === true || proibidas.length > 0;

  const faltaMed = [];
  if (vazio(med.nome)) faltaMed.push("nome do médico");
  if (vazio(med.crm)) faltaMed.push("CRM");
  if (vazio(med.uf)) faltaMed.push("UF do CRM");

  const faltaEscalas = [];
  if (!sc.intensidadeOk) faltaEscalas.push("EVA ou descritores verbais da dor");
  if (exigeEscala2 && !escala2Ok) faltaEscalas.push(`LANSS ou DN4 completo (${tipoNome.toLowerCase()})`);
  if (!f.tipoDor) faltaEscalas.push("tipo de dor (define se LANSS/DN4 é obrigatório)");

  const faltaLME = [];
  if (vazio(med.cnes)) faltaLME.push("CNES");
  if (vazio(med.estabelecimento)) faltaLME.push("estabelecimento");
  if (vazio(pac.nome)) faltaLME.push("nome do paciente");
  if (vazio(pac.mae)) faltaLME.push("nome da mãe");
  if (vazio(pac.peso)) faltaLME.push("peso");
  if (vazio(pac.altura)) faltaLME.push("altura");
  if (!d.cid) faltaLME.push("CID-10");
  if (!itens.length) faltaLME.push("medicamento");
  if (tratPrevio == null) faltaLME.push("tratamento prévio (formulário, item 2.0)");
  if (vazio(med.nome)) faltaLME.push("nome do médico");
  if (vazio(med.cns)) faltaLME.push("CNS do médico");
  if (pac.incapaz && vazio(pac.responsavel)) faltaLME.push("nome do responsável");

  const faltaPresc = [];
  if (!itens.length) faltaPresc.push("escolher o medicamento");
  if (vazio(pac.nome)) faltaPresc.push("nome do paciente");
  if (proibidas.length) faltaPresc.push(`associação não permitida: ${proibidas.join(", ")}`);
  faltaPresc.push(...faltaMed);

  const faltaTER = [];
  if (vazio(pac.nome)) faltaTER.push("nome do paciente");
  if (d.termo.autoriza == null) faltaTER.push("autorização de uso das informações");
  if (!itens.length) faltaTER.push("medicamento");
  if (vazio(d.termo.local) && vazio(med.cidade)) faltaTER.push("local");
  if (pac.incapaz && vazio(pac.responsavel)) faltaTER.push("responsável legal");
  if (vazio(med.nome)) faltaTER.push("nome do médico");

  const faltaAcesso = [];
  if (vazio(pac.nome)) faltaAcesso.push("nome do paciente");
  if (!d.cid) faltaAcesso.push("CID-10");
  if (!f.duracao) faltaAcesso.push("duração da dor (1.1)");
  if (f.duracao === "menos") faltaAcesso.push("dor com menos de 3 meses não entra no PCDT");
  if (!f.tipoDor) faltaAcesso.push("tipo de dor (1.2)");
  if (f.tipoDor === "oa" && !f.oaLocal?.joelho && !f.oaLocal?.quadril) faltaAcesso.push("osteoartrite: joelho ou quadril");
  if (exigeEscala2 && !escala2Ok) faltaAcesso.push("escala LANSS ou DN4 (1.3)");
  if (f.intolerancia == null) faltaAcesso.push("intolerância/contraindicação (1.4)");
  if (f.intolerancia === true) faltaAcesso.push("há intolerância ou contraindicação ao medicamento");
  if (f.tipoDor === "oncologica" && !f.degrau) faltaAcesso.push("degrau da escada analgésica (1.5)");
  if (tratPrevio == null) faltaAcesso.push("terapia medicamentosa prévia (2.0)");
  if (!sc.intensidadeOk) faltaAcesso.push("escala de intensidade (descritores verbais)");
  faltaAcesso.push(...faltaMed);

  const faltaRel = [];
  if (!d.cid) faltaRel.push("CID-10");
  if (vazio(d.hist.historia)) faltaRel.push("história clínica");
  if (f.duracao !== "mais") faltaRel.push("duração de três meses ou mais");
  if (!f.tipoDor) faltaRel.push("tipo de dor");
  if (!itens.length) faltaRel.push("medicamento solicitado");
  if (tratPrevio == null) faltaRel.push("tratamento medicamentoso realizado");
  if (f.intolerancia == null) faltaRel.push("ausência de contraindicação");
  if (!d.rel.usadoEm) faltaRel.push("copiar ou imprimir o relatório");

  const checklist = [
    { id: "ident", nome: "Identidade e CPF do paciente (cópia)", ok: d.docs.ident, manual: true, falta: ["confirmar que o paciente trouxe a cópia"] },
    { id: "resid", nome: "Comprovante de residência (cópia)", ok: d.docs.resid, manual: true, falta: ["confirmar a cópia; se em nome de terceiros, formulário específico"] },
    { id: "escalas", nome: "Escalas de dor", sec: "escalas", ok: faltaEscalas.length === 0, falta: faltaEscalas },
    { id: "presc", nome: "Prescrição médica", sec: "prescricao", ok: faltaPresc.length === 0, falta: faltaPresc },
    { id: "lme", nome: "LME", sec: "lme", ok: faltaLME.length === 0, falta: faltaLME },
    { id: "ter", nome: "Termo de Esclarecimento (TER)", sec: "termo", ok: faltaTER.length === 0, falta: faltaTER },
    { id: "acessoOuRel", nome: "Formulário de acesso OU relatório", sec: faltaAcesso.length <= faltaRel.length ? "acesso" : "relatorio",
      ok: faltaAcesso.length === 0 || faltaRel.length === 0,
      falta: faltaAcesso.length <= faltaRel.length ? faltaAcesso.map((x) => `formulário: ${x}`) : faltaRel.map((x) => `relatório: ${x}`) },
  ];
  const feitos = checklist.filter((c) => c.ok).length;

  return { itens, fams, nomesFam, idade, temOpioide, sc, tipoNome, previas, tratPrevio, tratTexto, exigeEscala2, escalasOk,
    proibidas, alertas, contraind, exStatus: [], exPend: [],
    faltaEscalas, faltaLME, faltaPresc, faltaTER, faltaAcesso, faltaRel, checklist, feitos };
}
