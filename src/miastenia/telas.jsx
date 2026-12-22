import { ExternalLink, CheckCircle2, Circle, MapPin } from "lucide-react";
import { Txt, Escolha, Marca, Cartao, Aviso } from "../comum.jsx";
import { CartoesIdentificacao, CartaoSolicitacao } from "../pacienteComum.jsx";
import { SolicitarExames } from "../solicitacao.jsx";
import { LinhaExame } from "../exames.jsx";
import { Prescricao as PrescricaoBase } from "../prescricao.jsx";
import {
  cids, apresentacoes, familias, esquemasPara, exames, confirmatorios, osserman, mgfa, gruposMusculares, tratamentos,
  justificativas, timoOpcoes, exclusao, documentos, unidades, LINK_SESAB,
} from "./dados.js";
import { pesoDe } from "./processo.js";
import { configSolicitacao } from "./textos.js";

export const Alertas = ({ der }) => (
  <>
    {der.contraind && <Aviso tom="rose">Há critério de exclusão marcado: o PCDT não permite a inclusão.</Aviso>}
    {der.alertas.length > 0 && <Aviso>{der.alertas.map((a) => <span key={a} className="block">{a}</span>)}</Aviso>}
  </>
);

/* ================= VISÃO GERAL ================= */
export function Visao({ pac, der, ir }) {
  return (
    <div className="space-y-4">
      <Cartao titulo="Documentos necessários" sub="Marcados em tempo real conforme você preenche. Toque para ir ao documento.">
        <div className="space-y-1.5">
          {documentos.map((doc) => {
            const c = der.checklist.find((x) => x.id === doc.id);
            return (
              <button key={doc.id} onClick={() => c?.sec && ir(c.sec)} className={"w-full flex items-start gap-2 text-left rounded-lg px-2 py-1.5 hover:bg-slate-50 " + (c ? "" : "opacity-50")}>
                {c?.ok ? <CheckCircle2 size={16} className="text-teal-600 shrink-0 mt-0.5" /> : <Circle size={16} className="text-slate-300 shrink-0 mt-0.5" />}
                <span className="text-sm text-slate-700">{doc.nome}
                  {!c ? <span className="block text-xs text-slate-400">Nenhum exame de rotina para este medicamento na renovação.</span>
                    : doc.nota && <span className="block text-xs text-slate-400">{doc.nota}</span>}</span>
              </button>
            );
          })}
        </div>
        <p className="text-xs text-slate-500 mt-2 px-2">O relatório deve trazer CID-10, história clínica, tratamento realizado, critérios de inclusão e ausência dos critérios de exclusão, conforme o PCDT.</p>
      </Cartao>

      <Alertas der={der} />

      <Cartao titulo="Exames">
        <div className="text-sm text-slate-700 space-y-2">
          <p><b>Abertura, todos os medicamentos:</b> eletroneuromiografia ou anticorpo antirreceptor de acetilcolina (validade indeterminada); hemograma, creatinina, TGO e TGP (3 meses); Beta-HCG se houver potencial gestacional (1 mês).</p>
          <p><b>Monitoramento:</b> azatioprina: hemograma, TGO e TGP a cada 3 meses. Ciclosporina: creatinina a cada 3 meses e dosagem sérica anual. Imunoglobulina: creatinina a critério médico.</p>
          <button onClick={() => ir("exames")} className="text-xs font-semibold text-teal-700 hover:underline">Pedir exames / registrar resultados →</button>
        </div>
      </Cartao>

      <Cartao titulo="Tratamento e segurança (PCDT)">
        <div className="text-sm text-slate-700 space-y-2">
          <p><b>Sequência:</b> piridostigmina; sem resposta, associar prednisona; com falha, corticoterapia crônica ou efeitos adversos, associar azatioprina ou ciclosporina. Na crise miastênica: UTI e plasmaférese ou imunoglobulina.</p>
          <p><b>Suspender azatioprina</b> se leucócitos chegarem a 2.500/mm³, neutrófilos abaixo de 1.000/mm³ ou insuficiência hepática grave. <b>Suspender ciclosporina</b> se nível sérico tóxico (alvo de 50 a 150 ng/mL) ou insuficiência renal grave; controlar a pressão arterial.</p>
          <p><b>Imunoglobulina:</b> avaliar função renal e dosar IgA antes da primeira infusão.</p>
          <p><b>LME:</b> renovar semestralmente. Troca de medicamento ou aumento de dose é avaliada na unidade da avaliação inicial; continuidade sem mudança, na unidade de cadastro. O PCDT recomenda reavaliação pelo menos a cada 3 meses.</p>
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
                {u.end && <div className="text-xs text-slate-500">{u.end}</div>}
                {u.tel && <div className="text-xs text-slate-500">Tel.: {u.tel} · {u.horario}</div>}
                {u.email && <div className="text-xs text-slate-500">{u.email}</div>}
              </div>
            </div>
          ))}
        </div>
      </Cartao>

      <a href={LINK_SESAB} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 text-xs text-slate-500 hover:text-teal-700">
        <ExternalLink size={13} /> Página da SESAB — Miastenia gravis (PCDT, fluxo de acesso, SIGTAP)
      </a>
      {pac.nome === "" && <p className="text-center text-xs text-slate-400">Comece pela aba <button className="font-semibold text-teal-700" onClick={() => ir("paciente")}>Paciente e história</button>.</p>}
    </div>
  );
}

