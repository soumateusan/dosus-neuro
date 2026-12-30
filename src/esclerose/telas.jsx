import { ExternalLink, CheckCircle2, Circle, MapPin } from "lucide-react";
import { Txt, Escolha, Marca, Cartao, Aviso } from "../comum.jsx";
import { CartoesIdentificacao, CartaoSolicitacao } from "../pacienteComum.jsx";
import { SolicitarExames } from "../solicitacao.jsx";
import { LinhaExame } from "../exames.jsx";
import { Prescricao as PrescricaoBase } from "../prescricao.jsx";
import {
  cids, apresentacoes, familias, ordemFam, esquemasPara, exames, formas, atividades, mcdonald, dispEspaco, dispTempo,
  eventos, mudancas, exclusao, sistemas, marchas, escores, documentos, unidades, LINK_SESAB, LINK_PCDT,
} from "./dados.js";
import { pesoDe, escoreTxt } from "./processo.js";
import { configSolicitacao } from "./textos.js";

const Rot = ({ children, obrig }) => <span className="block text-xs font-semibold text-slate-600 mb-1.5">{children}{obrig && <span className="text-rose-500"> *</span>}</span>;
const Linhas = ({ l }) => l.map((a) => <span key={a} className="block">{a}</span>);

export const Alertas = ({ der }) => (
  <>
    {der.excluido && <Aviso tom="rose"><b>O PCDT não permite a inclusão:</b><Linhas l={[...der.exclusoes, ...der.contras]} /></Aviso>}
    {der.naoAtende.length > 0 && <Aviso tom="rose"><b>Critério de inclusão não atendido:</b><Linhas l={der.naoAtende} /></Aviso>}
    {der.alertas.length > 0 && <Aviso><Linhas l={der.alertas} /></Aviso>}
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
                  {!c ? <span className="block text-xs text-slate-400">{doc.se ? `Não se aplica agora: ${doc.se}.` : "Nenhum exame de rotina para este medicamento na renovação."}</span>
                    : doc.nota && <span className="block text-xs text-slate-400">{doc.nota}</span>}</span>
              </button>
            );
          })}
        </div>
      </Cartao>

      <Alertas der={der} />

      <Cartao titulo="Linhas de tratamento da EMRR (PCDT)">
        <div className="text-sm text-slate-700 space-y-2">
          <p><b>Baixa ou moderada atividade:</b> 1ª linha: betainterferona, glatirâmer, teriflunomida, fumarato de dimetila ou azatioprina. 2ª: fingolimode, após falha na 1ª linha. 3ª: natalizumabe, após falha ou contraindicação ao fingolimode.</p>
          <p><b>Alta atividade:</b> 1ª linha: natalizumabe. 2ª: cladribina, após falha ou contraindicação ao natalizumabe. 3ª: alentuzumabe, após falha ou contraindicação à cladribina.</p>
          <p><b>Falha:</b> pelo menos 1 surto e 4 novas lesões em T2 em 12 meses de tratamento adequado; ou intolerância, reação adversa não controlável ou falta de adesão.</p>
          <p><b>Surto:</b> metilprednisolona 1 g ao dia, intravenosa, por 3 a 5 dias.</p>
        </div>
      </Cartao>

      <Cartao titulo="Exames">
        <div className="text-sm text-slate-700 space-y-2">
          <p><b>Abertura, todos:</b> RM do encéfalo (12 meses); anti-HIV (6 meses); hemograma, VDRL, vitamina B12, TSH, TGO e TGP (3 meses); Beta-HCG se houver potencial gestacional (1 mês). Os demais dependem do medicamento.</p>
          <p><b>Renovação:</b> hemograma, TGO, TGP, fosfatase alcalina, gama-GT e bilirrubinas a cada 6 meses na maioria; hemograma mensal no natalizumabe; painel mensal no alentuzumabe; nenhum no glatirâmer.</p>
          <button onClick={() => ir("exames")} className="text-xs font-semibold text-teal-700 hover:underline">Pedir exames / registrar resultados →</button>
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

      {[[LINK_SESAB, "Página da SESAB — Esclerose múltipla"], [LINK_PCDT, "PCDT vigente (Ministério da Saúde)"]].map(([l, n]) => (
        <a key={l} href={l} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 text-xs text-slate-500 hover:text-teal-700"><ExternalLink size={13} /> {n}</a>
      ))}
      {pac.nome === "" && <p className="text-center text-xs text-slate-400">Comece pela aba <button className="font-semibold text-teal-700" onClick={() => ir("paciente")}>Paciente e história</button>.</p>}
    </div>
  );
}

