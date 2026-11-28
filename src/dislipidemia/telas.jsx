import { ExternalLink, CheckCircle2, Circle, MapPin } from "lucide-react";
import { Txt, Escolha, Marca, Cartao, Aviso } from "../comum.jsx";
import { CartoesIdentificacao, CartaoSolicitacao } from "../pacienteComum.jsx";
import { SolicitarExames } from "../solicitacao.jsx";
import { LinhaExame } from "../exames.jsx";
import { Prescricao as PrescricaoBase } from "../prescricao.jsx";
import { cids, apresentacoes, familias, esquemas, exames, fatoresDM, aterosclerose, quadroHF, exclusao, documentos, unidades, LINK_SESAB } from "./dados.js";
import { configSolicitacao } from "./textos.js";

/* ================= VISÃO GERAL ================= */
export function Visao({ pac, der, ir }) {
  return (
    <div className="space-y-4">
      <Cartao titulo="Documentos necessários" sub="Marcados em tempo real conforme você preenche. Toque para ir ao documento.">
        <div className="space-y-1.5">
          {documentos.map((doc) => {
            const c = der.checklist.find((x) => x.id === doc.id);
            const naoSeAplica = doc.id === "terFertil" && !der.fertil;
            return (
              <button key={doc.id} onClick={() => c?.sec && ir(c.sec)} className={"w-full flex items-start gap-2 text-left rounded-lg px-2 py-1.5 hover:bg-slate-50 " + (naoSeAplica ? "opacity-50" : "")}>
                {c?.ok ? <CheckCircle2 size={16} className="text-teal-600 shrink-0 mt-0.5" /> : <Circle size={16} className="text-slate-300 shrink-0 mt-0.5" />}
                <span className="text-sm text-slate-700">{doc.nome}{naoSeAplica ? <span className="block text-xs text-slate-400">Não se aplica a este paciente.</span> : doc.nota && <span className="block text-xs text-slate-400">{doc.nota}</span>}</span>
              </button>
            );
          })}
        </div>
        <p className="text-xs text-slate-500 mt-2 px-2">O relatório deve trazer CID-10 e as informações do formulário: presença dos critérios de inclusão e ausência dos critérios de exclusão, conforme o PCDT.</p>
      </Cartao>

      {der.contraind && <Aviso tom="rose">Há critério de exclusão marcado — o PCDT não permite a inclusão.</Aviso>}
      {der.alertas.length > 0 && <Aviso>{der.alertas.map((a) => <span key={a} className="block">{a}</span>)}</Aviso>}

      <Cartao titulo="Exames para abertura do processo">
        <div className="text-sm text-slate-700 space-y-2">
          <p><b>Todos os medicamentos:</b> CPK, tempo de protrombina, glicemia, TGO e TGP (3 meses); colesterol total e frações e triglicerídeos, TSH (6 meses); Beta-HCG para mulher com potencial gestacional (30 dias no formulário).</p>
          <p><b>Bezafibrato e fenofibrato:</b> também creatinina (3 meses).</p>
          <button onClick={() => ir("exames")} className="text-xs font-semibold text-teal-700 hover:underline">Pedir exames / registrar resultados →</button>
        </div>
      </Cartao>

      <Cartao titulo="Monitoramento e observações">
        <div className="text-sm text-slate-700 space-y-2">
          <p><b>Estatinas e fibratos:</b> TGO, TGP e CPK a cada 6 meses e sempre que a dose mudar ou houver associação com fármacos que aumentem a toxicidade. <b>Fibratos:</b> creatinina, colesterol total, HDL e triglicerídeos anualmente.</p>
          <p><b>Suspender</b> se CPK acima de 10 vezes o normal, TGO/TGP acima de 3 vezes o normal, mialgia ou nova contraindicação. Avaliar adesão às medidas não farmacológicas e causas secundárias (DM descontrolado, síndrome nefrótica, DRC, hipotireoidismo, etilismo, Cushing).</p>
          <p><b>LME:</b> renovar semestralmente. Troca de medicamento ou aumento de dose: avaliação na unidade da avaliação inicial; continuidade sem mudança, na unidade de cadastro. A unidade pede o Beta-HCG na 1ª dispensação.</p>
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
        <ExternalLink size={13} /> Página da SESAB — Dislipidemia (PCDT, fluxo de acesso, SIGTAP)
      </a>
      {pac.nome === "" && <p className="text-center text-xs text-slate-400">Comece pela aba <button className="font-semibold text-teal-700" onClick={() => ir("paciente")}>Paciente e história</button>.</p>}
    </div>
  );
}