const Rot = ({ children, obrig }) => <span className="block text-xs font-semibold text-slate-600 mb-1.5">{children}{obrig && <span className="text-rose-500"> *</span>}</span>;

/* ================= CONFIRMAÇÃO DO DIAGNÓSTICO =================
   grava direto em d.exames, para valer também na aba Exames e no checklist */
export function CartaoConfirmacao({ d, up, der }) {
  const f = d.form;
  return (
    <Cartao titulo="Confirmação do diagnóstico" sub="A SESAB pede eletroneuromiografia ou anti-AChR. O PCDT inclui quem tem quadro compatível e pelo menos um exame confirmatório.">
      <div className="space-y-3">
        {confirmatorios.map((c) => {
          const r = d.exames[c.id] || {};
          const set = (n) => up(`exames.${c.id}`, { ...r, ...n });
          return (
            <div key={c.id} className="rounded-lg border border-slate-200 p-2.5">
              <Rot>{c.nome}</Rot>
              <Escolha pequeno valor={r.feito ? r.res ?? null : null} onChange={(x) => set({ res: x, feito: !!x })} opcoes={c.opcoes} />
              {r.feito && (
                <div className="mt-2 grid grid-cols-[9.5rem_1fr] gap-2">
                  <Txt tipo="date" valor={r.data} onChange={(x) => set({ data: x })} />
                  <Txt ph={c.ph || "resultado (opcional)"} valor={r.resultado} onChange={(x) => set({ resultado: x })} />
                </div>
              )}
              <p className="text-[11px] text-slate-400 mt-1">{c.dica}</p>
            </div>
          );
        })}
        <div>
          <Rot>Prova terapêutica com piridostigmina por 3 meses</Rot>
          <Escolha pequeno valor={f.prova} onChange={(x) => up("form.prova", x)} opcoes={[["resp", "Feita, com resposta"], ["semresp", "Feita, sem resposta"], ["nao", "Não feita"]]} />
          <p className="text-[11px] text-slate-400 mt-1">Confirma o diagnóstico quando anticorpos e eletroneuromiografia são negativos.</p>
        </div>
        {der.confirmado && <Aviso tom="teal">Critério de inclusão do PCDT atendido.</Aviso>}
      </div>
    </Cartao>
  );
}

