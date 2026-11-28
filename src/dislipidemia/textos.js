import { cids, apresentacoes, fatoresDM, aterosclerose, exclusao, PORTARIA, pedidos } from "./dados.js";
import {
  fmt, minusc, maiusc, semPonto, lista, fazCidDesc, inicioLivre, aberturaPaciente,
  textoSolicitado, cabecalhoRelatorio, fechoRelatorio,
} from "../textoComum.js";

export const cidDesc = fazCidDesc(cids);

/* tempo de doença: campo livre ("desde 2019", "há 5 anos") */
const tempoDoenca = (h) => inicioLivre(h.inicio, "há");

/* perfil lipídico em uma linha */
const textoLipidios = (d, der) => {
  const l = der.lip;
  const p = [
    l.ct != null && `CT ${l.ct}`,
    l.hdl != null && `HDL ${l.hdl}`,
    l.ldl != null && `LDL ${l.ldl}${l.ldlOrigem === "Friedewald" ? " (Friedewald)" : ""}`,
    l.ldl == null && l.naoHDL != null && `não-HDL ${l.naoHDL}`,
    l.tg != null && `TG ${l.tg}`,
  ].filter(Boolean);
  return p.length ? `${p.join(", ")} mg/dL${d.hist.lab.data ? ` (${fmt(d.hist.lab.data)})` : ""}` : "";
};

/* critérios associados presentes, em frases curtas */
function criterios(d, der) {
  const f = d.form, l = [];
  if (der.critA) {
    const fat = fatoresDM.filter(([id]) => f.fatores?.[id]).map(([id, n]) => (id === "hf" ? "história familiar de DAC precoce" : id === "has" ? "HAS" : minusc(n)));
    l.push(`diabetes melito associado a ${lista(fat)}`);
  }
  if (der.critB) l.push(`escore de risco de Framingham superior a 10% em 10 anos${f.framPct ? ` (${String(f.framPct).replace(".", ",")}%)` : ""}`);
  if (der.critC) l.push(`doença aterosclerótica clínica (${aterosclerose.filter((_, i) => f.ateros[i]).map((t) => minusc(semPonto(t.split(";")[0]))).join("; ")})`);
  if (der.critD) l.push(`diagnóstico definitivo de hipercolesterolemia familiar (${der.hf.total} pontos no Quadro 1)`);
  return l;
}
const tipoDislip = (f) => lista([f.hipercol && "hipercolesterolemia", f.hipertrig && "hipertrigliceridemia"]);

/* campo 11 do LME */
export function anamneseLME(pac, d, der) {
  const f = d.form, h = d.hist, idade = der.idade;
  const t = tempoDoenca(h);
  const p = [];
  p.push(`${aberturaPaciente(pac, idade)}${tipoDislip(f) || "dislipidemia"}${t ? `, ${t}` : ""}.`);
  const lip = textoLipidios(d, der);
  if (lip) p.push(`Perfil lipídico: ${lip}.`);
  const c = criterios(d, der);
  if (c.length) p.push(`Apresenta ${c.join("; ")}.`);
  if (h.historia) p.push(`${maiusc(semPonto(h.historia))}.`);
  if (h.tratTexto && h.tratPrevio) p.push(`Tratamentos prévios: ${minusc(semPonto(h.tratTexto))}.`);
  p.push("Em medidas não farmacológicas. Preenche critérios do PCDT, sem critérios de exclusão.");
  return p.join(" ");
}

/* relatório médico (alternativa ao formulário de acesso) */
export function textoRelatorio(pac, d, der, med) {
  const h = d.hist, f = d.form;
  const t = tempoDoenca(h);
  const L = cabecalhoRelatorio({ titulo: "DISLIPIDEMIA", pac, idade: der.idade, cid: d.cid, cidDesc });
  L.push("", "HISTÓRIA CLÍNICA");
  const tipo = tipoDislip(f);
  L.push(`${maiusc(tipo || "dislipidemia")}${t ? `, ${t}` : ""}.${h.historia ? ` ${maiusc(semPonto(h.historia))}.` : ""}${h.comorbidades ? ` Comorbidades: ${minusc(semPonto(h.comorbidades))}.` : ""}`);
  const lip = textoLipidios(d, der);
  L.push(lip ? `Perfil lipídico: ${lip}.` : "Perfil lipídico: ___");
  L.push("", "CRITÉRIOS DE INCLUSÃO (PCDT)");
  const c = criterios(d, der);
  L.push(c.length ? `${maiusc(tipo || "dislipidemia")} associada a: ${c.join("; ")}.` : "___");
  L.push("", "CRITÉRIOS DE EXCLUSÃO");
  L.push(der.excluido
    ? `ATENÇÃO: ${exclusao.filter((_, i) => f.exclusao[i]).map((x) => minusc(semPonto(x))).join("; ")}.`
    : "Ausência de hipotireoidismo descompensado, de doença hepática aguda ou crônica grave e de hipersensibilidade ao medicamento" +
      (der.fertil ? "; paciente em uso de contracepção segura, orientada quanto aos riscos na gestação." : pac.sexo === "F" ? "; sem potencial gestacional." : "."));
  L.push("", "TRATAMENTO");
  L.push(h.tratPrevio ? `${semPonto(h.tratTexto) || "Em tratamento hipolipemiante prévio"}.` : h.tratPrevio === false ? "Sem tratamento medicamentoso prévio para dislipidemia." : "___");
  L.push("Orientado(a) quanto às medidas não farmacológicas (dieta, atividade física, controle do peso e cessação do tabagismo).");
  if (h.outrosMeds) L.push(`Outros medicamentos: ${minusc(semPonto(h.outrosMeds))}.`);
  L.push("", "CONDUTA");
  L.push(der.itens.length ? `Solicito ${textoSolicitado(der, apresentacoes)}, conforme o Protocolo Clínico e Diretrizes Terapêuticas da Dislipidemia: prevenção de eventos cardiovasculares e pancreatite (${PORTARIA}).` : "___");
  L.push(...fechoRelatorio(d, med));
  return L.join("\n");
}

/* configuração da solicitação de exames (aba Exames) */
export function configSolicitacao(pac, d, der) {
  const ok = (ref) => der.exStatus.find((e) => e.id === ref)?.sit.ok;
  const obrigRefs = der.exStatus.map((e) => e.id);
  const tag = (ref) => (ok(ref) ? { txt: "já tem válido", cls: "bg-teal-100 text-teal-800" } : obrigRefs.includes(ref) ? { txt: "obrigatório", cls: "bg-amber-100 text-amber-800" } : null);
  const ids = pedidos.map((p) => p.id);
  const ref = (id) => pedidos.find((p) => p.id === id).ref;
  const grupos = [{ id: "lab", nome: "Exames de abertura (creatinina: fibratos · Beta-HCG: mulher com potencial gestacional)", ids,
    atalho: { rot: "marcar obrigatórios", ids: ids.filter((id) => obrigRefs.includes(ref(id)) && !ok(ref(id))) },
    tags: Object.fromEntries(ids.map((id) => [id, tag(ref(id))])) }];
  const etapa = d.tipo === "inicio" ? "abertura de processo" : "monitoramento";
  return {
    catalogo: pedidos, grupos,
    motivoPadrao: `Dislipidemia${d.cid ? ` (CID-10 ${d.cid})` : ""}. Exames para ${etapa} de medicamento do Componente Especializado, conforme PCDT.`,
    obsAPAC: anamneseLME(pac, d, der), cid: d.cid, diagnostico: cidDesc(d.cid),
  };
}
