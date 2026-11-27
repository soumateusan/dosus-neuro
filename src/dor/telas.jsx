import { useState } from "react";
import { ExternalLink, CheckCircle2, Circle, MapPin, Undo2 } from "lucide-react";
import { Txt, Escolha, Marca, Cartao, Aviso, Faltando, Imprimir, CabecalhoSESAB, fmt } from "../comum.jsx";
import { CartoesIdentificacao, CartaoSolicitacao } from "../pacienteComum.jsx";
import { SolicitarExames } from "../solicitacao.jsx";
import { Prescricao as PrescricaoBase } from "../prescricao.jsx";
import diagramaImg from "../assets/diagrama-corporal.jpg";
import { cids, apresentacoes, familias, esquemas, tiposDor, degraus, terapiasPrevias, descritores, lanss, dn4, documentos, unidades, LINK_SESAB } from "./dados.js";
import { configSolicitacao } from "./textos.js";

/* ================= VISÃO GERAL ================= */
export function Visao({ pac, der, ir }) {
  return (
    <div className="space-y-4">
      <Cartao titulo="Documentos necessários" sub="Marcados em tempo real conforme você preenche. Toque para ir ao documento.">
        <div className="space-y-1.5">
          {documentos.map((doc) => {
            const c = der.checklist.find((x) => x.id === doc.id);
            return (
              <button key={doc.id} onClick={() => c?.sec && ir(c.sec)} className="w-full flex items-start gap-2 text-left rounded-lg px-2 py-1.5 hover:bg-slate-50">
                {c?.ok ? <CheckCircle2 size={16} className="text-teal-600 shrink-0 mt-0.5" /> : <Circle size={16} className="text-slate-300 shrink-0 mt-0.5" />}
                <span className="text-sm text-slate-700">{doc.nome}{doc.nota && <span className="block text-xs text-slate-400">{doc.nota}</span>}</span>
              </button>
            );
          })}
        </div>
        <p className="text-xs text-slate-500 mt-2 px-2">O relatório deve trazer CID-10, história clínica, tratamento medicamentoso realizado, critérios de inclusão e ausência de exclusão e de contraindicação ao medicamento solicitado.</p>
      </Cartao>

      {der.proibidas.length > 0 && <Aviso tom="rose">Associação não permitida pela SESAB: {der.proibidas.join(", ")}.</Aviso>}
      {der.alertas.length > 0 && <Aviso>{der.alertas.map((a) => <span key={a} className="block">{a}</span>)}</Aviso>}

      <Cartao titulo="Para abrir o processo">
        <div className="text-sm text-slate-700 space-y-2">
          <p><b>Todos os tipos de dor:</b> escala EVA ou de descritores verbais. <b>Dor nociplástica, nociceptiva, neuropática e oncológica:</b> também LANSS ou DN4.</p>
          <button onClick={() => ir("escalas")} className="text-xs font-semibold text-teal-700 hover:underline">Aplicar as escalas →</button>
        </div>
      </Cartao>

      <Cartao titulo="Monitoramento, receituário e observações">
        <div className="text-sm text-slate-700 space-y-2">
          <p><b>Escalas</b> (EVA/descritores, LANSS, diagrama corporal ou DN4): uma semana após o início e antes de trocar o medicamento. <b>Exames anuais:</b> hemograma, ureia, creatinina, TGO, TGP, sódio, potássio, colesterol total e frações e triglicerídeos.</p>
          <p><b>Não permitido associar:</b> morfina + metadona, codeína + morfina, codeína + metadona.</p>
          <p><b>Receituário:</b> codeína, morfina e metadona em <b>Notificação de Receita A</b> (amarela, 1 medicamento por notificação, até 30 dias) com a receita de controle especial; gabapentina em <b>Receita de Controle Especial</b> em 2 vias. Quantidade em algarismos e por extenso. A dispensação de opioide cobre no máximo 30 dias.</p>
          <p>Ausência de efeito nas doses máximas toleradas ou efeitos colaterais incontroláveis indicam ajuste ou troca. Sem benefício após 2 a 4 semanas em dose adequada, é pouco provável que responda depois.</p>
          <p><b>LME:</b> renovar semestralmente.</p>
        </div>
      </Cartao>

      <Cartao titulo="Unidades de referência (Bahia)">
        <div className="space-y-3">
          {unidades.map((u) => (
            <div key={u.nome} className="text-sm text-slate-700 flex gap-2">
              <MapPin size={15} className="text-slate-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-[11px] uppercase tracking-wide text-slate-400 font-semibold">{u.regiao}</div>
                <div className="font-semibold">{u.nome}</div>
                {u.nota && <div className="text-xs text-amber-700">{u.nota}</div>}
                {u.end && <div className="text-xs text-slate-500">{u.end}</div>}
                {u.tel && <div className="text-xs text-slate-500">Tel.: {u.tel} · {u.horario}</div>}
                {u.email && <div className="text-xs text-slate-500">{u.email}</div>}
              </div>
            </div>
          ))}
        </div>
      </Cartao>

      <a href={LINK_SESAB} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 text-xs text-slate-500 hover:text-teal-700">
        <ExternalLink size={13} /> Página da SESAB — Dor crônica (PCDT, fluxo de acesso, formulário do CEDEBA)
      </a>
      {pac.nome === "" && <p className="text-center text-xs text-slate-400">Comece pela aba <button className="font-semibold text-teal-700" onClick={() => ir("paciente")}>Paciente e história</button>.</p>}
    </div>
  );
}

