/* Esclerose múltipla — PCDT (Portaria Conjunta SAES/SECTICS nº 8, de 12/09/2024, com o rastreio de tuberculose revisto em 2025)
   e orientações da SESAB/BA (fluxo de acesso de 07/04/2026). Fonte: https://www.ba.gov.br/saude/publicacoes/patologia/esclerose-multipla */
import { pedidos as pedAlz } from "../alzheimer/dados.js";

export const LINK_SESAB = "https://www.ba.gov.br/saude/publicacoes/patologia/esclerose-multipla";
export const LINK_PCDT = "https://www.gov.br/saude/pt-br/assuntos/pcdt/e/esclerose-multipla";
export const PORTARIA = "Portaria Conjunta SAES/SECTICS nº 8, de 12 de setembro de 2024";

export const cids = [{ cod: "G35", desc: "Esclerose múltipla" }];

/* "lme" é o texto exato da lista do LME 2026; max = quantidade máxima por mês no SIGTAP (competência 12/2026) */
export const apresentacoes = {
  ifn30: { fam: "ifn", nome: "Betainterferona 1a 30 mcg (6.000.000 UI) injetável", un: "caneta", max: 5, via: "intramuscular", lme: "Betainterferona 1a 6.000.000 UI (30mcg) (caneta preenchida)" },
  ifn22: { fam: "ifn", nome: "Betainterferona 1a 22 mcg (6.000.000 UI) injetável", un: "seringa", max: 14, via: "subcutâneo", lme: "Betainterferona 1a 6.000.000 UI (22 mcg) (seringa preenchida)" },
  ifn44: { fam: "ifn", nome: "Betainterferona 1a 44 mcg (12.000.000 UI) injetável", un: "seringa", max: 14, via: "subcutâneo", lme: "Betainterferona 1a 12.000.000 UI (44 mcg) (seringa preenchida)" },
  ifn1b: { fam: "ifn", nome: "Betainterferona 1b 300 mcg (9.600.000 UI) injetável", un: "frasco", max: 16, via: "subcutâneo", lme: "Betainterferona 1b 9.600.000 UI (300 mcg) (frasco-ampola)" },
  glat40: { fam: "glat", nome: "Glatirâmer 40 mg injetável", un: "seringa", max: 14, via: "subcutâneo", lme: "Glatirâmer 40 mg injetável (seringa preenchida)" },
  teri14: { fam: "teri", nome: "Teriflunomida 14 mg", un: "comprimido", max: 31, lme: "Teriflunomida 14 mg (comprimido)" },
  dmf120: { fam: "dmf", nome: "Fumarato de dimetila 120 mg", un: "cápsula", max: 14, lme: "Fumarato de dimetila 120 mg (comprimido)" },
  dmf240: { fam: "dmf", nome: "Fumarato de dimetila 240 mg", un: "cápsula", max: 62, lme: "Fumarato de dimetila 240 mg (comprimido)" },
  aza50: { fam: "aza", nome: "Azatioprina 50 mg", un: "comprimido", mg: 50, max: 248, lme: "Azatioprina 50 mg (comprimido)" },
  fing05: { fam: "fing", nome: "Fingolimode 0,5 mg", un: "cápsula", max: 31, lme: "Fingolimode 0,5 mg (cápsula)" },
  nata300: { fam: "nata", nome: "Natalizumabe 300 mg injetável", un: "frasco", max: 2, via: "intravenoso", lme: "Natalizumabe 300 mg (frasco-ampola)" },
  clad10: { fam: "clad", nome: "Cladribina 10 mg", un: "comprimido", max: 10, continuo: false, lme: "Cladribina 10 mg (comprimido)" },
  alen12: { fam: "alen", nome: "Alentuzumabe 10 mg/mL injetável (frasco-ampola de 1,2 mL)", un: "frasco", max: 5, via: "intravenoso", continuo: false, lme: "Alentuzumabe 10 mg/ml sol inj (fr-amp) 1,2 ml" },
};

/* na ordem do formulário; curto = como aparece no formulário impresso; linha1 = 1ª linha da baixa ou moderada atividade.
   contra = contraindicações do item 7.7 do PCDT */
