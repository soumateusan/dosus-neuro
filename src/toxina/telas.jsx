import { ExternalLink, CheckCircle2, Circle, MapPin, Trash2, Plus, ArrowRight } from "lucide-react";
import { Txt, Escolha, Marca, Cartao, Aviso, Faltando } from "../comum.jsx";
import { CartoesIdentificacao, CartaoSolicitacao } from "../pacienteComum.jsx";
import { SolicitarExames } from "../solicitacao.jsx";
import { LinhaExame } from "../exames.jsx";
import { Prescricao as PrescricaoBase } from "../prescricao.jsx";
import { quadros, apresentacoes, familias, regioes, musculos, formas, tiposCervicais, lados, ashworth, comprometimentos, tratamentos, exames, documentos, unidades } from "./dados.js";
import { nBR, faixaDe } from "./processo.js";
import { configSolicitacao } from "./textos.js";

const Rot = ({ children, obrig }) => <span className="block text-xs font-semibold text-slate-600 mb-1.5">{children}{obrig && <span className="text-rose-500"> *</span>}</span>;

export const Alertas = ({ der }) => (
  <>
    {der.contraind && <Aviso tom="rose">Há critério de exclusão marcado: o PCDT não permite a inclusão.</Aviso>}
    {der.alertas.length > 0 && <Aviso>{der.alertas.map((a) => <span key={a} className="block">{a}</span>)}</Aviso>}
  </>
);

/* troca de quadro: o CID-10 e o plano são de outra lista */
export function CartaoQuadro({ d, up }) {
  const trocar = (x) => {
    if (!x || x === d.quadro) return;
    if ((d.plano.musculos.length || d.presc.itens.length) && !window.confirm("Trocar o quadro clínico apaga o CID-10, o plano de aplicação e a prescrição deste processo. Continuar?")) return;
    up("quadro", x); up("cid", ""); up("plano.musculos", []); up("presc.itens", []);
  };
  return (
    <Cartao titulo="Quadro clínico" sub="Cada um tem PCDT, formulário e termo próprios. A escolha muda os documentos e os músculos.">
      <Escolha valor={d.quadro} onChange={trocar} opcoes={Object.entries(quadros).map(([id, q]) => [id, q.nome])} />
    </Cartao>
  );
}

/* ================= VISÃO GERAL ================= */
export function Visao({ pac, d, up, der, ir }) {
  return (
    <div className="space-y-4">
      <CartaoQuadro d={d} up={up} />
      <Cartao titulo="Documentos necessários" sub="Marcados em tempo real conforme você preenche. Toque para ir ao documento.">
        <div className="space-y-1.5">
          {documentos[d.quadro].map((doc) => {
            const c = der.checklist.find((x) => x.id === doc.id);
            return (
              <button key={doc.id} onClick={() => c?.sec && ir(c.sec)} className={"w-full flex items-start gap-2 text-left rounded-lg px-2 py-1.5 hover:bg-slate-50 " + (c ? "" : "opacity-50")}>
                {c?.ok ? <CheckCircle2 size={16} className="text-teal-600 shrink-0 mt-0.5" /> : <Circle size={16} className="text-slate-300 shrink-0 mt-0.5" />}
                <span className="text-sm text-slate-700">{doc.nome}
                  {!c ? <span className="block text-xs text-slate-400">Nenhum exame obrigatório neste caso.</span>
                    : doc.nota && <span className="block text-xs text-slate-400">{doc.nota}</span>}</span>
              </button>
            );
          })}
        </div>
      </Cartao>

      <Alertas der={der} />

      <Cartao titulo="Exames e critérios">
        <div className="text-sm text-slate-700 space-y-2">
          {der.dis ? <>
            <p><b>Abertura:</b> Beta-HCG se houver potencial gestacional (validade de 1 mês); videolaringoscopia na distonia laríngea; eletromiografia ou tomografia na distonia cervical, a critério médico.</p>
            <p><b>Renovação:</b> Beta-HCG a critério médico.</p>
          </> : <>
            <p><b>Inclusão:</b> espasticidade focal ou segmentar, Ashworth modificada 1, 1+, 2 ou 3, comprometimento funcional, dor ou risco de deformidade, e reabilitação em curso (no mínimo fisioterapia ou terapia ocupacional).</p>
            <p><b>Abertura:</b> avaliação clínica com esses dados e Beta-HCG para mulher em idade fértil.</p>
            <p><b>Renovação:</b> registrar músculos tratados, doses, tônus e efeitos adversos.</p>
          </>}
          <button onClick={() => ir("exames")} className="text-xs font-semibold text-teal-700 hover:underline">Pedir exames / registrar resultados →</button>
        </div>
      </Cartao>

      <Cartao titulo="Toxina botulínica: segurança (PCDT)">
        <div className="text-sm text-slate-700 space-y-2">
          <p><b>As unidades não são intercambiáveis</b> entre o frasco de 100 U e o de 500 U. Ao trocar de apresentação, refaça a dose de cada músculo.</p>
          <p><b>Intervalo mínimo de 3 meses</b> entre as aplicações, mesmo em músculos diferentes, para reduzir a formação de anticorpos. Use a menor dose eficaz.</p>
          <p><b>Cuidado</b> com anticoagulante ou coagulopatia (compressão maior do local) e com disfagia nas aplicações cervicais.</p>
        </div>
      </Cartao>

      <Cartao titulo="Cadastro e aplicação (Bahia)" sub="As aplicações são feitas em Salvador, depois do deferimento da COAFE.">
        <div className="space-y-3">
          {unidades.map((u) => (
            <div key={u.nome} className="text-sm text-slate-700 flex gap-2">
              <MapPin size={15} className="text-slate-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-[11px] uppercase tracking-wide text-slate-400 font-semibold">{u.papel}</div>
                <div className="font-semibold">{u.nome}</div>
                {u.end && <div className="text-xs text-slate-500">{u.end}</div>}
                {u.tel && <div className="text-xs text-slate-500">Tel.: {u.tel} · {u.horario}</div>}
                {u.email && <div className="text-xs text-slate-500">{u.email}</div>}
              </div>
            </div>
          ))}
        </div>
      </Cartao>

      <a href={der.q.link} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 text-xs text-slate-500 hover:text-teal-700">
        <ExternalLink size={13} /> Página da SESAB — {der.q.pcdt} (PCDT, fluxo de acesso, SIGTAP)
      </a>
      {pac.nome === "" && <p className="text-center text-xs text-slate-400">Comece pela aba <button className="font-semibold text-teal-700" onClick={() => ir("paciente")}>Paciente e história</button>.</p>}
    </div>
  );
}