/* ================= CLASSIFICAÇÃO ================= */
export function CartaoClassificacao({ pac, d, up, der, ir }) {
  const f = d.form;
  return (
    <Cartao titulo="Classificação da doença (formulário)">
      <div className="space-y-4">
        <div><Rot obrig>Forma de evolução clínica</Rot>
          <div className="grid sm:grid-cols-2 gap-1.5">{formas.map(([id, n]) => <Marca key={id} checked={f.forma === id} onToggle={() => up("form.forma", f.forma === id ? null : id)}>{n}</Marca>)}</div></div>
        <div><Rot obrig>Atividade da doença</Rot>
          <Escolha pequeno valor={f.atividade} onChange={(x) => up("form.atividade", x)} opcoes={atividades} />
          <p className="text-[11px] text-slate-400 mt-1">Alta: no último ano, 2 ou mais surtos incapacitantes com resolução incompleta e nova lesão captante ou aumento da carga em T2, sem tratamento; ou, em tratamento adequado, pelo menos 1 surto e 9 lesões em T2 ou 1 nova lesão captante.</p></div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="block"><Rot obrig>EDSS atual</Rot>
            <select value={d.edss.escore ?? ""} onChange={(e) => up("edss.escore", e.target.value === "" ? null : Number(e.target.value))} className="rounded-lg border border-slate-200 px-2 py-1.5 text-sm bg-white">
              <option value="">—</option>{escores.map((n) => <option key={n} value={n}>{escoreTxt(n)}</option>)}
            </select></label>
          {ir && <button onClick={() => ir("edss")} className="text-xs font-semibold text-teal-700 hover:underline pb-2">Calcular pela escala EDSS →</button>}
        </div>
        <div><Rot obrig>Tem diagnóstico de leucoencefalopatia multifocal progressiva (LEMP)?</Rot>
          <Escolha pequeno valor={f.lemp} onChange={(x) => up("form.lemp", x)} opcoes={[[false, "Não"], [true, "Sim"]]} /></div>
        {pac.sexo !== "M" && <div><Rot>É gestante ou lactante?</Rot>
          <Escolha pequeno valor={f.gestante} onChange={(x) => up("form.gestante", x)} opcoes={[[false, "Não"], [true, "Sim"]]} />
          {pac.sexo === "F" && <div className="mt-2"><Marca checked={d.hist.semPotencial} onToggle={() => up("hist.semPotencial", !d.hist.semPotencial)}>Sem potencial gestacional (histerectomia ou esterilidade comprovada)</Marca>
            <p className="text-xs text-slate-500 mt-1">{der.fertil ? "Potencial gestacional: a abertura exige Beta-HCG." : "Beta-HCG não se aplica."}</p></div>}
        </div>}
      </div>
    </Cartao>
  );
}

export function CartaoMcDonald({ d, up }) {
  const f = d.form, m = mcdonald.find((x) => x.id === f.mcd);
  const Disp = ({ rot, campo, ops }) => (
    <div><Rot obrig>{rot}</Rot><div className="flex flex-wrap gap-1.5">{ops.map(([id, n]) => {
      const on = !!f[campo]?.[id];
      return <button key={id} type="button" onClick={() => up(`form.${campo}.${id}`, !on)} className={"px-2.5 py-1 rounded-lg border text-xs font-semibold " + (on ? "bg-teal-600 border-teal-600 text-white" : "bg-white border-slate-200 text-slate-600 hover:border-teal-400")}>{n}</button>;
    })}</div></div>
  );
  return (
    <Cartao titulo="Critérios de McDonald (formulário)" sub="Revisão de 2017, adaptada pelo PCDT. O diagnóstico sempre exige acesso à neuroimagem.">
      <div className="space-y-1.5">
        {mcdonald.map((x) => <Marca key={x.id} checked={f.mcd === x.id} onToggle={() => up("form.mcd", f.mcd === x.id ? null : x.id)}><b>{x.surtos}</b> · {x.lesoes}</Marca>)}
      </div>
      {(m?.espaco || m?.tempo) && <div className="mt-3 space-y-3">
        {m.espaco && Disp({ rot: "Disseminação no espaço demonstrada por", campo: "espaco", ops: dispEspaco })}
        {m.tempo && Disp({ rot: "Disseminação no tempo demonstrada por", campo: "tempo", ops: dispTempo })}
      </div>}
    </Cartao>
  );
}