export const familias = {
  ifn: { nome: "Betainterferonas", linha1: true, indicacao: "1ª linha na baixa ou moderada atividade. 30 mcg intramuscular 1 vez por semana; 22 ou 44 mcg subcutâneo 3 vezes por semana; ou 1b subcutâneo em dias alternados.",
    contra: ["Hipersensibilidade à betainterferona ou a excipiente", "Depressão grave ou ideação suicida (betainterferona 1a)"] },
  glat: { nome: "Glatirâmer", linha1: true, indicacao: "1ª linha na baixa ou moderada atividade. 40 mg subcutâneo 3 vezes por semana. A SESAB lista só a apresentação de 40 mg.",
    contra: ["Hipersensibilidade ao acetato de glatirâmer ou ao manitol"] },
  teri: { nome: "Teriflunomida", linha1: true, tb: true, adulto: true, indicacao: "1ª linha na baixa ou moderada atividade. 14 mg ao dia. Contraindicada na gravidez e em quem pode engravidar sem contracepção confiável.",
    contra: ["Hipersensibilidade à teriflunomida ou à leflunomida", "Insuficiência hepática grave", "Gravidez, ou potencial de engravidar sem contracepção confiável"] },
  dmf: { nome: "Fumarato de dimetila", linha1: true, tb: true, adulto: true, indicacao: "1ª linha na baixa ou moderada atividade. 120 mg 2 vezes ao dia por 7 dias; depois, 240 mg 2 vezes ao dia.",
    contra: ["Hipersensibilidade ao fumarato de dimetila", "LEMP suspeita ou confirmada"] },
  aza: { nome: "Azatioprina", linha1: true, tb: true, indicacao: "Opção menos eficaz da 1ª linha: só em casos de pouca adesão às formas parenterais. 1 a 3 mg/kg/dia.",
    contra: ["Hipersensibilidade à azatioprina ou à mercaptopurina"] },
  fing: { nome: "Fingolimode", tb: true, indicacao: "2ª linha na baixa ou moderada atividade, após falha a medicamento da 1ª linha. 0,5 mg ao dia. Primeira dose sob supervisão por 6 horas, com eletrocardiograma antes e depois.",
    contra: ["Hipersensibilidade ao fingolimode", "Nos últimos 6 meses: infarto, AVC, AIT, angina instável, insuficiência cardíaca descompensada com internação ou classe III/IV",
      "Bloqueio atrioventricular de 2º grau Mobitz II ou de 3º grau, ou doença do nó sinusal, sem marca-passo", "Hipertensão não controlada ou apneia do sono grave não tratada",
      "Uso de antiarrítmico classe Ia ou III", "Intervalo QT de 500 ms ou mais", "Insuficiência hepática grave (Child-Pugh C)"] },
  nata: { nome: "Natalizumabe", tb: true, adulto: true, indicacao: "1ª linha na alta atividade; 3ª linha na baixa ou moderada, após falha ou contraindicação ao fingolimode. 300 mg intravenoso a cada 4 semanas.",
    contra: ["Hipersensibilidade ao natalizumabe", "LEMP", "Imunocomprometimento ou risco aumentado de infecção oportunista", "Uso junto com betainterferona ou glatirâmer", "Câncer (exceto carcinoma basocelular)"] },
  clad: { nome: "Cladribina", tb: true, adulto: true, indicacao: "2ª linha na alta atividade, após falha ou contraindicação ao natalizumabe. 1,75 mg/kg por ano, em dois ciclos anuais; dose pela faixa de peso.",
    contra: ["Hipersensibilidade à cladribina", "Infecção pelo HIV", "Infecção crônica ativa (tuberculose ou hepatite)", "Imunocomprometimento, imunossupressor ou mielossupressor em uso", "Malignidade ativa",
      "Insuficiência renal moderada ou grave (depuração abaixo de 60 mL/min)", "Gravidez ou lactação"] },
  alen: { nome: "Alentuzumabe", tb: true, adulto: true, indicacao: "3ª linha na alta atividade, após falha ou contraindicação à cladribina. 12 mg/dia por 5 dias; depois de 12 meses, 12 mg/dia por 3 dias.",
    contra: ["Hipersensibilidade ao alentuzumabe", "Infecção pelo HIV", "Infecção ativa grave", "Hipertensão não controlada", "História de dissecção de artérias cervicocefálicas", "História de AVC",
      "História de angina ou infarto", "Coagulopatia, antiagregante ou anticoagulante em uso"] },
};
export const ordemFam = Object.keys(familias);