/* ================= CRITÉRIOS (formulário e relatório) ================= */
export function CartaoAshworth({ d, up, der }) {
  const f = d.form;
  return (
    <Cartao titulo="Escala de Ashworth modificada (EAM)" sub={der.dis ? "O formulário de distonias também pergunta. Marque o grau do segmento tratado." : "O PCDT inclui os graus 1, 1+, 2 e 3."}>
      <div className="space-y-1.5">
        {ashworth.map(([g, t]) => <Marca key={g} checked={f.ashworth === g} onToggle={() => up("form.ashworth", f.ashworth === g ? null : g)}><b>{g}</b> — {t}</Marca>)}
      </div>
    </Cartao>
  );
}

export function CartaoCriterios({ d, up, der }) {
  const f = d.form;
  if (der.dis) return (
    <Cartao titulo="Forma clínica (critério de inclusão)" sub="Pode marcar mais de uma. Define os músculos do plano e os exames.">
      <div className="grid sm:grid-cols-2 gap-1.5">
        {formas.map((x) => <Marca key={x.id} checked={!!f.formas?.[x.id]} onToggle={() => up(`form.formas.${x.id}`, !f.formas?.[x.id])}>{x.nome}</Marca>)}
      </div>
      {f.formas?.cerv && (
        <div className="mt-4">
          <Rot>Tipo de distonia cervical (ajusta a faixa de dose do PCDT)</Rot>
          <div className="space-y-1.5">{tiposCervicais.map(([id, n]) => <Marca key={id} checked={f.cervical === id} onToggle={() => up("form.cervical", f.cervical === id ? null : id)}>{n}</Marca>)}</div>
        </div>
      )}
    </Cartao>
  );
  return (
    <Cartao titulo="Critérios de inclusão (PCDT)">
      <Rot obrig>Extensão</Rot>
      <Escolha pequeno valor={f.extensao} onChange={(x) => up("form.extensao", x)} opcoes={[["focal", "Focal"], ["segm", "Segmentar"], ["gener", "Generalizada"]]} />
      <div className="mt-4"><Rot obrig>Repercussão</Rot></div>
      <div className="grid sm:grid-cols-3 gap-1.5">
        {comprometimentos.map(([id, n]) => <Marca key={id} checked={!!f.compr?.[id]} onToggle={() => up(`form.compr.${id}`, !f.compr?.[id])}>{n}</Marca>)}
      </div>
      <Txt className="mt-2" area linhas={2} rot="Descreva" ph="ex.: mão em garra à direita, com dificuldade para higiene e vestuário" valor={f.comprTxt} onChange={(x) => up("form.comprTxt", x)} />
      <div className="mt-4"><Rot obrig>Está em reabilitação (no mínimo fisioterapia ou terapia ocupacional)?</Rot></div>
      <Escolha pequeno valor={f.reab} onChange={(x) => up("form.reab", x)} opcoes={[[true, "Sim"], [false, "Não"]]} />
      {f.reab && <Txt className="mt-2" ph="ex.: fisioterapia motora 2 vezes por semana, no CEPRED" valor={f.reabTxt} onChange={(x) => up("form.reabTxt", x)} />}
    </Cartao>
  );
}

