import { hojeISO } from "../shared/ui.jsx";
import { situacaoExame } from "../alzheimer/dados.js";
import { idadeDe } from "../pacienteComum.jsx";
import { semPonto, lista, fmt } from "../textoComum.js";
import { quadros, apresentacoes, familias, musculos, exames, formas, comprometimentos, tratamentos, exclusao } from "./dados.js";

export const novaToxina = () => ({
  quadro: "dis",
  cid: "",
  tipo: "inicio",
  hist: { inicio: "", historia: "", comorbidades: "", outrosMeds: "", semPotencial: false, ultima: "", resposta: "", adversos: "" },
  form: {
    formas: {}, cervical: null, ashworth: null, extensao: null, compr: {}, comprTxt: "", reab: null, reabTxt: "",
    previas: {}, semPrevio: false, excl: {}, data: hojeISO(),
  },
  plano: { produto: "100", musculos: [], aplicacoes: 2, segundoMes: 4 },
  presc: { itens: [], data: hojeISO() },
  lme: { anamnese: "", anamneseEditada: false, preenchidoPor: "medico", outroNome: "", outroCPF: "", docTipo: "CPF", data: hojeISO() },
  termo: { autoriza: null, data: hojeISO() },
  rel: { extra: "", usadoEm: null },
  exames: {},
  solic: { marcados: {}, codigos: {}, outros: [], motivo: "", data: hojeISO(), agrupar: false, principal: null, apacObs: "" },
  docs: { ident: false, resid: false, cns: false },
});

const vazio = (v) => v == null || String(v).trim() === "";
const num = (v) => { const n = parseFloat(String(v ?? "").replace(",", ".")); return n > 0 ? n : 0; };
export const nBR = (x) => String(Math.round(x * 10) / 10).replace(".", ",");
export const pesoDe = (pac) => num(pac.peso) || null;
export const ladoTxt = { D: "direito", E: "esquerdo", B: "bilateral" };

/* faixa por lado, em U: null quando as fontes não trazem dose para o produto e a idade */
export function faixaDe(id, { produto, crianca, peso, cervical, quadro }) {
  const m = musculos[id];
  if (!m) return null;
  const k = produto === "100" ? "a" : "b";
  if (quadro === "esp" && crianca) {
    const kg = m[`k${k}`];
    return kg && peso ? kg.map((x) => Math.round(x * peso * 10) / 10) : null;
  }
  const t = m.tipos?.[cervical];
  return (t ? t[k === "a" ? 0 : 1] : m[k]) || null;
}

/* dose de uma linha do plano, já somando os dois lados */
export const doseLinha = (l) => num(l.dose) * (l.lado === "B" ? 2 : 1);

/* dose máxima por sessão: distonia pelo PCDT; espasticidade pelas bulas (o PCDT remete a elas) */
export function limiteDe({ quadro, produto, crianca, peso, linhas }) {
  const kg = (porKg, teto, fonte) => (peso ? { u: Math.min(porKg * peso, teto), fonte: `${nBR(porKg)} U/kg, até ${teto} U; ${fonte}` } : { u: teto, fonte: `${teto} U; preencha o peso para o limite de ${nBR(porKg)} U/kg; ${fonte}` });
  if (quadro === "dis") {
    if (produto === "100") return crianca ? kg(6, 300, "PCDT, crianças") : { u: 360, fonte: "PCDT, adultos" };
    return crianca ? null : { u: 1000, fonte: "PCDT, adultos" };
  }
  if (produto === "100") return crianca ? kg(8, 300, "bula do Botox, crianças") : { u: 400, fonte: "bula do Botox, adultos, em 3 meses" };
  const ms = linhas.filter((l) => musculos[l.id]?.ms), mi = linhas.filter((l) => musculos[l.id]?.mi);
  const dois = (ls) => ls.some((l) => l.lado === "B") || (ls.some((l) => l.lado === "D") && ls.some((l) => l.lado === "E"));
  if (crianca) {
    if (ms.length && !mi.length) return dois(ms) ? kg(21, 840, "bula do Dysport, dois membros superiores") : kg(16, 640, "bula do Dysport, um membro superior");
    if (mi.length && !ms.length && !dois(mi)) return kg(15, 1000, "bula do Dysport, um membro inferior");
    return kg(30, 1000, "bula do Dysport, crianças");
  }
  const ombro = linhas.some((l) => musculos[l.id]?.reg === "ombro");
  return mi.length || ombro || !ms.length ? { u: 1500, fonte: "bula do Dysport, adultos" } : { u: 1000, fonte: "bula do Dysport, membro superior sem ombro" };
}