/* ================= TRATAMENTOS ================= */
export function CartaoTratamentos({ d, up }) {
  const p = d.form.previas || {};
  const algum = ordemFam.some((id) => p[id]?.on);
  return (
    <Cartao titulo="Tratamentos prévios, falhas e contraindicações" sub="Itens 5 e 6 do formulário. Também decide se o paciente atende à linha de tratamento do medicamento pedido.">
      <div className="space-y-1.5">
        {ordemFam.map((id) => {
          const r = p[id] || {};
          const set = (n) => up(`form.previas.${id}`, { ...r, ...n });
          return (
            <div key={id}>
              <Marca checked={!!r.on} onToggle={() => set({ on: !r.on })}>{familias[id].nome}</Marca>
              {r.on && <div className="pl-5 mt-1.5 mb-2 space-y-1.5">
                <Escolha pequeno valor={r.ev ?? null} onChange={(x) => set({ ev: x, nunca: x === "contra" ? r.nunca : false })} opcoes={eventos.map(([v, n]) => [v, n])} />
                {r.ev === "contra" && <Marca checked={!!r.nunca} onToggle={() => set({ nunca: !r.nunca })}>Nunca usou, por causa da contraindicação</Marca>}
                <Txt ph="dose, tempo de uso e detalhes — ex.: 44 mcg por 18 meses, 2 surtos" valor={r.txt} onChange={(x) => set({ txt: x })} />
              </div>}
            </div>
          );
        })}
        {!algum && <Marca checked={d.form.semPrevio} onToggle={() => up("form.semPrevio", !d.form.semPrevio)}>Nunca usou medicamento para esclerose múltipla</Marca>}
      </div>
    </Cartao>
  );
}

export function CartaoMudanca({ d, up, der }) {
  if (!der.troca) return null;
  const m = d.form.mud || {};
  return (
    <Cartao titulo="Motivo da mudança no tratamento (formulário)">
      <div className="space-y-1.5">
        {mudancas.map(([id, n, , ph]) => {
          const r = m[id] || {};
          return <div key={id}>
            <Marca checked={!!r.on} onToggle={() => up(`form.mud.${id}`, { ...r, on: !r.on })}>{n}</Marca>
            {r.on && <Txt className="pl-5 mt-1" ph={ph} valor={r.txt} onChange={(x) => up(`form.mud.${id}`, { ...r, txt: x })} />}
          </div>;
        })}
      </div>
    </Cartao>
  );
}

export function CartaoExclusao({ d, up, der }) {
  const f = d.form;
  return (
    <Cartao titulo="Critérios de exclusão e contraindicações (PCDT)" sub="Ao assinar o formulário, o médico declara que o paciente não tem nenhum deles.">
      <div className="space-y-1.5">
        {exclusao.map(([id, t]) => <Marca key={id} tom="rose" checked={!!f.excl?.[id]} onToggle={() => up(`form.excl.${id}`, !f.excl?.[id])}>{t}</Marca>)}
      </div>
      <div className="mt-3 grid sm:grid-cols-2 gap-3 items-end">
        <Txt rot="Linfócitos (células/mm³)" ph="ex.: 1850" inputMode="numeric" valor={f.linf} onChange={(x) => up("form.linf", x)} dica={`Mínimo de ${der.tem("clad") && f.cladAno === "2" ? "800" : "1.000"}/mm³.`} />
        {der.tem("clad") && <div><Rot>Cladribina: ano do tratamento</Rot><Escolha pequeno valor={f.cladAno} onChange={(x) => up("form.cladAno", x || "1")} opcoes={[["1", "Ano 1"], ["2", "Ano 2"]]} /></div>}
      </div>
      {der.fams.map((x) => (
        <div key={x} className="mt-4">
          <Rot>Contraindicações — {familias[x].nome.toLowerCase()}</Rot>
          <div className="space-y-1.5">{familias[x].contra.map((t, i) => <Marca key={t} tom="rose" checked={!!f.contra?.[`${x}${i}`]} onToggle={() => up(`form.contra.${x}${i}`, !f.contra?.[`${x}${i}`])}>{t}</Marca>)}</div>
        </div>
      ))}
      {!der.fams.length && <p className="text-xs text-slate-400 mt-3">As contraindicações de cada medicamento aparecem aqui depois da prescrição.</p>}
    </Cartao>
  );
}