/* ================= CLASSIFICAÇÃO (formulário 1.1 a 1.5) ================= */
export function CartaoClassificacao({ d, up, der }) {
  const f = d.form;
  return (
    <Cartao titulo="Critérios gerais (formulário 1.1 a 1.5)">
      <div className="space-y-3">
        <div>
          <span className="block text-xs text-slate-600 mb-1">1.1 Duração da dor <span className="text-rose-500">*</span></span>
          <Escolha valor={f.duracao} onChange={(x) => up("form.duracao", x)} opcoes={[["menos", "Menos de 3 meses"], ["mais", "Mais de 3 meses"]]} />
        </div>
        <div>
          <span className="block text-xs text-slate-600 mb-1">1.2 Tipo de dor <span className="text-rose-500">*</span></span>
          <Escolha valor={f.tipoDor} onChange={(x) => up("form.tipoDor", x)} opcoes={tiposDor} />
          {f.tipoDor === "oa" && (
            <div className="grid grid-cols-2 gap-1.5 mt-2 max-w-xs">
              {["joelho", "quadril"].map((x) => <Marca key={x} checked={!!f.oaLocal?.[x]} onToggle={() => up(`form.oaLocal.${x}`, !f.oaLocal?.[x])}>{x === "joelho" ? "Joelho" : "Quadril"}</Marca>)}
            </div>
          )}
          {f.tipoDor && <p className="text-xs text-slate-500 mt-1">{der.exigeEscala2 ? "Exige EVA/descritores e LANSS ou DN4." : "Exige EVA ou descritores verbais."}</p>}
        </div>
        <div>
          <span className="block text-xs text-slate-600 mb-1">1.3 Escalas utilizadas — marcadas automaticamente pela aba Escalas</span>
          <p className="text-sm text-slate-700">{[der.sc.lanssOk && `LANSS ${der.sc.lanssTotal}/24`, der.sc.dn4Ok && `DN4 ${der.sc.dn4Total}/10`].filter(Boolean).join(" · ") || <span className="text-slate-400">nenhuma completa ainda</span>}</p>
        </div>
        <div>
          <span className="block text-xs text-slate-600 mb-1">1.4 Intolerância ou contraindicação ao medicamento solicitado? <span className="text-rose-500">*</span></span>
          <Escolha valor={f.intolerancia} onChange={(x) => up("form.intolerancia", x)} opcoes={[[true, "Sim"], [false, "Não"]]} />
          {f.intolerancia && <p className="text-xs text-rose-700 mt-1">O PCDT exclui do uso do respectivo medicamento.</p>}
        </div>
        {f.tipoDor === "oncologica" && (
          <div>
            <span className="block text-xs text-slate-600 mb-1">1.5 Degrau da escada analgésica <span className="text-rose-500">*</span></span>
            <Escolha valor={f.degrau} onChange={(x) => up("form.degrau", x)} opcoes={degraus} />
          </div>
        )}
      </div>
    </Cartao>
  );
}