/* lista de marcações guardada como array de booleanos */
function Marcas({ itens, valor = [], onChange, tom }) {
  return (
    <div className="space-y-1.5">
      {itens.map((t, i) => <Marca key={i} tom={tom} checked={!!valor[i]} onToggle={() => { const n = [...valor]; n[i] = !n[i]; onChange(n); }}>{t}</Marca>)}
    </div>
  );
}

/* ================= PERFIL LIPÍDICO ================= */
export function CartaoLipidios({ d, up, der }) {
  const lab = d.hist.lab, l = der.lip;
  return (
    <Cartao titulo="Perfil lipídico" sub="Em mg/dL. O LDL é calculado por Friedewald quando os triglicerídeos estão abaixo de 400.">
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-6">
        <Txt rot="Colesterol total" tipo="number" valor={lab.ct} onChange={(x) => up("hist.lab.ct", x)} />
        <Txt rot="HDL" tipo="number" valor={lab.hdl} onChange={(x) => up("hist.lab.hdl", x)} />
        <Txt rot="Triglicerídeos" tipo="number" valor={lab.tg} onChange={(x) => up("hist.lab.tg", x)} />
        <Txt rot="LDL direto (opcional)" tipo="number" valor={lab.ldl} onChange={(x) => up("hist.lab.ldl", x)} />
        <Txt className="col-span-2" rot="Data da coleta" tipo="date" valor={lab.data} onChange={(x) => up("hist.lab.data", x)} />
      </div>
      {(l.ldl != null || l.naoHDL != null) && (
        <p className="text-sm text-slate-700 mt-2">
          {l.ldl != null && <>LDL <b>{l.ldl}</b> mg/dL {l.ldlOrigem === "Friedewald" && <span className="text-xs text-slate-400">(Friedewald)</span>}</>}
          {l.naoHDL != null && <span className="ml-3">não-HDL <b>{l.naoHDL}</b> mg/dL</span>}
          {l.tgAlto400 && l.ldlOrigem !== "direto" && <span className="block text-xs text-amber-700">Triglicerídeos ≥ 400: use o colesterol não-HDL como critério (alvo 30 mg/dL acima do alvo de LDL).</span>}
        </p>
      )}
    </Cartao>
  );
}

/* ================= CRITÉRIOS DE INCLUSÃO (formulário) ================= */
export function CartaoCriterios({ pac, d, up, der }) {
  const f = d.form;
  return (
    <Cartao titulo="Critérios de inclusão (formulário)" sub="Hipercolesterolemia ou hipertrigliceridemia associada a pelo menos um dos critérios a, b, c ou d.">
      <div className="grid sm:grid-cols-2 gap-1.5">
        <Marca checked={f.hipercol} onToggle={() => up("form.hipercol", !f.hipercol)}>Hipercolesterolemia</Marca>
        <Marca checked={f.hipertrig} onToggle={() => up("form.hipertrig", !f.hipertrig)}>Hipertrigliceridemia</Marca>
      </div>

      <span className="block text-xs font-semibold text-slate-600 mt-4 mb-1.5">a. Diabetes melito (homens &gt; 45 anos, mulheres &gt; 50 anos) com pelo menos um fator</span>
      <Marca checked={f.dm} onToggle={() => up("form.dm", !f.dm)}>Diabetes melito{der.idade && pac.sexo ? ` — paciente com ${der.idade} anos` : ""}</Marca>
      {f.dm && (
        <div className="grid sm:grid-cols-3 gap-1.5 mt-1.5 pl-5">
          {fatoresDM.map(([id, n]) => <Marca key={id} checked={!!f.fatores?.[id]} onToggle={() => up(`form.fatores.${id}`, !f.fatores?.[id])}>{n}</Marca>)}
        </div>
      )}

      <span className="block text-xs font-semibold text-slate-600 mt-4 mb-1.5">b. Escore de risco de Framingham</span>
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[14rem]"><Marca checked={f.fram} onToggle={() => up("form.fram", !f.fram)}>Superior a 10% em 10 anos</Marca></div>
        <Txt className="w-32" rot="Risco (%)" tipo="number" valor={f.framPct} onChange={(x) => up("form.framPct", x)} />
      </div>

      <span className="block text-xs font-semibold text-slate-600 mt-4 mb-1.5">c. Evidência clínica de doença aterosclerótica (qualquer uma)</span>
      <Marcas itens={aterosclerose} valor={f.ateros} onChange={(n) => up("form.ateros", n)} />

      <span className="block text-xs font-semibold text-slate-600 mt-4 mb-1.5">d. Hipercolesterolemia familiar</span>
      <Marca checked={f.hf} onToggle={() => up("form.hf", !f.hf)}>Diagnóstico definitivo de hiperlipidemia familiar (Quadro 1, mais de 8 pontos)</Marca>
      {f.hf && <QuadroHF d={d} up={up} der={der} />}
    </Cartao>
  );
}