export function CartaoExclusao({ d, up, der }) {
  return (
    <Cartao titulo="Critérios de exclusão (PCDT)" sub="Deixe em branco se o paciente não tem nenhum. Ao assinar, o médico declara isso.">
      <div className="space-y-1.5">
        {der.exclLista.map((e) => <Marca key={e.id} tom="rose" checked={!!d.form.excl?.[e.id]} onToggle={() => up(`form.excl.${e.id}`, !d.form.excl?.[e.id])}>{e.t}</Marca>)}
      </div>
    </Cartao>
  );
}

function CartaoTratamentos({ d, up }) {
  const p = d.form.previas || {}, l = tratamentos[d.quadro];
  return (
    <Cartao titulo="Tratamentos prévios (LME e relatório)" sub="Detalhe dose, tempo de uso e resposta.">
      <div className="space-y-1.5">
        {l.map(([id, n]) => {
          const r = p[id] || {};
          return (
            <div key={id}>
              <Marca checked={!!r.on} onToggle={() => up(`form.previas.${id}`, { ...r, on: !r.on })}>{n}</Marca>
              {r.on && <Txt className="pl-5 mt-1" ph="ex.: 30 mg/dia por 6 meses, suspenso por sonolência" valor={r.txt} onChange={(x) => up(`form.previas.${id}`, { ...r, txt: x })} />}
            </div>
          );
        })}
        {!l.some(([id]) => p[id]?.on) && <Marca checked={d.form.semPrevio} onToggle={() => up("form.semPrevio", !d.form.semPrevio)}>Sem tratamento prévio</Marca>}
      </div>
    </Cartao>
  );
}

function CartaoUltima({ d, up, der }) {
  const h = d.hist;
  if (!der.renovacao && !d.form.previas?.tba?.on) return null;
  return (
    <Cartao titulo="Última aplicação de toxina botulínica" sub={der.reaplicar ? `Intervalo mínimo de 3 meses: pode reaplicar a partir de ${der.reaplicar.split("-").reverse().join("/")}.` : "A renovação precisa da data e da resposta."}>
      <div className="grid gap-3 sm:grid-cols-[12rem_1fr]">
        <Txt rot="Data" tipo="date" valor={h.ultima} onChange={(x) => up("hist.ultima", x)} />
        <Txt rot="Resposta" ph="ex.: redução da dor e melhora da rotação por 10 semanas" valor={h.resposta} onChange={(x) => up("hist.resposta", x)} />
        <Txt className="sm:col-span-2" rot="Efeitos adversos" ph="ex.: nenhum / disfagia leve por 1 semana" valor={h.adversos} onChange={(x) => up("hist.adversos", x)} />
      </div>
    </Cartao>
  );
}