const m6 = (v) => Array(6).fill(v);
const inj = (id, ap, nome, pos, meses) => ({ id, fam: apresentacoes[ap].fam, nome, itens: [{ ap, pos, meses }] });

/* Quadros 3 e 4 do PCDT: comprimidos por semana conforme o peso e distribuição nos 5 dias */
const CLAD = [[110, 10, 10], [100, 10, 9], [90, 9, 8], [80, 8, 7], [70, 7, 7], [60, 6, 6], [50, 5, 5], [40, 4, 4]];
export const cladribinaPorPeso = (peso) => { const l = CLAD.find(([min]) => peso >= min); return l ? [l[1], l[2]] : null; };
const diasClad = (n) => {
  if (n === 4) return "1 comprimido ao dia, do 1º ao 4º dia";
  const dois = n - 5;
  if (!dois) return "1 comprimido ao dia, por 5 dias";
  if (dois === 5) return "2 comprimidos em dose única ao dia, por 5 dias";
  const resto = dois === 4 ? "1 comprimido no 5º dia" : `1 comprimido ao dia do ${dois + 1}º ao 5º dia`;
  return `2 comprimidos em dose única ${dois === 1 ? "no 1º dia" : `ao dia do 1º ao ${dois}º dia`} e ${resto}`;
};

/* esquemas prontos (editáveis). Injetáveis 3x/semana: 26 semanas = 78 doses no semestre, 13 por mês. */
export function esquemasPara(peso) {
  const c = peso ? cladribinaPorPeso(peso) : null;
  const sc3 = (mg) => `Aplicar ${mg} por via subcutânea 3 vezes por semana, com intervalo de pelo menos 48 horas, em rodízio dos locais, uso contínuo.`;
  return [
    inj("ifn30", "ifn30", "Betainterferona 1a 30 mcg, 1 vez por semana (IM)", "Aplicar 30 mcg (1 caneta) por via intramuscular 1 vez por semana, uso contínuo.", [5, 4, 4, 5, 4, 4]),
    inj("ifn22", "ifn22", "Betainterferona 1a 22 mcg, 3 vezes por semana (SC)", sc3("22 mcg (1 seringa)"), m6(13)),
    inj("ifn44", "ifn44", "Betainterferona 1a 44 mcg, 3 vezes por semana (SC)", sc3("44 mcg (1 seringa)"), m6(13)),
    inj("ifn1b", "ifn1b", "Betainterferona 1b, em dias alternados (SC)", "Aplicar 0,25 mg (8.000.000 UI) por via subcutânea em dias alternados, em rodízio dos locais, uso contínuo.", m6(15)),
    inj("glat40", "glat40", "Glatirâmer 40 mg, 3 vezes por semana (SC)", sc3("40 mg (1 seringa)"), m6(13)),
    inj("teri14", "teri14", "Teriflunomida 14 mg/dia", "Tomar 1 comprimido por via oral ao dia, uso contínuo.", m6(30)),
    { id: "dmfIni", fam: "dmf", nome: "Início: 120 mg 12/12 h por 7 dias, depois 240 mg 12/12 h", itens: [
      { ap: "dmf120", pos: "Tomar 1 cápsula por via oral de 12/12 horas, com alimento, nos primeiros 7 dias.", meses: [14, 0, 0, 0, 0, 0] },
      { ap: "dmf240", pos: "A partir do 8º dia, tomar 1 cápsula por via oral de 12/12 horas, com alimento, uso contínuo.", meses: [46, 60, 60, 60, 60, 60] }] },
    inj("dmf240", "dmf240", "Manutenção: 240 mg 12/12 h", "Tomar 1 cápsula por via oral de 12/12 horas, com alimento, uso contínuo.", m6(60)),
    ...[1, 2, 3, 4].map((n) => inj(`aza${n * 50}`, "aza50", `Azatioprina ${n * 50} mg/dia`, `Tomar ${n} comprimido${n > 1 ? "s" : ""} por via oral ao dia, após refeição, uso contínuo.`, m6(n * 30))),
    inj("fing05", "fing05", "Fingolimode 0,5 mg/dia", "Tomar 1 cápsula por via oral ao dia, uso contínuo. Primeira dose em serviço de saúde, com monitorização por 6 horas.", m6(30)),
    inj("nata300", "nata300", "Natalizumabe 300 mg a cada 4 semanas (IV)", "Infundir 300 mg (1 frasco-ampola) por via intravenosa a cada 4 semanas, em serviço de infusão, uso contínuo.", m6(1)),
    ...(c ? [inj("clad", "clad10", `Ciclo anual para ${String(peso).replace(".", ",")} kg: ${c[0]} + ${c[1]} comprimidos`,
      `Semana 1 (início do 1º mês): ${diasClad(c[0])}. Semana 2 (início do 2º mês): ${diasClad(c[1])}. Via oral, ciclo anual.`, [c[0], c[1], 0, 0, 0, 0])] : []),
    inj("alen1", "alen12", "1º ciclo: 12 mg/dia por 5 dias (60 mg)", "Infundir 12 mg (1 frasco-ampola) por via intravenosa ao dia, por 5 dias consecutivos (dose total de 60 mg), em ambiente hospitalar.", [5, 0, 0, 0, 0, 0]),
    inj("alen2", "alen12", "Ciclo seguinte: 12 mg/dia por 3 dias (36 mg)", "Infundir 12 mg (1 frasco-ampola) por via intravenosa ao dia, por 3 dias consecutivos (dose total de 36 mg), pelo menos 12 meses após o ciclo anterior, em ambiente hospitalar.", [3, 0, 0, 0, 0, 0]),
  ];
}