function QuadroHF({ d, up, der }) {
  const q = d.form.quadro || {};
  return (
    <div className="mt-2 rounded-lg border border-slate-200 p-2.5">
      <div className="flex justify-between items-baseline mb-1.5">
        <span className="text-xs font-semibold text-slate-600">Quadro 1 — critérios da OMS</span>
        <span className={"text-sm font-bold " + (der.hf.total > 8 ? "text-teal-700" : "text-amber-700")}>{der.hf.total} pontos · {der.hf.classe}</span>
      </div>
      <div className="space-y-1">
        {quadroHF.map((it, i) => it.sec
          ? <div key={i} className="text-[11px] uppercase tracking-wide text-slate-400 font-semibold pt-1.5">{it.sec}</div>
          : <Marca key={it.id} checked={!!q[it.id]} onToggle={() => up(`form.quadro.${it.id}`, !q[it.id])}><span className="flex-1">{it.txt}</span> <b className="ml-2">{it.pts}</b></Marca>)}
      </div>
      <p className="text-[11px] text-slate-400 mt-1.5">Em cada grupo (histórico familiar, história clínica, exame físico, LDL) conta só o item de maior pontuação. Definitivo &gt; 8; provável 6–8; possível 3–5.</p>
    </div>
  );
}

/* ================= EXCLUSÃO E TRATAMENTO ================= */
export function CartaoExclusao({ pac, d, up, der }) {
  return (
    <Cartao titulo="Critérios de exclusão (PCDT)" sub="Não estão no formulário, mas o relatório deve declarar a ausência.">
      <Marcas itens={exclusao} valor={d.form.exclusao} onChange={(n) => up("form.exclusao", n)} tom="rose" />
      {pac.sexo === "F" && (
        <div className="mt-3">
          <Marca checked={d.hist.semPotencial} onToggle={() => up("hist.semPotencial", !d.hist.semPotencial)}>Sem potencial gestacional (menopausa, histerectomia ou esterilidade comprovada)</Marca>
          <p className="text-xs text-slate-500 mt-1">{der.fertil ? "Mulher com potencial gestacional: entra o Beta-HCG e o termo para mulheres em idade fértil." : "Beta-HCG e termo para idade fértil não se aplicam."}</p>
        </div>
      )}
    </Cartao>
  );
}