/* ================= FORMULÁRIO: CLASSIFICAÇÃO E GRUPOS ================= */
export function CartaoClassificacao({ pac, d, up, der }) {
  const f = d.form;
  return (
    <Cartao titulo="Classificação clínica (formulário)">
      {pac.sexo !== "M" && (
        <div className="mb-4">
          <Rot obrig>É gestante ou lactante?</Rot>
          <Escolha pequeno valor={f.gestante} onChange={(x) => up("form.gestante", x)} opcoes={[[true, "Sim"], [false, "Não"]]} />
          {pac.sexo === "F" && (
            <div className="mt-2">
              <Marca checked={d.hist.semPotencial} onToggle={() => up("hist.semPotencial", !d.hist.semPotencial)}>Sem potencial gestacional (histerectomia ou esterilidade comprovada)</Marca>
              <p className="text-xs text-slate-500 mt-1">{der.fertil ? "Potencial gestacional: a abertura exige Beta-HCG." : "Beta-HCG não se aplica."}</p>
            </div>
          )}
        </div>
      )}
      <Rot obrig>Osserman e Genkins</Rot>
      <div className="grid sm:grid-cols-2 gap-1.5">
        {osserman.map(([id, n]) => <Marca key={id} checked={f.osserman === id} onToggle={() => up("form.osserman", f.osserman === id ? null : id)}>{n}</Marca>)}
      </div>
      <div className="mt-4"><Rot obrig>Myasthenia Gravis Foundation of America (MGFA)</Rot></div>
      <div className="space-y-1.5">
        {mgfa.map((c) => c.sub
          ? <p key={c.id} className="text-xs text-slate-500 pt-1.5"><b>{c.rot}</b> {c.txt}</p>
          : <div key={c.id} className={/[ab]$/.test(c.id) ? "pl-4" : ""}><Marca checked={f.mgfa === c.id} onToggle={() => up("form.mgfa", f.mgfa === c.id ? null : c.id)}><b>{c.rot}</b> {c.txt}</Marca></div>)}
      </div>
    </Cartao>
  );
}