/* exames (validade em meses; null = a SESAB não fixa validade).
   abre: true = todos os medicamentos, ou lista de medicamentos; monit: validade na renovação por medicamento */
const seis = { ifn: 6, aza: 6, teri: 6, clad: 6, dmf: 6 };
export const exames = [
  { id: "rm", nome: "Ressonância magnética do encéfalo", val: 12, abre: true, monit: {} },
  { id: "hemo", nome: "Hemograma completo", val: 3, abre: true, monit: { ...seis, fing: 6, nata: 1, alen: 1 } },
  { id: "hiv", nome: "Anti-HIV", val: 6, abre: true, monit: {} },
  { id: "vdrl", nome: "VDRL", val: 3, abre: true, monit: {} },
  { id: "b12", nome: "Vitamina B12", val: 3, abre: true, monit: {} },
  { id: "tsh", nome: "TSH", val: 3, abre: true, monit: { ifn: 12, alen: 3 } },
  { id: "tgo", nome: "AST/TGO", val: 3, abre: true, monit: { ...seis, alen: 1 } },
  { id: "tgp", nome: "ALT/TGP", val: 3, abre: true, monit: { ...seis, alen: 1 } },
  { id: "bhcg", nome: "Beta-HCG", val: 1, abre: true, fertil: true, monit: {}, nota: "indivíduo com potencial gestacional" },
  { id: "fa", nome: "Fosfatase alcalina", val: 3, abre: ["aza", "ifn", "nata"], monit: seis },
  { id: "ggt", nome: "Gama-GT", val: 3, abre: ["aza", "ifn"], monit: seis },
  { id: "bili", nome: "Bilirrubinas", val: 3, abre: ["aza", "ifn", "fing", "nata"], monit: seis },
  { id: "linf", nome: "Contagem de linfócitos", val: 6, abre: ["clad", "dmf", "fing"], monit: { clad: 6, dmf: 6 }, nota: "vem no hemograma completo; registre também o valor nos critérios de exclusão" },
  { id: "oft", nome: "Avaliação oftalmológica", val: 12, abre: ["fing"], olho: true, monit: { fing: 12 }, nota: "fingolimode com diabetes ou uveíte" },
  { id: "creat", nome: "Creatinina", val: 3, abre: ["alen"], monit: { alen: 1 } },
  { id: "urina", nome: "Urina com contagem de células", val: 3, abre: ["alen"], monit: { alen: 1 } },
  { id: "tb", nome: "PPD (prova tuberculínica) ou IGRA", val: null, abre: ["alen", "clad", "teri"], monit: {}, nota: "TB ativa ou ILTB: enviar laudo com o tratamento e o prazo para iniciar o medicamento" },
  { id: "rxt", nome: "Radiografia de tórax", val: null, monit: {}, nota: "PCDT: excluir TB ativa antes de todos, menos betainterferona e glatirâmer" },
  { id: "ecg", nome: "Eletrocardiograma", val: null, monit: {}, nota: "fingolimode: antes e 6 horas após a primeira dose" },
  { id: "lcr", nome: "Exame do líquor (bandas oligoclonais)", val: null, monit: {}, nota: "se houver dúvida diagnóstica" },
  { id: "pev", nome: "Potencial evocado visual", val: null, monit: {}, nota: "se houver dúvida sobre o nervo óptico" },
];