export function CartaoTratamento({ d, up }) {
  const h = d.hist;
  return (
    <Cartao titulo="Tratamento prévio">
      <span className="block text-xs text-slate-600 mb-1">Já usou medicamento para dislipidemia? <span className="text-rose-500">*</span></span>
      <Escolha valor={h.tratPrevio} onChange={(x) => up("hist.tratPrevio", x)} opcoes={[[true, "Sim"], [false, "Não"]]} />
      {h.tratPrevio && <Txt className="mt-2" rot="Quais?" ph="ex.: sinvastatina 40 mg/dia por 1 ano, LDL fora da meta" valor={h.tratTexto} onChange={(x) => up("hist.tratTexto", x)} />}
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
        <div className="grid gap-3">
          <Txt rot="Início da dislipidemia" ph="ex.: desde 2019 / há 5 anos" valor={h.inicio} onChange={(x) => up("hist.inicio", x)} />
          <Txt area linhas={3} rot="História e fatores de risco" ph="ex.: IAM em 2023 com angioplastia; LDL fora da meta apesar de dieta e atividade física"
            valor={h.historia} onChange={(x) => up("hist.historia", x)} />
          <Txt area linhas={2} rot="Comorbidades" valor={h.comorbidades} onChange={(x) => up("hist.comorbidades", x)} />
          <Txt area linhas={2} rot="Outros medicamentos em uso" valor={h.outrosMeds} onChange={(x) => up("hist.outrosMeds", x)} />
        </div>
      </Cartao>
      <CartaoLipidios {...props} />
      <CartaoCriterios {...props} />
      <CartaoExclusao {...props} />
      <CartaoTratamento {...props} />
    </div>
  );
}

/* ================= EXAMES ================= */
export function Exames({ pac, d, up, der, med }) {
  const set = (id) => (val) => up(`exames.${id}`, val);
  const cfg = configSolicitacao(pac, d, der);
  const obrigIds = der.exStatus.map((e) => e.id);
  const obrig = exames.filter((e) => obrigIds.includes(e.id));
  const outros = exames.filter((e) => !obrigIds.includes(e.id));
  return (
    <div className="space-y-4">
      <SolicitarExames pac={pac} med={med} solic={d.solic} setSolic={(v) => up("solic", v)} {...cfg} />
      <div className="space-y-4 print:hidden">
        <h3 className="pt-2 text-sm font-bold text-slate-700">Resultados recebidos</h3>
        <Cartao titulo="Obrigatórios para o que foi prescrito" sub={der.fams.length ? `Medicamento(s): ${der.nomesFam.join(" + ")}` : "Escolha o medicamento na prescrição para ver os exames obrigatórios."}>
          {obrig.length ? <div className="space-y-2">{obrig.map((e) => <LinhaExame key={e.id} ex={e} reg={d.exames[e.id]} set={set(e.id)} destaque />)}</div>
            : <p className="text-sm text-slate-400">Nenhum medicamento escolhido ainda.</p>}
          <p className="text-xs text-slate-500 mt-2">Os valores do perfil lipídico ficam em Paciente e história.</p>
        </Cartao>
        {outros.length > 0 && (
          <Cartao titulo="Outros">
            <div className="space-y-2">{outros.map((e) => <LinhaExame key={e.id} ex={e} reg={d.exames[e.id]} set={set(e.id)} />)}</div>
          </Cartao>
        )}
      </div>
    </div>
  );
}

/* ================= PRESCRIÇÃO ================= */
const catDlp = {
  apresentacoes, familias, esquemas,
  sub: "Clique na droga e no esquema. Doses do PCDT — ajuste conforme a meta e a tolerância.",
  avisos: (fam, der) => {
    const l = [];
    if (fam === "ator" || der.temEstatina) l.push("Atorvastatina: 10 a 80 mg/dia, dose única à noite.");
    if (fam === "beza" || fam === "feno" || der.temFibrato) l.push("Fibratos: triglicerídeos acima de 500 mg/dL sem indicação de estatina; tomar pela manhã, afastado da estatina.");
    if (der.temEstatina && der.temFibrato) l.push("Estatina + fibrato: risco aumentado de rabdomiólise.");
    if (der.fertil) l.push("Mulher com potencial gestacional: contraindicado na gestação — exige contracepção segura e o termo próprio.");
    return l.length ? <div className="mt-2 space-y-1">{l.map((x) => <p key={x} className="text-xs text-amber-700">{x}</p>)}</div> : null;
  },
};
export const Prescricao = (props) => <PrescricaoBase {...props} cat={catDlp} />;