/* ================= PACIENTE E HISTÓRIA ================= */
export function Paciente(props) {
  const { pac, upP, d, up, der } = props;
  const h = d.hist;
  return (
    <div className="space-y-4">
      <CartaoQuadro d={d} up={up} />
      <CartaoSolicitacao d={d} up={up} cids={der.q.cids} />
      <CartoesIdentificacao pac={pac} upP={upP} />
      {pac.sexo === "F" && (
        <Cartao titulo="Potencial gestacional">
          <Marca checked={h.semPotencial} onToggle={() => up("hist.semPotencial", !h.semPotencial)}>Sem potencial gestacional (histerectomia ou esterilidade comprovada)</Marca>
          <p className="text-xs text-slate-500 mt-1">{der.fertil ? "Potencial gestacional: a abertura exige Beta-HCG." : "Beta-HCG não se aplica."}</p>
        </Cartao>
      )}
      <Cartao titulo="História clínica e evolução" sub="Alimenta a anamnese do LME e o relatório.">
        <div className="grid gap-3">
          <Txt rot="Início da doença" ph="ex.: desde 2021 / há 3 anos" valor={h.inicio} onChange={(x) => up("hist.inicio", x)} />
          <Txt area linhas={3} rot="História e evolução" obrig valor={h.historia} onChange={(x) => up("hist.historia", x)}
            ph={der.dis ? "ex.: desvio involuntário da cabeça para a direita, com dor cervical e tremor; piora ao caminhar e melhora ao tocar o queixo" : "ex.: AVC isquêmico de artéria cerebral média esquerda em 03/2025, com hemiparesia direita; evoluiu com flexão de cotovelo, punho e dedos"} />
          <Txt area linhas={2} rot="Comorbidades" valor={h.comorbidades} onChange={(x) => up("hist.comorbidades", x)} />
          <Txt area linhas={2} rot="Outros medicamentos em uso" ph="incluir anticoagulante, se houver" valor={h.outrosMeds} onChange={(x) => up("hist.outrosMeds", x)} />
        </div>
      </Cartao>
      <CartaoCriterios {...props} />
      <CartaoAshworth {...props} />
      <CartaoTratamentos {...props} />
      <CartaoUltima {...props} />
      <CartaoExclusao {...props} />
    </div>
  );
}

/* ================= EXAMES ================= */
export function Exames({ pac, d, up, der, med }) {
  const set = (id) => (val) => up(`exames.${id}`, val);
  const outros = exames.filter((e) => !der.obrig.includes(e.id) && (der.dis || e.id === "bhcg" || e.id === "emg"))
    .map((e) => (der.dis || e.id !== "emg" ? e : { ...e, nota: "PCDT: situação excepcional, para confirmar os grupos musculares" }));
  return (
    <div className="space-y-4">
      <SolicitarExames pac={pac} med={med} solic={d.solic} setSolic={(v) => up("solic", v)} {...configSolicitacao(pac, d, der)} />
      <div className="space-y-4 print:hidden">
        <h3 className="pt-2 text-sm font-bold text-slate-700">Resultados recebidos</h3>
        {der.exStatus.length > 0 && (
          <Cartao titulo="Exigidos na abertura">
            <div className="space-y-2">{der.exStatus.map((e) => <LinhaExame key={e.id} ex={e} reg={d.exames[e.id]} set={set(e.id)} destaque />)}</div>
          </Cartao>
        )}
        {outros.length > 0 && (
          <Cartao titulo={der.exStatus.length ? "Outros, conforme o caso" : "Nenhum exame obrigatório neste caso"} sub="Registre se tiver: entram no LME e no relatório.">
            <div className="space-y-2">{outros.map((e) => <LinhaExame key={e.id} ex={e} reg={d.exames[e.id]} set={set(e.id)} />)}</div>
          </Cartao>
        )}
      </div>
    </div>
  );
}

/* ================= PLANO DE APLICAÇÃO ================= */
const faixaTxt = (f) => (f ? (f[0] === f[1] ? `${nBR(f[0])} U` : `${nBR(f[0])} a ${nBR(f[1])} U`) : "");

