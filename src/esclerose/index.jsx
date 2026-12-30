/* Esclerose múltipla — módulo da patologia */
import { ClipboardCheck, User, FlaskConical, Activity, Pill, FileText, FileSignature, ShieldAlert, ListChecks, NotebookPen, Printer } from "lucide-react";
import { novaEM, novoEDSS, derivar } from "./processo.js";
import { Visao, Paciente, Exames, Prescricao } from "./telas.jsx";
import { LME, Termo, TermoTeri, Acesso, EDSS, Relatorio, dadosLME } from "./documentos.jsx";
import { configSolicitacao } from "./textos.js";
import { apresentacoes } from "./dados.js";
import { dadosAPAC } from "../solicitacao.jsx";
import { ImprimirTudo as Base } from "../imprimirTudo.jsx";

const chk = (id) => (der) => der.checklist.find((c) => c.id === id)?.ok;

function ImprimirTudo(props) {
  const { pac, d, der, med } = props;
  const apac = dadosAPAC({ pac, med, solic: d.solic, ...configSolicitacao(pac, d, der) });
  const docs = [
    { id: "termo", nome: "Termo de esclarecimento e responsabilidade", falta: der.faltaTER, vias: true, render: (k) => <Termo key={k} {...props} /> },
    ...(der.tem("teri") ? [{ id: "termoteri", nome: "Termo da teriflunomida", falta: der.faltaTeri, render: (k) => <TermoTeri key={k} {...props} /> }] : []),
    { id: "acesso", nome: "Formulário de acesso", falta: der.faltaAcesso, render: (k) => <Acesso key={k} {...props} /> },
    { id: "edss", nome: "Escala EDSS", falta: der.faltaEDSS, render: (k) => <EDSS key={k} {...props} /> },
  ];
  return <Base key={der.fams.join()} {...props} docs={docs} dadosLME={dadosLME} apac={apac} />;
}

export const esclerose = {
  id: "em",
  nome: "Esclerose múltipla",
  ativo: true,
  rodape: "Critérios conforme o PCDT de Esclerose Múltipla (Portaria Conjunta SAES/SECTICS nº 8/2024, com o rastreio de tuberculose revisto em 2025) e orientações da SESAB/BA.",
  novo: novaEM,
  derivar,
  inteiros: ["exames"],
  secoes: [
    { id: "visao", nome: "O que pedir", icone: ClipboardCheck },
    { id: "paciente", nome: "Paciente e história", icone: User },
    { id: "exames", nome: "Exames", icone: FlaskConical, ok: (der) => chk("exames")(der) ?? null },
    { id: "edss", nome: "Escala EDSS", icone: Activity, ok: (der) => !der.faltaEDSS.length },
    { id: "prescricao", nome: "Prescrição", icone: Pill, ok: chk("presc") },
    { id: "lme", nome: "LME", icone: FileText, ok: chk("lme") },
    { id: "termo", nome: "Termo de esclarecimento", icone: FileSignature, ok: chk("ter") },
    { id: "termoteri", nome: "Termo da teriflunomida", icone: ShieldAlert, ok: (der) => chk("terteri")(der) ?? null },
    { id: "acesso", nome: "Formulário de acesso", icone: ListChecks, ok: (der) => !der.faltaAcesso.length },
    { id: "relatorio", nome: "Relatório médico", icone: NotebookPen, ok: (der) => !der.faltaRel.length },
    { id: "imprimir", nome: "Imprimir tudo", icone: Printer },
  ],
  /* renovação: mantém história, critérios e prescrição; pede nova EDSS, surtos e eventos adversos do período.
     O medicamento em uso passa a constar dos tratamentos prévios. */
  renovar(old) {
    const novo = novaEM();
    const previas = { ...old.form.previas };
    (old.presc.itens || []).forEach((i) => { const f = apresentacoes[i.ap]?.fam; if (f && !previas[f]?.on) previas[f] = { on: true, txt: "em uso" }; });
    return {
      ...old, tipo: "continuidade",
      hist: { ...old.hist, surtos: "", adversos: "" },
      form: { ...old.form, previas, semPrevio: false, mud: {}, linf: "", gestante: null, data: novo.form.data },
      edss: novoEDSS(),
      teri: { ...old.teri, concorda: null, lab: "", data: novo.teri.data },
      presc: { ...old.presc, data: novo.presc.data },
      lme: { ...old.lme, anamneseEditada: false, anamnese: "", geradoEm: null, data: novo.lme.data },
      termo: { ...old.termo, data: novo.termo.data },
      solic: { ...novo.solic }, rel: novo.rel, docs: novo.docs,
    };
  },
  render(sec, props) {
    switch (sec) {
      case "visao": return <Visao {...props} />;
      case "paciente": return <Paciente {...props} />;
      case "exames": return <Exames {...props} />;
      case "edss": return <EDSS {...props} />;
      case "prescricao": return <Prescricao {...props} />;
      case "lme": return <LME {...props} />;
      case "termo": return <Termo {...props} />;
      case "termoteri": return <TermoTeri {...props} />;
      case "acesso": return <Acesso {...props} />;
      case "relatorio": return <Relatorio {...props} />;
      case "imprimir": return <ImprimirTudo {...props} />;
      default: return null;
    }
  },
};