/* pedidos de exame — códigos conferidos na tabela SIGTAP de 12/2026 (editáveis na tela) */
const daAlz = (id, ref = id) => ({ ...pedAlz.find((p) => p.id === id), ref });
export const pedidos = [
  { ...daAlz("rm"), nome: "Ressonância magnética de crânio (encéfalo), com contraste" },
  { id: "rmc", nome: "Ressonância magnética de coluna cervical", cod: "0207010030", ref: "rmc", grupo: "imagem" },
  { id: "rmt", nome: "Ressonância magnética de coluna torácica", cod: "0207010056", ref: "rmt", grupo: "imagem" },
  { id: "rxt", nome: "Radiografia de tórax (PA e perfil)", cod: "0204030153", ref: "rxt", grupo: "imagem" },
  { id: "ecg", nome: "Eletrocardiograma", cod: "0211020036", ref: "ecg", grupo: "imagem" },
  { id: "pev", nome: "Potencial evocado visual", cod: "0211050121", ref: "pev", grupo: "imagem" },
  { id: "oft", nome: "Mapeamento de retina", cod: "0211060127", ref: "oft", grupo: "imagem" },
  daAlz("hemo"), daAlz("hiv"), daAlz("vdrl"), daAlz("b12"), daAlz("tsh"), daAlz("tgo"), daAlz("tgp"),
  { id: "bhcg", nome: "Dosagem de gonadotrofina coriônica humana (Beta-HCG)", cod: "0202060217", ref: "bhcg", grupo: "lab" },
  { id: "fa", nome: "Dosagem de fosfatase alcalina", cod: "0202010422", ref: "fa", grupo: "lab" },
  { id: "ggt", nome: "Dosagem de gama-glutamiltransferase (gama-GT)", cod: "0202010465", ref: "ggt", grupo: "lab" },
  { id: "bili", nome: "Dosagem de bilirrubina total e frações", cod: "0202010201", ref: "bili", grupo: "lab" },
  daAlz("creat"),
  { id: "urina", nome: "Análise de caracteres físicos, elementos e sedimento da urina", cod: "0202050017", ref: "urina", grupo: "lab" },
  { id: "ppd", nome: "Prova tuberculínica (PPD)", cod: "0202030245", ref: "tb", grupo: "lab" },
  { id: "igra", nome: "Teste de liberação de interferon-gama (IGRA)", cod: "0202031365", ref: "tb", grupo: "lab" },
  { id: "boc", nome: "Pesquisa de bandas oligoclonais no líquor", cod: "", ref: "lcr", grupo: "lab" },
];

/* ---------- formulário de acesso (modelo 2026) ---------- */
export const formas = [
  ["EMRR", "Remitente Recorrente (EMRR)", "forma remitente-recorrente (EMRR)"],
  ["EMSP", "Secundária Progressiva (EMSP)", "forma secundária progressiva (EMSP)"],
  ["EMPP", "Primária Progressiva (EMPP)", "forma primária progressiva (EMPP)"],
  ["CIS", "Síndrome Clinicamente Isolada (Clinically Isolated Syndrome - CIS)", "síndrome clinicamente isolada (CIS)"],
];
export const atividades = [["baixa", "Baixa ou moderada atividade"], ["alta", "Alta atividade"]];

/* espaco/tempo: a linha exige demonstrar disseminação no espaço / no tempo */
export const mcdonald = [
  { id: "a", surtos: "2 ou mais surtos", lesoes: "2 ou mais lesões" },
  { id: "b", surtos: "2 ou mais surtos", lesoes: "1 lesão + evidência clara de surto anterior envolvendo uma lesão em localização anatômica distinta" },
  { id: "c", surtos: "2 ou mais surtos", lesoes: "1 lesão", espaco: true },
  { id: "d", surtos: "1 surto", lesoes: "2 ou mais lesões", tempo: true },
  { id: "e", surtos: "1 surto", lesoes: "1 lesão", espaco: true, tempo: true },
];
export const dispEspaco = [["surto", "Novo surto em localização diferente", "novo surto em localização diferente no SNC"], ["rm", "Ressonância magnética", "ressonância magnética"]];
export const dispTempo = [["surto", "Novo surto", "novo surto"], ["rm", "Ressonância magnética", "ressonância magnética"], ["boc", "Bandas oligoclonais no líquor", "bandas oligoclonais no líquor"]];