export function CartaoGrupos({ d, up }) {
  const g = d.form.grupos || {};
  return (
    <Cartao titulo="Sinais e sintomas por grupo muscular (formulário)" sub="Toque nos sintomas; complete com texto livre se precisar.">
      <div className="space-y-2">
        {gruposMusculares.map((m) => {
          const r = g[m.id] || {};
          const set = (n) => up(`form.grupos.${m.id}`, { ...r, ...n });
          const sint = r.sint || [];
          return (
            <div key={m.id}>
              <Marca checked={!!r.on} onToggle={() => set({ on: !r.on })}>{m.nome}</Marca>
              {r.on && (
                <div className="pl-5 mt-1.5 space-y-1.5">
                  {m.sint.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {m.sint.map((s) => {
                        const on = sint.includes(s);
                        return <button key={s} type="button" onClick={() => set({ sint: on ? sint.filter((x) => x !== s) : [...sint, s] })}
                          className={"px-2.5 py-1 rounded-lg border text-xs font-semibold " + (on ? "bg-teal-600 border-teal-600 text-white" : "bg-white border-slate-200 text-slate-600 hover:border-teal-400")}>{s}</button>;
                      })}
                    </div>
                  )}
                  <Txt ph="descrição livre (opcional)" valor={r.txt} onChange={(x) => set({ txt: x })} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Cartao>
  );
}

/* ================= FORMULÁRIO: TRATAMENTO, JUSTIFICATIVA, EXCLUSÃO ================= */
export function CartaoTratamentos({ d, up }) {
  const p = d.form.previas || {}, h = d.hist;
  const algum = tratamentos.some(([id]) => p[id]?.on);
  return (
    <Cartao titulo="Tratamentos prévios (formulário e LME)" sub="Detalhe dose, tempo de uso e resposta.">
      <div className="space-y-1.5">
        {tratamentos.map(([id, n]) => {
          const r = p[id] || {};
          return (
            <div key={id}>
              <Marca checked={!!r.on} onToggle={() => up(`form.previas.${id}`, { ...r, on: !r.on })}>{n}</Marca>
              {r.on && <Txt className="pl-5 mt-1" ph={id === "timec" ? "ex.: em 2022, timoma" : "ex.: 60 mg 6/6 h por 8 meses, resposta parcial"} valor={r.txt} onChange={(x) => up(`form.previas.${id}`, { ...r, txt: x })} />}
            </div>
          );
        })}
        {!algum && <Marca checked={d.form.semPrevio} onToggle={() => up("form.semPrevio", !d.form.semPrevio)}>Sem tratamento medicamentoso prévio</Marca>}
      </div>
      <div className="mt-4 grid sm:grid-cols-2 gap-2 items-end">
        <Marca checked={h.prednisona} onToggle={() => up("hist.prednisona", !h.prednisona)}>Em uso atual de prednisona (marca no Termo)</Marca>
        {h.prednisona && <Txt rot="Dose" ph="ex.: 40 mg/dia" valor={h.predDose} onChange={(x) => up("hist.predDose", x)} />}
      </div>
    </Cartao>
  );
}

export function CartaoJustificativa({ d, up }) {
  const f = d.form;
  return (
    <Cartao titulo="Justificativa do tratamento prescrito (formulário)" sub="O formulário pede para detalhar se é doença refratária ou crise miastênica.">
      <div className="space-y-1.5">
        {justificativas.map(([id, n]) => <Marca key={id} checked={!!f.just?.[id]} onToggle={() => up(`form.just.${id}`, !f.just?.[id])}>{n}</Marca>)}
      </div>
      <Txt className="mt-2" area linhas={2} rot="Detalhes" ph="ex.: recaídas ao reduzir a prednisona abaixo de 20 mg/dia" valor={f.justTxt} onChange={(x) => up("form.justTxt", x)} />
      <Txt className="mt-2" area linhas={2} rot="Outras informações (opcional)" valor={f.outras} onChange={(x) => up("form.outras", x)} dica="Exames confirmatórios, timo, prednisona e comorbidades já entram neste campo do formulário." />
    </Cartao>
  );
}

export function CartaoExclusao({ d, up }) {
  const v = d.form.exclusao || [];
  return (
    <Cartao titulo="Critérios de exclusão (PCDT)" sub="Ao assinar o formulário, o médico declara que o paciente não tem nenhum deles.">
      <div className="space-y-1.5">
        {exclusao.map((t, i) => <Marca key={i} tom="rose" checked={!!v[i]} onToggle={() => { const n = [...v]; n[i] = !n[i]; up("form.exclusao", n); }}>{t}</Marca>)}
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
      <Cartao titulo="História clínica e evolução" sub="Alimenta a anamnese do LME, o formulário de acesso e o relatório.">
        <div className="grid gap-3">
          <Txt rot="Início da doença" ph="ex.: desde 2021 / há 3 anos" valor={h.inicio} onChange={(x) => up("hist.inicio", x)} />
          <Txt area linhas={3} rot="História e evolução" obrig ph="ex.: ptose e diplopia flutuantes, piores no fim do dia; evoluiu com disfagia após 6 meses; uma internação por crise miastênica em 2023"
            valor={h.historia} onChange={(x) => up("hist.historia", x)} />
          <div>
            <span className="block text-[11px] text-slate-500 mb-1">Imagem do mediastino (timo)</span>
            <Escolha pequeno valor={h.timo} onChange={(x) => up("hist.timo", x)} opcoes={timoOpcoes} />
          </div>
          <Txt area linhas={2} rot="Comorbidades" valor={h.comorbidades} onChange={(x) => up("hist.comorbidades", x)} />
          <Txt area linhas={2} rot="Outros medicamentos em uso" valor={h.outrosMeds} onChange={(x) => up("hist.outrosMeds", x)} />
        </div>
      </Cartao>
      <CartaoConfirmacao {...props} />
      <CartaoClassificacao {...props} />
      <CartaoGrupos {...props} />
      <CartaoTratamentos {...props} />
      <CartaoJustificativa {...props} />
      <CartaoExclusao {...props} />
    </div>
  );
}

/* ================= EXAMES ================= */
export function Exames(props) {
  const { pac, d, up, der, med } = props;
  const set = (id) => (val) => up(`exames.${id}`, val);
  const obrigIds = der.exStatus.map((e) => e.id);
  const outros = exames.filter((e) => !obrigIds.includes(e.id));
  return (
    <div className="space-y-4">
      <SolicitarExames pac={pac} med={med} solic={d.solic} setSolic={(v) => up("solic", v)} {...configSolicitacao(pac, d, der)} />
      <div className="space-y-4 print:hidden">
        <h3 className="pt-2 text-sm font-bold text-slate-700">Resultados recebidos</h3>
        <CartaoConfirmacao {...props} />
        <Cartao titulo={der.renovacao ? "Monitoramento exigido na renovação" : "Exigidos na abertura"} sub={der.renovacao ? (der.fams.length ? `Medicamento(s): ${der.nomesFam.join(" + ")}` : "Escolha o medicamento na prescrição para ver os exames.") : "Iguais para todos os medicamentos."}>
          {der.exStatus.length ? <div className="space-y-2">{der.exStatus.map((e) => <LinhaExame key={e.id} ex={e} reg={d.exames[e.id]} set={set(e.id)} destaque />)}</div>
            : <p className="text-sm text-slate-400">Nenhum exame de rotina exigido.</p>}
        </Cartao>
        <Cartao titulo="Outros">
          <div className="space-y-2">{outros.map((e) => <LinhaExame key={e.id} ex={e} reg={d.exames[e.id]} set={set(e.id)} />)}</div>
        </Cartao>
      </div>
    </div>
  );
}

/* ================= PRESCRIÇÃO ================= */
const nBR = (x) => String(Math.round(x)).replace(".", ",");
function avisos(peso) {
  return (fam, der) => {
    const l = [];
    const ve = (x) => fam === x || der.fams.includes(x);
    if (ve("aza")) l.push(peso ? `Azatioprina: alvo de 2 a 3 mg/kg/dia = ${nBR(2 * peso)} a ${nBR(3 * peso)} mg/dia para ${peso} kg. Avance a titulação conforme hemograma e transaminases.` : "Azatioprina: preencha o peso para ver a dose-alvo (2 a 3 mg/kg/dia).");
    if (ve("cic")) l.push(peso ? `Ciclosporina: início de 3 a 4 mg/kg/dia = ${nBR(1.5 * peso)} a ${nBR(2 * peso)} mg por tomada (12/12 h); máximo de 6 mg/kg/dia = ${nBR(3 * peso)} mg por tomada.` : "Ciclosporina: preencha o peso para ver a dose por tomada (início de 3 a 4 mg/kg/dia).");
    if (ve("igh")) l.push(peso ? "Imunoglobulina: ciclo único, com os frascos arredondados para baixo para não passar de 2 g/kg." : "Imunoglobulina: preencha o peso em Paciente e história para ver os esquemas (2 g/kg).");
    l.push(...der.alertas);
    return l.length ? <div className="mt-2 space-y-1">{l.map((x) => <p key={x} className="text-xs text-amber-700">{x}</p>)}</div> : null;
  };
}
export function Prescricao(props) {
  const peso = pesoDe(props.pac);
  return <PrescricaoBase {...props} cat={{ apresentacoes, familias, esquemas: esquemasPara(peso), avisos: avisos(peso),
    sub: "Clique na droga e no esquema. Doses do PCDT; ajuste conforme a resposta e a tolerância." }} />;
}