/* ================= PACIENTE E HISTÓRIA ================= */
export function Paciente(props) {
  const { pac, upP, d, up, der } = props;
  const h = d.hist;
  return (
    <div className="space-y-4">
      <CartaoSolicitacao d={d} up={up} cids={cids} />
      <CartoesIdentificacao pac={pac} upP={upP} />
      <Cartao titulo="História clínica e evolução" sub="Alimenta a anamnese do LME e o relatório.">
        <div className="grid gap-3">
          <Txt rot="Início da doença" ph="ex.: desde 2021 / há 3 anos" valor={h.inicio} onChange={(x) => up("hist.inicio", x)} />
          <Txt area linhas={3} rot="História e evolução" obrig ph="ex.: neurite óptica à direita em 2021, com recuperação parcial; mielite cervical em 2023, com parestesia residual em mãos" valor={h.historia} onChange={(x) => up("hist.historia", x)} />
          <Txt rot="Surtos no último ano" ph="ex.: 2, em março e agosto, o último com sequela motora" valor={h.surtos} onChange={(x) => up("hist.surtos", x)} />
          <Txt area linhas={2} rot="Achados da ressonância" ph="ex.: lesões periventriculares, justacorticais e em C3; uma captante de gadolínio" valor={h.rm} onChange={(x) => up("hist.rm", x)} dica="A data vem da aba Exames." />
          {der.renovacao && <Txt area linhas={2} rot="Eventos adversos no período" valor={h.adversos} onChange={(x) => up("hist.adversos", x)} />}
          <Txt area linhas={2} rot="Comorbidades" valor={h.comorbidades} onChange={(x) => up("hist.comorbidades", x)} />
          <Marca checked={h.dmUveite} onToggle={() => up("hist.dmUveite", !h.dmUveite)}>Diabetes ou história de uveíte (com fingolimode, exige avaliação oftalmológica)</Marca>
          <Txt area linhas={2} rot="Outros medicamentos em uso" valor={h.outrosMeds} onChange={(x) => up("hist.outrosMeds", x)} />
        </div>
      </Cartao>
      <CartaoClassificacao {...props} />
      <CartaoMcDonald {...props} />
      <CartaoTratamentos {...props} />
      <CartaoMudanca {...props} />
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
        <Cartao titulo={der.renovacao ? "Monitoramento exigido na renovação" : "Exigidos na abertura"} sub={der.fams.length ? `Medicamento: ${der.nomesFam.join(" + ")}` : "Escolha o medicamento na prescrição para completar a lista."}>
          {der.exStatus.length ? <div className="space-y-2">{der.exStatus.map((e) => <LinhaExame key={e.id} ex={e} reg={d.exames[e.id]} set={set(e.id)} destaque />)}</div>
            : <p className="text-sm text-slate-400">Nenhum exame de rotina exigido.</p>}
        </Cartao>
        <Cartao titulo="Outros, conforme o caso" sub="Registre se tiver: os que tiverem resultado digitado entram no relatório.">
          <div className="space-y-2">{outros.map((e) => <LinhaExame key={e.id} ex={{ ...e, val: null }} reg={d.exames[e.id]} set={set(e.id)} />)}</div>
        </Cartao>
      </div>
    </div>
  );
}