export const eventos = [
  ["falha", "Falha terapêutica", "falha terapêutica"], ["intol", "Intolerância", "intolerância"], ["adv", "Reação adversa", "reação adversa não controlável"],
  ["adesao", "Falta de adesão", "falta de adesão"], ["contra", "Contraindicação", "contraindicação"],
];
export const mudancas = [
  ["intol", "Intolerância ao medicamento", "Intolerância ao medicamento. Tipo:", "tipo"],
  ["adv", "Reações adversas", "Reações adversas. Sintomas apresentados:", "sintomas"],
  ["adesao", "Falta de adesão ao tratamento", "Falta de adesão ao tratamento. Motivo:", "motivo"],
  ["falha", "Falha terapêutica (anexar RM com as novas lesões em T2)", "", "ex.: 1 surto e 5 novas lesões em T2 em 12 meses"],
];

export const exclusao = [
  ["contra", "Intolerância, hipersensibilidade ou contraindicação ao medicamento solicitado"],
  ["hep", "TGP ou TGO acima de 20 vezes o limite superior, gama-GT ou bilirrubina total acima de 10 vezes, ou icterícia"],
];

/* ---------- EDSS (modelo SESAB / Apêndice 1 do PCDT) ---------- */
export const sistemas = [
  { id: "pir", nome: "Funções piramidais", graus: ["Normal", "Sinais Anormais sem incapacidade", "Incapacidade mínima", "Discreta ou moderada paraparesia ou hemiparesia; monoparesia grave", "Paraparesia ou hemiparesia acentuada; quadriparesia moderada ou monoplegia", "Paraplegia, hemiplegia ou acentuada quadriparesia", "Quadriplegia"] },
  { id: "cer", nome: "Funções cerebelares", graus: ["Normal", "Sinais anormais sem incapacidade", "Ataxia discreta em qualquer membro", "Ataxia moderada de tronco ou de membros", "Incapaz de realizar movimentos coordenados devido à ataxia"] },
  { id: "tro", nome: "Funções do tronco cerebral", graus: ["Normal", "Somente sinais anormais", "Nistagmo moderado ou outra incapacidade leve", "Nistagmo grave, acentuada paresia extraocular ou incapacidade moderada de outros cranianos", "Disartria acentuada ou outra incapacidade acentuada", "Incapacidade de deglutir ou falar"] },
  { id: "sen", nome: "Funções sensitivas", graus: ["Normal", "Diminuição de sensibilidade ou estereognosia em 1-2 membros",
    "Diminuição discreta de tato ou dor ou da sensibilidade posicional e/ou diminuição moderada da vibratória ou estereognosia em 1-2 membros; ou diminuição somente da vibratória em 3-4 membros",
    "Diminuição moderada de tato ou dor, ou posicional e/ou perda da vibratória em 1-2 membros; ou diminuição discreta de tato ou dor e/ou diminuição moderada de toda propriocepção em 3-4 membros",
    "Diminuição acentuada de tato ou dor, ou perda da propriocepção em 1-2 membros; ou diminuição moderada de tato ou dor e/ou diminuição acentuada da propriocepção em mais de 2 membros.",
    "Perda da sensibilidade de 1-2 membros; ou moderada diminuição de tato ou dor e/ou perda da propriocepção na maior parte do corpo abaixo da cabeça.", "Anestesia da cabeça para baixo"] },
  { id: "ves", nome: "Funções vesicais", graus: ["Normal", "Sintomas urinários sem incontinência", "Incontinência < ou igual uma vez por semana", "Incontinência > ou igual uma vez por semana", "Incontinência diária ou mais que 1 vez por dia", "Caracterização contínua", "Grau 5 para bexiga e grau 5 para disfunção retal"] },
  { id: "int", nome: "Funções intestinais", graus: ["Normal", "Obstipação menos que diária sem incontinência", "Obstipação diária sem incontinência", "Incontinência < uma vez semana", "Incontinência > uma vez semana", "Sem controle de esfíncter retal", "Grau 5 para bexiga e grau 5 para disfunção retal"] },
  { id: "vis", nome: "Funções visuais", graus: ["Normal", "Escotoma com acuidade visual (AV) igual ou melhor que 20/30", "Pior olho com escotoma e AV de 20/30 a 20/59", "Pior olho com grande escotoma, ou diminuição moderada dos campos, mas com AV de 20/60 a 20/99",
    "Pior olho com diminuição acentuada dos campos a AV de 20/100 a 20/200; ou grau 3 com AV do melhor olho igual ou menor que 20/60", "Pior olho com AV menor que 20/200; ou grau 4 com AV do melhor olho igual ou menor que 20/60", "Grau 5 com AV do melhor olho igual ou menor que 20/60"] },
  { id: "men", nome: "Funções mentais", graus: ["Normal", "Alteração apenas do humor", "Diminuição discreta da mentação", "Diminuição normal da mentação", "Diminuição acentuada da mentação (moderada síndrome cerebelar crônica)", "Demência ou grave síndrome cerebral crônica"] },
  { id: "out", nome: "Outras funções", graus: ["Nenhuma", "Qualquer outro achado devido à EM"] },
];
/* a partir de 4,0 o escore é definido pela marcha e pela autonomia */
export const marchas = [
  ["livre", "Caminha sem limitação de distância", null], ["4", "Sem ajuda ou descanso até 500 m", 4], ["4.5", "Sem ajuda ou descanso até 300 m", 4.5], ["5", "Sem ajuda ou descanso até 200 m", 5],
  ["5.5", "Sem ajuda ou descanso até 100 m", 5.5], ["6", "Auxílio unilateral (bengala, muleta) para cerca de 100 m", 6], ["6.5", "Auxílio bilateral constante para 20 m", 6.5],
  ["7", "Cadeira de rodas; entra e sai sem ajuda", 7], ["7.5", "Cadeira de rodas; pode precisar de ajuda para a transferência", 7.5], ["8", "Restrito à cadeira ou à cama; mantém o uso dos braços", 8],
  ["8.5", "Na cama a maior parte do dia; algum uso dos braços", 8.5], ["9", "Acamado; comunica-se e come", 9], ["9.5", "Totalmente incapacitado; não se comunica nem deglute", 9.5],
];
export const escores = [0, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5];