/* ================= TERAPIA PRÉVIA (formulário 2.0) ================= */
export function CartaoPrevias({ d, up, der }) {
  const f = d.form, p = f.previas || {};
  const [todos, setTodos] = useState(false);
  const tipos = Object.keys(terapiasPrevias).filter((t) => todos || t === f.tipoDor || Object.keys(p).some((k) => k.startsWith(t + ":") && p[k]?.on));
  const set = (k, campo, v) => up(`form.previas.${k}`, { ...(p[k] || {}), [campo]: v });
  return (
    <Cartao titulo="2.0 Terapia medicamentosa prévia" sub="Obrigatório no formulário. Vira o tratamento prévio do LME e do relatório.">
      {!f.tipoDor && !todos && <p className="text-sm text-slate-400 mb-2">Escolha o tipo de dor (1.2) para ver a lista correspondente.</p>}
      <div className="space-y-4">
        {tipos.map((t) => {
          const sec = terapiasPrevias[t];
          return (
            <div key={t}>
              <span className="block text-xs font-semibold text-slate-600 mb-1.5">{sec.titulo}</span>
              <div className="space-y-1.5">
                {sec.itens.map((nome, i) => {
                  const k = `${t}:${i}`, r = p[k] || {};
                  return (
                    <div key={k} className="grid sm:grid-cols-[16rem_1fr] gap-1.5 items-start">
                      <Marca checked={!!r.on} onToggle={() => set(k, "on", !r.on)}>{nome}</Marca>
                      {r.on && <input value={r.txt || ""} onChange={(e) => set(k, "txt", e.target.value)} placeholder="dose e tempo de uso"
                        className="rounded-lg border border-slate-200 px-2.5 py-2 text-sm" />}
                    </div>
                  );
                })}
                <div className="grid sm:grid-cols-[16rem_1fr] gap-1.5 items-start">
                  <Marca checked={!!p[`${t}:outros`]?.on} onToggle={() => set(`${t}:outros`, "on", !p[`${t}:outros`]?.on)}>{t === "mista" ? "Medicamentos usados" : "Outros"}</Marca>
                  {p[`${t}:outros`]?.on && <input value={p[`${t}:outros`]?.txt || ""} onChange={(e) => set(`${t}:outros`, "txt", e.target.value)} placeholder="nome, dose e tempo de uso"
                    className="rounded-lg border border-slate-200 px-2.5 py-2 text-sm" />}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-3 mt-3">
        <button onClick={() => setTodos(!todos)} className="text-xs font-semibold text-teal-700 hover:underline">{todos ? "Mostrar só o tipo de dor escolhido" : "Mostrar todos os tipos de dor"}</button>
        {!der.previas.length && <label className="flex items-center gap-1.5 text-xs text-slate-600"><input type="checkbox" checked={!!f.semPrevio} onChange={(e) => up("form.semPrevio", e.target.checked)} className="accent-teal-600" /> Sem tratamento medicamentoso prévio</label>}
      </div>
    </Cartao>
  );
}

/* ================= PACIENTE E HISTÓRIA ================= */
export function Paciente(props) {
  const { pac, upP, d, up } = props;
  const h = d.hist;
  return (
    <div className="space-y-4">
      <CartaoSolicitacao d={d} up={up} cids={cids} />
      <CartoesIdentificacao pac={pac} upP={upP} />
      <Cartao titulo="História clínica" sub="Alimenta a anamnese do LME, o formulário de acesso e o relatório.">
        <div className="grid gap-3 sm:grid-cols-6">
          <Txt className="sm:col-span-2" rot="Início da dor" tipo="date" valor={h.inicio} onChange={(x) => up("hist.inicio", x)} />
          <div className="sm:col-span-4 flex items-end">
            <Marca checked={h.neuropatiaDiabetica} onToggle={() => up("hist.neuropatiaDiabetica", !h.neuropatiaDiabetica)}>Neuropatia diabética (dispensação no CEDEBA, com formulário próprio)</Marca>
          </div>
          <Txt className="sm:col-span-6" area linhas={3} rot="Localização, características, causa e evolução"
            ph="ex.: dor em queimação e choque nos pés há 2 anos, por polineuropatia diabética confirmada por ENMG, piora noturna, prejuízo do sono"
            valor={h.historia} onChange={(x) => up("hist.historia", x)} />
          <Txt className="sm:col-span-6" area linhas={2} rot="Comorbidades" valor={h.comorbidades} onChange={(x) => up("hist.comorbidades", x)} />
          <Txt className="sm:col-span-6" area linhas={2} rot="Medicamentos em uso" valor={h.outrosMeds} onChange={(x) => up("hist.outrosMeds", x)} />
        </div>
      </Cartao>
      <CartaoClassificacao {...props} />
      <CartaoPrevias {...props} />
    </div>
  );
}

/* ================= ESCALAS (formulário, páginas 3 a 6) ================= */
function Diagrama({ marcas = [], onChange, impresso }) {
  const [forte, setForte] = useState(false);
  const clicar = (e) => {
    if (!onChange) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100, y = ((e.clientY - r.top) / r.height) * 100;
    const perto = marcas.findIndex((m) => Math.abs(m.x - x) < 2.5 && Math.abs(m.y - y) < 4);
    onChange(perto >= 0 ? marcas.filter((_, i) => i !== perto) : [...marcas, { x: +x.toFixed(1), y: +y.toFixed(1), forte }]);
  };
  return (
    <div>
      {!impresso && (
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Escolha valor={forte} onChange={(x) => setForte(!!x)} opcoes={[[false, "Marcar local da dor (X)"], [true, "Onde a dor é mais intensa"]]} />
          {marcas.length > 0 && <button onClick={() => onChange(marcas.slice(0, -1))} className="text-xs text-slate-500 hover:text-teal-700 flex items-center gap-1"><Undo2 size={13} /> desfazer</button>}
        </div>
      )}
      <div className={"relative select-none " + (impresso ? "w-[560px] mx-auto" : "max-w-xl cursor-crosshair")} onClick={clicar}>
        <img src={diagramaImg} alt="Diagrama corporal" className="w-full" draggable={false} />
        {marcas.map((m, i) => (
          <span key={i} className={"absolute -translate-x-1/2 -translate-y-1/2 font-black leading-none pointer-events-none " + (m.forte ? "text-rose-600 text-[22px]" : "text-teal-700 text-[16px]") + (impresso ? " !text-black" : "")}
            style={{ left: `${m.x}%`, top: `${m.y}%` }}>{m.forte ? "✖" : "X"}</span>
        ))}
      </div>
      {!impresso && <p className="text-xs text-slate-400 mt-1">Clique no corpo para marcar; clique de novo sobre a marca para apagar. Mais intensa = X maior.</p>}
    </div>
  );
}

function SimNao({ valor, onChange, sim = "Sim", nao = "Não" }) {
  return <Escolha valor={valor} onChange={onChange} opcoes={[[true, sim], [false, nao]]} />;
}

const P = ({ on }) => <span className="font-mono">({on ? "X" : " "})</span>;
const Linha = ({ nome, data }) => (
  <div className="flex justify-between gap-4 my-2"><span>Nome do paciente: <b>{nome}</b></span><span>Data: <b>{data ? fmt(data) : "____/____/______"}</b></span></div>
);

export function Escalas({ pac, d, up, der }) {
  const e = d.esc, sc = der.sc;
  return (
    <>
    <div className="space-y-4 print:hidden">
      <Faltando itens={der.faltaEscalas} ok="Escalas exigidas aplicadas — imprima e anexe ao processo." />
      <Txt className="max-w-[12rem]" rot="Data de aplicação" tipo="date" valor={e.data} onChange={(x) => up("esc.data", x)} />
      <Cartao titulo="A. Localização da dor — diagrama corporal">
        <Diagrama marcas={e.diagrama} onChange={(v) => up("esc.diagrama", v)} />
      </Cartao>
      <Cartao titulo="B. Intensidade da dor" sub="Escala de descritores verbais (formulário) e/ou EVA.">
        <div className="flex flex-wrap gap-1.5">
          {descritores.map((t, i) => (
            <button key={t} onClick={() => up("esc.descritor", e.descritor === i ? null : i)}
              className={"px-3 py-2 rounded-lg text-sm border " + (e.descritor === i ? "bg-teal-600 border-teal-600 text-white font-semibold" : "bg-white border-slate-200 text-slate-600 hover:border-teal-400")}>{t}</button>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-3">
          <span className="text-xs text-slate-600 w-16">EVA (0–10)</span>
          <input type="range" min={0} max={10} value={e.eva === "" ? 0 : e.eva} onChange={(ev) => up("esc.eva", ev.target.value)} className="flex-1 max-w-sm accent-teal-600" />
          <span className="text-sm font-bold w-10">{e.eva === "" ? "—" : `${e.eva}/10`}</span>
          {e.eva !== "" && <button onClick={() => up("esc.eva", "")} className="text-xs text-slate-400 hover:text-rose-600">limpar</button>}
        </div>
      </Cartao>
      <Cartao titulo="LANSS" sub={`Leeds Assessment of Neuropathic Symptoms and Signs — ${sc.lanssResp}/7 respondidas · escore ${sc.lanssTotal}/24${sc.lanssOk ? ` · mecanismos neuropáticos ${sc.lanssNeuro ? "prováveis (≥ 12)" : "improváveis (< 12)"}` : ""}`}>
        <div className="space-y-3">
          {lanss.map((q) => (
            <div key={q.id}>
              {q.id === 1 && <span className="block text-[11px] uppercase tracking-wide text-slate-400 font-semibold mb-1">A. Questionário de dor (última semana)</span>}
              {q.id === 6 && <span className="block text-[11px] uppercase tracking-wide text-slate-400 font-semibold mb-1">B. Exame da sensibilidade (médico)</span>}
              <p className="text-sm text-slate-700 mb-1">{q.id}) {q.txt}</p>
              <SimNao valor={e.lanss?.[q.id] ?? null} onChange={(v) => up(`esc.lanss.${q.id}`, v)} sim={`Sim [${q.pts}]`} nao="Não [0]" />
            </div>
          ))}
        </div>
      </Cartao>
      <Cartao titulo="DN4" sub={`Douleur Neuropathique 4 — ${sc.dn4Resp}/10 respondidas · escore ${sc.dn4Total}/10${sc.dn4Ok ? ` · ${sc.dn4Neuro ? "dor neuropática (≥ 4)" : "dor nociceptiva (< 4)"}` : ""}`}>
        <div className="space-y-3">
          {dn4.map((g) => (
            <div key={g.q}>
              {g.grupo && <span className="block text-[11px] uppercase tracking-wide text-slate-400 font-semibold mb-1">{g.grupo}</span>}
              <p className="text-sm text-slate-700 mb-1">{g.q}</p>
              <div className="space-y-1">
                {g.itens.map((t) => (
                  <div key={t} className="flex items-center justify-between gap-2 max-w-md">
                    <span className="text-sm text-slate-600">• {t}</span>
                    <SimNao valor={e.dn4?.[t] ?? null} onChange={(v) => up(`esc.dn4.${t}`, v)} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Cartao>
      <Imprimir label="Gerar PDF / imprimir escalas" />
    </div>
    <EscalasImpressas pac={pac} d={d} der={der} />
    </>
  );
}

/* páginas 3 a 6 do formulário da SESAB, preenchidas */
export function EscalasImpressas({ pac, d, der }) {
  const e = d.esc, sc = der.sc;
  const r = (q) => e.lanss?.[q.id];
  return (
    <div className="hidden print:block text-black text-[10.5px] leading-[1.3]">
      <CabecalhoSESAB variante="atual" />
      <div className="text-center font-bold">ESCALA Nº 01<br />ESCALAS PARA CLASSIFICAÇÃO DA DOR<br />(PREENCHIMENTO OBRIGATÓRIO PARA TODOS OS TIPOS DE DORES)</div>
      <p className="mt-2">1. ESCALAS DE AVALIAÇÃO DA DOR</p>
      <p className="mt-1">A. LOCALIZAÇÃO DA DOR</p>
      <p className="text-justify">Diagrama corporal: O diagrama corporal permite a avaliação da localização da dor e, por vezes, de sua intensidade. Sendo assim, o profissional de saúde
        deverá apresentar o diagrama corporal abaixo ao paciente solicitando que ele marque com um X o(s) local(is) em que sente dor e onde a dor é mais intensa.</p>
      <Linha nome={pac.nome} data={e.data} />
      <Diagrama marcas={e.diagrama} impresso />
      {e.diagrama.some((m) => m.forte) && <p className="text-center text-[9px]">✖ maior = onde a dor é mais intensa</p>}
      <p className="mt-2">B. INTENSIDADE DA DOR</p>
      <p className="text-justify">Escala de descritores verbais da dor: A escala de descritores verbais permite a avaliação da intensidade da dor. O profissional de saúde deve
        solicitar ao paciente que ele indique, na figura, qual das cinco categorias, melhor representa a intensidade da dor que ele sente.</p>
      <div className="flex justify-between gap-3 mt-4 px-4">
        {descritores.map((t, i) => (
          <div key={t} className={"flex-1 border border-black text-center py-2 font-serif text-[12px] " + (e.descritor === i ? "bg-neutral-300 font-bold outline outline-2 outline-black" : "bg-neutral-100")}>{t}</div>
        ))}
      </div>
      {sc.eva != null && <p className="text-center mt-2">EVA: <b>{sc.eva}/10</b></p>}

      <div style={{ breakBefore: "page" }} />
      <CabecalhoSESAB variante="atual" />
      <div className="text-center font-bold">ESCALA Nº 2<br />(Preenchimento Obrigatório para Dor Nociplástica, Nociceptiva, Neuropática e Oncológica)<br />Escala de dor LANSS (Leeds Assessment of Neuropathic Symptoms and Signs)</div>
      <Linha nome={pac.nome} data={e.data} />
      <div className="border border-black px-3 py-2 text-[10px] font-serif leading-snug">
        <p>Esta escala de dor ajuda a determinar como os nervos que carregam a informação de dor estão funcionando. É importante obter este tipo de informação, pois ela pode ajudá-lo na escolha de um tratamento específico para o seu tipo de dor.</p>
        <p className="font-bold mt-1">A. QUESTIONÁRIO DE DOR</p>
        <p>- Pense na dor que você vem sentindo na última semana. - Por favor, diga se qualquer uma das características abaixo se aplica à sua dor. Responda apenas SIM ou NÃO.</p>
        {lanss.map((q) => (
          <div key={q.id} className="mt-1">
            {q.id === 6 && <p className="font-bold mt-1.5">B. EXAME DA SENSIBILIDADE (preenchido pelo médico)</p>}
            <p>{q.id}) {q.txt}</p>
            <p className="pl-3"><P on={r(q) === false} /> a) {q.nao} [0] <span className="ml-3" /><P on={r(q) === true} /> b) {q.sim} [{q.pts}]</p>
          </div>
        ))}
      </div>
      <div className="flex justify-between items-center border border-black mt-2 px-3 py-1.5">
        <span>Escore: <b>{sc.lanssOk ? sc.lanssTotal : "____"}</b>/24</span>
        <span><P on={sc.lanssOk && !sc.lanssNeuro} /> Mecanismos neuropáticos improváveis (&lt; 12)</span>
        <span><P on={sc.lanssNeuro} /> Mecanismos neuropáticos prováveis (≥ 12)</span>
      </div>

      <div style={{ breakBefore: "page" }} />
      <CabecalhoSESAB variante="atual" />
      <div className="text-center">
        <b>ESCALA Nº 3</b><br />QUESTIONÁRIOS PARA DIAGNÓSTICO DE DOR NEUROPÁTICA<br />Questionário para diagnóstico de dor neuropática – DN4 (Douleur Neuropathique 4)
      </div>
      <Linha nome={pac.nome} data={e.data} />
      <p>Por favor, nas quatro perguntas abaixo, complete o questionário marcando uma resposta para cada número:</p>
      <table className="w-full border-collapse border border-black mt-2 font-serif text-[10.5px]">
        <tbody>
          {dn4.map((g) => [
            g.grupo && <tr key={g.grupo}><td colSpan={3} className="border border-black text-center font-bold py-0.5">{g.grupo}</td></tr>,
            <tr key={g.q}><td colSpan={3} className="border border-black px-2 py-0.5">{g.q}</td></tr>,
            ...g.itens.map((t) => (
              <tr key={t}><td className="border border-black px-2 py-0.5">• {t}</td>
                <td className="border border-black px-2 w-28"><P on={e.dn4?.[t] === true} /> Sim</td>
                <td className="border border-black px-2 w-28"><P on={e.dn4?.[t] === false} /> Não</td></tr>
            )),
          ])}
        </tbody>
      </table>
      <div className="flex justify-between gap-6 mt-4">
        <table className="border-collapse border border-black font-serif w-1/2"><tbody>
          <tr><td className="border border-black text-center font-bold">Pontuação</td></tr>
          <tr><td className="border border-black px-2">0 para cada item negativo</td></tr>
          <tr><td className="border border-black px-2">1 para cada item positivo</td></tr>
          <tr><td className="border border-black px-2">Dor neuropática: escore total a partir de 4/10</td></tr>
        </tbody></table>
        <div className="border border-black px-3 py-2 w-2/5 space-y-1.5">
          <div>Escore: <b>{sc.dn4Ok ? sc.dn4Total : "____"}</b>/10</div>
          <div><P on={sc.dn4Ok && !sc.dn4Neuro} /> Dor nociceptiva (&lt; 4)</div>
          <div><P on={sc.dn4Neuro} /> Dor neuropática (≥ 4)</div>
        </div>
      </div>
      <div className="mt-16 w-80 mx-auto border-t border-black text-center pt-0.5">Assinatura e carimbo do médico</div>
    </div>
  );
}

/* ================= EXAMES (monitoramento anual) ================= */
export function Exames({ pac, d, up, der, med }) {
  const cfg = configSolicitacao(pac, d, der);
  return (
    <div className="space-y-4">
      <Aviso tom="slate">Não há exame laboratorial obrigatório para abrir o processo — só as escalas. Os exames abaixo são do monitoramento anual (e quando necessário).</Aviso>
      <SolicitarExames pac={pac} med={med} solic={d.solic} setSolic={(v) => up("solic", v)} {...cfg} />
    </div>
  );
}

/* ================= PRESCRIÇÃO ================= */
const catDor = {
  apresentacoes, familias, esquemas,
  sub: "Clique na droga e no esquema. Doses do PCDT — use a menor dose eficaz e ajuste conforme a resposta.",
  avisos: (fam, der) => {
    const l = [];
    if (der.proibidas.length) l.push({ t: `Associação não permitida: ${der.proibidas.join(", ")}.`, rosa: true });
    const fs = [...new Set([fam, ...der.fams].filter(Boolean))];
    fs.forEach((f) => l.push({ t: `${familias[f].nome}: ${familias[f].receita}.` }));
    if (der.temOpioide) l.push({ t: "Opioide: horário fixo, com dose de resgate se necessário; atenção a constipação, sedação e depressão respiratória. Dispensação de no máximo 30 dias." });
    return l.length ? <div className="mt-2 space-y-1">{l.map((x) => <p key={x.t} className={"text-xs " + (x.rosa ? "text-rose-700 font-semibold" : "text-amber-700")}>{x.t}</p>)}</div> : null;
  },
};
export const Prescricao = (props) => <PrescricaoBase {...props} cat={catDor} />;