/* ================= EDSS (preenchimento) ================= */
export function TelaEDSS({ d, up, der }) {
  const e = d.edss;
  return (
    <>
      <Cartao titulo="Sistemas funcionais" sub="Um grau por sistema. “Desconhecido” não soma.">
        <div className="space-y-4">
          {sistemas.map((s) => (
            <div key={s.id}>
              <Rot>{s.nome}</Rot>
              <div className="space-y-1">
                {[...s.graus.map((t, i) => [i, t]), ["x", "Desconhecido"]].map(([v, t]) => {
                  const on = e.sf?.[s.id] === v;
                  return <button key={v} type="button" onClick={() => up(`edss.sf.${s.id}`, on ? null : v)}
                    className={"w-full flex gap-2 text-left rounded-lg border px-2.5 py-1.5 text-xs " + (on ? "bg-teal-50 border-teal-300 text-teal-800 font-semibold" : "border-slate-200 text-slate-600 hover:border-teal-300")}>
                    <span className="w-4 shrink-0 font-bold">{v === "x" ? "*" : v}</span><span>{t}</span></button>;
                })}
              </div>
            </div>
          ))}
        </div>
      </Cartao>
      <Cartao titulo="Marcha e escore final" sub="A partir de 4,0 o escore depende da marcha e da autonomia.">
        <div className="grid sm:grid-cols-2 gap-1.5">
          {marchas.map(([id, n, v]) => <Marca key={id} checked={e.marcha === id} onToggle={() => up("edss.marcha", e.marcha === id ? null : id)}>{v != null && <b>{escoreTxt(v)} </b>}{n}</Marca>)}
        </div>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <label className="block"><Rot obrig>Escore final</Rot>
            <select value={e.escore ?? ""} onChange={(x) => up("edss.escore", x.target.value === "" ? null : Number(x.target.value))} className="rounded-lg border border-slate-200 px-2 py-2 text-sm bg-white">
              <option value="">—</option>{escores.map((n) => <option key={n} value={n}>{escoreTxt(n)}</option>)}
            </select></label>
          <Txt rot="Data" tipo="date" valor={e.data} onChange={(x) => up("edss.data", x)} />
          {der.edssSug != null && der.edssSug !== e.escore && <button type="button" onClick={() => up("edss.escore", der.edssSug)} className="rounded-lg bg-teal-600 text-white text-sm font-semibold px-3 py-2 hover:bg-teal-700">Usar o sugerido: {escoreTxt(der.edssSug)}</button>}
        </div>
        <p className="text-[11px] text-slate-400 mt-2">{der.edssSug != null ? `Sugestão pela tabela do PCDT: ${escoreTxt(der.edssSug)}. Confirme com o exame.` : e.marcha === "livre" && !der.faltaEDSS.some((x) => x !== "escore final") ? "A tabela do PCDT não define um escore para esta combinação com marcha livre. Escolha o escore." : "Preencha os sistemas e a marcha para ver o escore sugerido."}</p>
      </Cartao>
    </>
  );
}

/* ================= PRESCRIÇÃO ================= */
const nBR = (x) => String(Math.round(x));
function avisos(peso) {
  return (fam, der) => {
    const l = [], ve = (x) => fam === x || der.tem(x);
    if (ve("aza")) l.push(peso ? `Azatioprina: 1 a 3 mg/kg/dia = ${nBR(peso)} a ${nBR(3 * peso)} mg/dia para ${peso} kg.` : "Azatioprina: preencha o peso para ver a faixa de dose (1 a 3 mg/kg/dia).");
    if (ve("clad")) l.push(!peso ? "Cladribina: preencha o peso em Paciente e história para ver a dose." : peso < 40 ? "Cladribina: a tabela do PCDT começa em 40 kg." : "Cladribina: mesma tabela no ano 1 e no ano 2; não há novo ciclo nos anos 3 e 4.");
    if (ve("nata")) l.push("Natalizumabe: a cada 4 semanas, o semestre pode ter uma 7ª infusão. Se for o caso, ponha 2 no mês (máximo do SIGTAP).");
    if (ve("ifn") || ve("glat")) l.push("Injetáveis: as quantidades cobrem as 26 semanas do semestre. Ajuste se a farmácia dispensar por caixa fechada.");
    if (ve("alen")) l.push("Alentuzumabe: profilaxia oral para herpes desde o 1º dia e por pelo menos 1 mês após cada ciclo.");
    l.push(...der.exclusoes, ...der.contras, ...der.naoAtende, ...der.alertas);
    return l.length ? <div className="mt-2 space-y-1">{l.map((x) => <p key={x} className="text-xs text-amber-700">{x}</p>)}</div> : null;
  };
}
export function Prescricao(props) {
  const peso = pesoDe(props.pac);
  return <PrescricaoBase {...props} cat={{ apresentacoes, familias, esquemas: esquemasPara(peso), avisos: avisos(peso),
    sub: "Clique no medicamento e no esquema. Doses do PCDT; um só medicamento modificador do curso da doença por vez." }} />;
}