export function Plano({ pac, d, up, der, ir }) {
  const pl = d.plano, ms = pl.musculos, P = der.plano;
  const setM = (n) => up("plano.musculos", n);
  const muda = (k, campo, v) => setM(ms.map((l, i) => (i === k ? { ...l, [campo]: v } : l)));
  /* o lado fica sem escolha de propósito: um padrão erraria em silêncio. A dose começa no mínimo da faixa: o PCDT recomenda a menor dose eficaz */
  const doseIni = (id, ctx) => { const f = faixaDe(id, ctx); return f ? nBR(f[0]) : ""; };
  const add = (r, m) => {
    const bil = m.linha ? "" : r.bilateral?.some((x) => d.form.formas?.[x]) ? "B" : null;
    setM([...ms, { id: m.id, nome: m.nome, lado: bil, dose: doseIni(m.id, der.ctx), pontos: "" }]);
  };
  const trocaProduto = (x) => {
    if (!x || x === pl.produto) return;
    up("plano.produto", x);
    setM(ms.map((l) => ({ ...l, dose: doseIni(l.id, { ...der.ctx, produto: x }) })));
  };
  const regs = regioes.filter((r) => r.quadro === d.quadro && (d.quadro === "esp" || d.form.formas?.segm || r.formas.some((x) => d.form.formas?.[x])));
  const visivel = (r, m) => (m.soCrianca ? der.crianca : true) && !(m.tipos && ["I", "II", "III", "IV"].includes(d.form.cervical) && !(d.form.cervical in m.tipos));
  const levar = () => { up("presc.itens", [{ ...der.doPlano, meses: [...der.doPlano.meses] }]); ir("prescricao"); };
  const passa = P.limite && P.total > P.limite.u;
  return (
    <div className="space-y-4">
      <Faltando itens={der.faltaPlano} ok="Plano completo." />
      <Cartao titulo="Apresentação" sub="As unidades de um frasco não valem para o outro: ao trocar, as doses voltam ao mínimo da faixa do novo produto.">
        <Escolha valor={pl.produto} onChange={trocaProduto} opcoes={[["100", "Frasco de 100 U"], ["500", "Frasco de 500 U"]]} />
      </Cartao>

      <Cartao titulo="Músculos" sub={der.dis ? "Conforme a forma clínica marcada. Toque para incluir; a dose começa no mínimo da faixa do PCDT." : `Toque para incluir; a dose começa no mínimo da faixa da bula (${pl.produto === "100" ? "Botox" : "Dysport"})${der.crianca ? ", em U/kg" : ""}. Sem número: a bula não traz faixa para o músculo.`}>
        {regs.length === 0 ? <p className="text-sm text-slate-500">Marque a forma clínica em <button className="font-semibold text-teal-700" onClick={() => ir("paciente")}>Paciente e história</button> para ver os músculos.</p> : (
          <div className="space-y-3">
            {regs.map((r) => (
              <div key={r.id}>
                <Rot>{r.nome}</Rot>
                <div className="flex flex-wrap gap-1.5">
                  {r.musc.filter((m) => visivel(r, m)).map((m) => {
                    const on = ms.some((l) => l.id === m.id), f = faixaDe(m.id, der.ctx);
                    return (
                      <button key={m.id} type="button" onClick={() => add(r, m)}
                        className={"px-2.5 py-1 rounded-lg border text-xs font-semibold " + (on ? "bg-teal-50 border-teal-300 text-teal-800" : "bg-white border-slate-200 text-slate-600 hover:border-teal-400")}>
                        <Plus size={11} className="inline mr-0.5 -mt-0.5" />{m.nome}{f && <span className="font-normal text-slate-400"> {faixaTxt(f)}</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            <button onClick={() => setM([...ms, { id: "outro", nome: "", lado: null, dose: "", pontos: "" }])} className="flex items-center gap-1 text-xs font-semibold text-teal-700"><Plus size={13} /> outro músculo</button>
          </div>
        )}
      </Cartao>

      {P.linhas.length > 0 && (
        <Cartao titulo="Doses por sessão" sub="Dose por lado: no bilateral, o total conta os dois lados.">
          <div className="space-y-2">
            {P.linhas.map((l, k) => (
              <div key={k} className={"rounded-lg border p-2.5 " + (l.fora ? "border-amber-300 bg-amber-50/40" : "border-slate-200")}>
                <div className="flex items-start justify-between gap-2">
                  {l.id === "outro" ? <Txt className="flex-1" ph="nome do músculo" valor={l.nome} onChange={(x) => muda(k, "nome", x)} />
                    : <span className="text-sm font-semibold text-slate-700">{l.nome}</span>}
                  <button aria-label={`Remover ${l.nome || "músculo"}`} onClick={() => setM(ms.filter((_, i) => i !== k))} className="text-slate-400 hover:text-rose-600 p-1"><Trash2 size={15} /></button>
                </div>
                <div className="mt-1.5 flex flex-wrap items-end gap-x-3 gap-y-2">
                  {!musculos[l.id]?.linha && <Escolha pequeno valor={l.lado} onChange={(x) => x && muda(k, "lado", x)} opcoes={lados} />}
                  <Txt className="w-24" rot="Dose (U)" inputMode="decimal" valor={l.dose} onChange={(x) => muda(k, "dose", x.replace(/[^\d.,]/g, ""))} />
                  <Txt className="w-20" rot="Pontos" inputMode="numeric" ph={musculos[l.id]?.pts || ""} valor={l.pontos} onChange={(x) => muda(k, "pontos", x.replace(/\D/g, ""))} />
                  <span className="text-xs text-slate-500 pb-2">= <b>{nBR(l.total)} U</b></span>
                </div>
                <p className={"text-[11px] mt-1 " + (l.fora ? "text-amber-700" : "text-slate-400")}>
                  {l.faixa ? `Faixa: ${faixaTxt(l.faixa)}${musculos[l.id]?.linha ? "" : " por lado"}` : "Sem faixa publicada nas fontes usadas: dose a critério médico"}{musculos[l.id]?.pts ? ` · pontos: ${musculos[l.id].pts}` : ""}
                </p>
              </div>
            ))}
          </div>
        </Cartao>
      )}

      {P.total > 0 && (
        <Cartao titulo="Total e frascos">
          <div className="grid grid-cols-3 gap-2 text-center">
            {[["Dose por sessão", `${nBR(P.total)} U`, passa], ["Frascos por sessão", `${P.frascos} × ${pl.produto} U`], ["Sobra", `${nBR(P.sobra)} U`]].map(([r, v, ruim]) => (
              <div key={r} className={"rounded-lg border p-2 " + (ruim ? "border-rose-300 bg-rose-50" : "border-slate-200")}>
                <div className="text-[11px] text-slate-500">{r}</div><div className={"font-bold " + (ruim ? "text-rose-700" : "text-slate-800")}>{v}</div>
              </div>
            ))}
          </div>
          {P.limite && <p className={"text-xs mt-2 " + (passa ? "text-rose-700 font-semibold" : "text-slate-500")}>Máximo por sessão: {nBR(P.limite.u)} U ({P.limite.fonte}).</p>}
          <div className="mt-4"><Rot>Aplicações nos 6 meses do LME</Rot></div>
          <Escolha pequeno valor={pl.aplicacoes === 1 ? "1" : `2-${pl.segundoMes}`} onChange={(x) => { if (!x) return; up("plano.aplicacoes", x === "1" ? 1 : 2); if (x !== "1") up("plano.segundoMes", Number(x.slice(2))); }}
            opcoes={[["2-4", "Duas: 1º e 4º mês"], ["2-5", "Duas: 1º e 5º mês"], ["1", "Uma: 1º mês"]]} />
          <button onClick={levar} disabled={der.faltaPlano.length > 0}
            className="mt-4 w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 disabled:opacity-50">
            {der.igualAoPlano ? "Prescrição já segue o plano" : "Levar para a prescrição e o LME"} <ArrowRight size={16} />
          </button>
        </Cartao>
      )}
      <Alertas der={der} />
      {!der.dis && der.crianca && !pac.peso && <Aviso>Preencha o peso em Paciente e história para ver as faixas em U.</Aviso>}
    </div>
  );
}

/* ================= PRESCRIÇÃO ================= */
export function Prescricao(props) {
  const { d, der, ir } = props;
  const generico = (ap, n) => ({ id: `${ap}-${n}`, fam: "tba", nome: `${n} frasco${n > 1 ? "s" : ""} de ${apresentacoes[ap].u} U por aplicação, 1º e 4º mês`, itens: [
    { ap, pos: `Aplicar até ${nBR(n * apresentacoes[ap].u)} U por sessão, por via intramuscular, conforme o plano do serviço de aplicação. Uso exclusivo por médico capacitado. Intervalo mínimo de 3 meses entre as aplicações.`, meses: [n, 0, 0, n, 0, 0] }] });
  const esquemas = [
    ...(der.doPlano && !der.faltaPlano.length ? [{ id: "plano", fam: "tba", nome: `Conforme o plano: ${nBR(der.plano.total)} U, ${der.plano.frascos} frasco${der.plano.frascos > 1 ? "s" : ""} de ${d.plano.produto} U por aplicação`, itens: [der.doPlano] }] : []),
    ...[1, 2, 3].map((n) => generico("tba100", n)), ...[1, 2].map((n) => generico("tba500", n)),
  ];
  const avisos = () => (
    <div className="mt-2 space-y-1">
      {!der.plano.total && <p className="text-xs text-slate-500">O caminho recomendado é montar o <button className="font-semibold text-teal-700" onClick={() => ir("plano")}>Plano de aplicação</button>: ele calcula a dose e os frascos e traz tudo para cá.</p>}
      {der.alertas.map((x) => <p key={x} className="text-xs text-amber-700">{x}</p>)}
    </div>
  );
  return <PrescricaoBase {...props} cat={{ apresentacoes, familias, esquemas, avisos, sub: "Use o plano de aplicação ou uma quantidade pronta." }} />;
}