export const documentos = [
  { id: "ident", nome: "Cópia do documento de identidade e CPF do paciente" },
  { id: "resid", nome: "Cópia do comprovante de residência (paciente ou responsável legal)", nota: "Se em nome de terceiros, preencher o formulário específico da SESAB." },
  { id: "exames", nome: "Exames", nota: "Lista conforme o tipo de solicitação e o medicamento." },
  { id: "lme", nome: "LME adequadamente preenchido (renovar semestralmente)" },
  { id: "presc", nome: "Prescrição médica (renovar semestralmente com o LME)" },
  { id: "ter", nome: "Termo de Esclarecimento e Responsabilidade (TER)" },
  { id: "terteri", nome: "Termo de responsabilidade da teriflunomida", nota: "Modelo próprio conforme sexo e idade.", se: "só com teriflunomida" },
  { id: "acessoOuRel", nome: "Formulário de acesso OU relatório do neurologista" },
  { id: "edss", nome: "Escala EDSS preenchida", nota: "Exigida pela SESAB no alentuzumabe. O PCDT pede a EDSS em todos os casos.", se: "exigida pela SESAB no alentuzumabe" },
  { id: "cardio", nome: "Relatório do cardiologista", nota: "Avaliação cardiológica ou autorização de uso, no primeiro atendimento.", se: "só no início do fingolimode" },
];

export const unidades = [
  { regiao: "Capital e Região Metropolitana", nome: "CIMEB — Centro de Infusões e Medicamentos Especializados da Bahia",
    end: "Av. Laurindo Régis, s/nº, Parque Solar Boa Vista, Engenho Velho de Brotas, Salvador - BA, 40250-240",
    tel: "(71) 3116-4935 / 3117-1645", horario: "7h às 18h", email: "cimeb@saude.ba.gov.br" },
  { regiao: "Pacientes cadastrados no HUPES; alentuzumabe em Salvador", nome: "HUPES — Hospital Universitário Professor Edgard Santos",
    end: "R. Dr. Augusto Viana, s/n, Canela, Salvador - BA, 40110-060", tel: "(71) 3646-3400", horario: "7h às 19h" },
  { regiao: "Interior", nome: "Bases Regionais de Saúde e Núcleos Regionais de Saúde (antigas DIRES)" },
];