const somaMeses = (iso, n) => {
  const [a, m, d] = iso.split("-").map(Number);
  const x = new Date(a, m - 1 + n, 1);
  x.setDate(Math.min(d, new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate()));
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
};

/* o que a prescrição deve conter para cumprir o plano */
export function itemDoPlano(d, plano) {
  const meses = [plano.frascos, 0, 0, 0, 0, 0];
  if (d.plano.aplicacoes === 2) meses[(d.plano.segundoMes || 4) - 1] = plano.frascos;
  const via = plano.linhas.length && plano.linhas.every((l) => ["olho", "face"].includes(musculos[l.id]?.reg)) ? "subcutânea ou intramuscular" : "intramuscular";
  return { ap: d.plano.produto === "100" ? "tba100" : "tba500", meses,
    pos: `Aplicar ${nBR(plano.total)} U por sessão, por via ${via}, divididas em: ${plano.texto}. Uso exclusivo em serviço de aplicação, por médico capacitado. Intervalo mínimo de 3 meses entre as aplicações.` };
}

export function derivar(pac, d, med) {
  const q = quadros[d.quadro], dis = d.quadro === "dis";
  const itens = d.presc.itens || [];
  const fams = [...new Set(itens.map((i) => apresentacoes[i.ap]?.fam).filter(Boolean))];
  const nomesFam = fams.map((f) => familias[f].nome);
  const f = d.form, h = d.hist;
  const idade = idadeDe(pac), peso = pesoDe(pac);
  const crianca = !vazio(idade) && Number(idade) < 18;
  const renovacao = d.tipo === "continuidade";
  const fertil = pac.sexo === "F" && !vazio(idade) && Number(idade) >= 10 && Number(idade) < 50 && !h.semPotencial;
  const formasSel = dis ? formas.filter((x) => f.formas?.[x.id]) : [];
  const tem = (id) => !!f.formas?.[id] && dis;

  /* critérios de exclusão marcados que valem para este quadro e este paciente */
  const exclLista = exclusao[d.quadro].filter((e) => !(e.fem && pac.sexo === "M"));
  const excluidos = exclLista.filter((e) => f.excl?.[e.id]);
  const excluido = excluidos.length > 0;

  /* plano de aplicação */
  const ctx = { produto: d.plano.produto, crianca, peso, cervical: f.cervical, quadro: d.quadro };
  const linhas = (d.plano.musculos || []).map((l) => {
    const faixa = faixaDe(l.id, ctx), dose = num(l.dose);
    return { ...l, faixa, total: doseLinha(l), fora: !!faixa && dose > 0 && (dose < faixa[0] || dose > faixa[1]) };
  });
  const total = linhas.reduce((s, l) => s + l.total, 0);
  const u = Number(d.plano.produto);
  const limite = limiteDe({ ...ctx, linhas });
  const semDose = linhas.filter((l) => !(l.total > 0) || vazio(l.nome));
  const plano = {
    linhas, total, limite, semDose, frascos: Math.ceil(total / u), sobra: total ? Math.ceil(total / u) * u - total : 0,
    texto: linhas.filter((l) => l.total > 0).map((l) => `${l.nome.charAt(0).toLowerCase()}${l.nome.slice(1)}${ladoTxt[l.lado] ? ` ${ladoTxt[l.lado]}` : ""} ${nBR(num(l.dose))} U${l.lado === "B" ? " de cada lado" : ""}${l.pontos ? ` (${l.pontos} ${String(l.pontos) === "1" ? "ponto" : "pontos"})` : ""}`).join("; "),
  };
  const doPlano = total > 0 ? itemDoPlano(d, plano) : null;
  const igualAoPlano = !!doPlano && itens.length === 1 && itens[0].ap === doPlano.ap && itens[0].pos === doPlano.pos && itens[0].meses.every((x, i) => Number(x) === doPlano.meses[i]);

  /* exames */
  const obrig = renovacao ? [] : [fertil && "bhcg", tem("lar") && "laringo"].filter(Boolean);
  const exStatus = exames.filter((e) => obrig.includes(e.id)).map((e) => ({ ...e, sit: situacaoExame(e, d.exames[e.id]) }));
  const exPend = exStatus.filter((e) => !e.sit.ok).map((e) => `${e.nome}: ${e.sit.txt}`);
  const examesTexto = exames.filter((e) => d.exames[e.id]?.feito).map((e) => {
    const r = d.exames[e.id], par = [semPonto(r.resultado), r.data && fmt(r.data)].filter(Boolean).join(", ");
    return `${e.nome}${par ? ` (${par})` : ""}`;
  }).join("; ");
  const semImagemCerv = tem("cerv") && !renovacao && !d.exames.emg?.feito && !d.exames.tccerv?.feito;

  /* textos derivados */
  const tratTexto = tratamentos[d.quadro].filter(([id]) => f.previas?.[id]?.on).map(([id, nome]) => { const t = semPonto(f.previas[id].txt); return `${nome}${t ? ` (${t})` : ""}`; }).join("; ");
  const tratPrevio = tratTexto ? true : f.semPrevio ? false : null;
  const compr = comprometimentos.filter(([id]) => f.compr?.[id]);
  const eamOk = ["1", "1+", "2", "3"].includes(f.ashworth);
  const ultimaOk = /^\d{4}-\d{2}-\d{2}$/.test(h.ultima || "");
  const reaplicar = ultimaOk ? somaMeses(h.ultima, 3) : "";

  /* alertas */
  const alertas = [];
  if (limite && total > limite.u) alertas.push(`Dose total de ${nBR(total)} U acima do máximo por sessão: ${nBR(limite.u)} U (${limite.fonte}).`);
  const fora = linhas.filter((l) => l.fora);
  if (fora.length) alertas.push(`Fora da faixa de referência: ${fora.map((l) => `${l.nome} (${nBR(num(l.dose))} U; faixa de ${nBR(l.faixa[0])} a ${nBR(l.faixa[1])} U por lado)`).join("; ")}.`);
  if (dis && crianca && d.plano.produto === "500" && total > 0) alertas.push("Distonia em menor de 18 anos: o PCDT só traz dose máxima para a apresentação de 100 U, e a de 500 U não foi registrada para menores de 2 anos.");
  if (!dis && !vazio(idade) && Number(idade) < 2 && total > 0) alertas.push("Menor de 2 anos: as bulas só trazem dose para espasticidade a partir de 2 anos.");
  if (!dis && crianca && !peso && total > 0) alertas.push("Preencha o peso: em menores de 18 anos a dose é calculada em U/kg.");
  if (!dis && crianca && d.plano.produto === "500" && linhas.some((l) => musculos[l.id]?.ms) && d.plano.aplicacoes === 2 && (d.plano.segundoMes || 4) < 5) alertas.push("Membro superior em criança, apresentação de 500 U: a bula do Dysport pede pelo menos 16 semanas entre as aplicações. Programe a segunda para o 5º mês.");
  if (doPlano && itens.length && !igualAoPlano) alertas.push("A prescrição está diferente do plano de aplicação. Leve o plano para a prescrição de novo ou confira a diferença.");
  if (reaplicar && reaplicar > hojeISO()) alertas.push(`Última aplicação em ${fmt(h.ultima)}: o intervalo mínimo de 3 meses só se completa em ${fmt(reaplicar)}.`);
  if (dis) {
    const esperado = formas.find((x) => x.cid === d.cid);
    if (esperado && formasSel.length && !tem(esperado.id) && !tem("segm")) alertas.push(`O CID-10 ${d.cid} costuma corresponder a ${esperado.nome.toLowerCase()}, que não está marcado na forma clínica.`);
    if (semImagemCerv) alertas.push("Distonia cervical: a página da SESAB lista eletromiografia ou tomografia na abertura, mas o fluxo diz \"a critério médico\". Se não pedir, justifique no relatório.");
  } else {
    if (f.ashworth === "0") alertas.push("Ashworth 0: o PCDT da espasticidade inclui os graus 1, 1+, 2 e 3.");
    if (f.ashworth === "4") alertas.push("Ashworth 4: o PCDT inclui os graus 1, 1+, 2 e 3; contratura fixa ou anquilose com grau 4 é critério de exclusão.");
    if (f.reab === false) alertas.push("Sem reabilitação: o PCDT exige programa de reabilitação ou, no mínimo, fisioterapia ou terapia ocupacional.");
    if (f.extensao === "gener") alertas.push("Espasticidade generalizada: o PCDT inclui a forma focal ou segmentar. Se o alvo é um segmento, marque segmentar e descreva-o na história.");
  }
  itens.forEach((i) => { const a = apresentacoes[i.ap]; if (a?.max && i.meses.some((x) => Number(x) > a.max)) alertas.push(`${a.nome}: quantidade acima do máximo mensal do SIGTAP (${a.max} frascos).`); });

  /* pendências */
  const faltaMed = [];
  if (vazio(med.nome)) faltaMed.push("nome do médico");
  if (vazio(med.crm)) faltaMed.push("CRM");
  if (vazio(med.uf)) faltaMed.push("UF do CRM");

  const faltaPlano = [];
  if (!linhas.length) faltaPlano.push("escolher os músculos");
  else {
    const semLado = linhas.filter((l) => !l.lado && !musculos[l.id]?.linha);
    if (semLado.length) faltaPlano.push(`lado de ${semLado.map((l) => l.nome || "outro músculo").join(", ")}`);
    if (semDose.length) faltaPlano.push(`dose de ${semDose.map((l) => l.nome || "outro músculo").join(", ")}`);
  }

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
  if (pac.incapaz && vazio(pac.responsavel)) faltaTER.push("responsável legal");
  faltaTER.push(...faltaMed);

  /* o que formulário e relatório têm em comum */
  const faltaClin = [];
  if (!d.cid) faltaClin.push("CID-10");
  if (dis) { if (!formasSel.length) faltaClin.push("forma clínica"); }
  else {
    if (!f.ashworth) faltaClin.push("Ashworth modificada");
    else if (!eamOk) faltaClin.push("Ashworth de 1 a 3 (critério de inclusão)");
    if (!["focal", "segm"].includes(f.extensao)) faltaClin.push("extensão focal ou segmentar");
    if (!compr.length) faltaClin.push("comprometimento funcional, dor ou risco de deformidade");
    if (f.reab !== true) faltaClin.push("reabilitação, fisioterapia ou terapia ocupacional");
  }
  if (excluido) faltaClin.push("há critério de exclusão marcado");

  const faltaAcesso = [];
  if (vazio(pac.nome)) faltaAcesso.push("nome do paciente");
  faltaAcesso.push(...faltaClin);
  if (dis && !f.ashworth) faltaAcesso.push("Ashworth modificada (o formulário pede)");
  if (!dis && vazio(pac.cns)) faltaAcesso.push("CNS do paciente");
  if (!dis && vazio(pac.cpf)) faltaAcesso.push("CPF do paciente");
  faltaAcesso.push(...faltaMed);

  const faltaRel = [...faltaClin];
  if (vazio(h.historia)) faltaRel.push("história clínica");
  if (tratPrevio == null) faltaRel.push("tratamentos prévios");
  if (renovacao && !ultimaOk) faltaRel.push("data da última aplicação");
  if (renovacao && vazio(h.resposta)) faltaRel.push("resposta à última aplicação");
  faltaRel.push(...faltaPlano);
  if (!itens.length) faltaRel.push("medicamento solicitado");
  if (!d.rel.usadoEm) faltaRel.push("copiar ou imprimir o relatório");

  /* distonia: formulário OU relatório. Espasticidade: relatório (o formulário é dispensável se ele estiver completo) */
  const usaAcesso = dis && faltaAcesso.length <= faltaRel.length;
  const checklist = [
    ...(dis ? [] : [{ id: "cns", nome: "Cartão Nacional de Saúde (cópia)", ok: !!d.docs.cns, manual: true, falta: ["confirmar que o paciente trouxe a cópia"] }]),
    { id: "ident", nome: "Identidade e CPF do paciente (cópia)", ok: d.docs.ident, manual: true, falta: ["confirmar que o paciente trouxe a cópia"] },
    { id: "resid", nome: "Comprovante de residência (cópia)", ok: d.docs.resid, manual: true, falta: ["confirmar a cópia; se em nome de terceiros, formulário específico"] },
  ];
  if (exStatus.length) checklist.push({ id: "exames", nome: "Exames para abertura", sec: "exames", ok: !exPend.length, falta: exPend });
  checklist.push(
    { id: "presc", nome: "Prescrição médica", sec: "prescricao", ok: !faltaPresc.length, falta: faltaPresc },
    { id: "lme", nome: "LME", sec: "lme", ok: !faltaLME.length, falta: faltaLME },
    { id: "ter", nome: "Termo de Esclarecimento (TER)", sec: "termo", ok: !faltaTER.length, falta: faltaTER },
    { id: "clinico", nome: dis ? "Formulário de acesso OU relatório" : "Relatório médico", sec: usaAcesso ? "acesso" : "relatorio",
      ok: !faltaRel.length || (dis && !faltaAcesso.length),
      falta: usaAcesso ? faltaAcesso.map((x) => `formulário: ${x}`) : faltaRel.map((x) => `relatório: ${x}`) },
  );
  const feitos = checklist.filter((c) => c.ok).length;

  return { q, dis, itens, fams, nomesFam, idade, peso, crianca, renovacao, fertil, formasSel, exclLista, excluidos, excluido, contraind: excluido,
    ctx, plano, doPlano, igualAoPlano, obrig, exStatus, exPend, examesTexto, tratTexto, tratPrevio, compr,
    comprTexto: lista(compr.map((c) => c[2])), eamOk, reaplicar, alertas,
    faltaPlano, faltaLME, faltaPresc, faltaTER, faltaAcesso, faltaRel, checklist, feitos };
}
