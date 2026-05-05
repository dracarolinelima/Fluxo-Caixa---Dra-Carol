import { useState, useEffect, useCallback } from “react”;

const STORAGE_KEY = “caroline_caixa_v3”;
const META_MES = 39720;
const MOACYR = 5280;

const CONTAS = [
// 🔴 MÁXIMA PRIORIDADE
{ id: “darf1”, nome: “DARF eSocial 1 (vencido)”, valor: 5757.64, vence: “2026-05-04”, prioridade: 1, tag: “fiscal”, obs: “✅ Incluído no parcelamento” },
{ id: “darf2”, nome: “DARF eSocial 2 (vencido)”, valor: 3472.05, vence: “2026-05-04”, prioridade: 1, tag: “fiscal”, obs: “✅ Incluído no parcelamento” },
{ id: “esocial_p1”, nome: “eSocial Edi — parcela 1/12”, valor: 594, vence: “2026-05-08”, prioridade: 1, tag: “fiscal”, obs: “✅ Parcelado hoje” },
{ id: “edi_sal”, nome: “Salário Edi”, valor: 3000, vence: “2026-05-07”, prioridade: 1, tag: “pessoal”, obs: “5º dia útil” },
{ id: “itau_black”, nome: “Cartão Itaú Black”, valor: 13600, vence: “2026-05-09”, prioridade: 1, tag: “cartão”, obs: “Negociar parcelamento urgente” },
{ id: “light”, nome: “Light energia”, valor: 800, vence: “2026-05-08”, prioridade: 1, tag: “casa”, obs: “” },
{ id: “ipanema”, nome: “Sala Ipanema”, valor: 1800, vence: “2026-05-05”, prioridade: 1, tag: “consultório”, obs: “” },
{ id: “barra_sub”, nome: “Sublocação Barra”, valor: 1829.69, vence: “2026-05-05”, prioridade: 1, tag: “consultório”, obs: “✅ PAGO HOJE” },

// 🟡 IMPORTANTE
{ id: “bradesco”, nome: “Bradesco (abr+mai em aberto)”, valor: 4024.90, vence: “2026-05-13”, prioridade: 1, tag: “saúde”, obs: “Abril não pago — sem juros ainda” },
{ id: “keliane”, nome: “Faxineira Keliane”, valor: 517, vence: “2026-05-10”, prioridade: 2, tag: “casa”, obs: “” },
{ id: “amigo”, nome: “Amigo App”, valor: 1056, vence: “2026-05-05”, prioridade: 2, tag: “sistema”, obs: “Atrasado” },
{ id: “moigami”, nome: “Moigami CRM”, valor: 898, vence: “2026-05-05”, prioridade: 2, tag: “sistema”, obs: “Atrasado” },
{ id: “personal_pai”, nome: “Personal do pai (Marla)”, valor: 480, vence: “2026-05-15”, prioridade: 2, tag: “família”, obs: “” },
{ id: “darf_edi”, nome: “DARF Edi maio”, valor: 1089, vence: “2026-05-19”, prioridade: 2, tag: “fiscal”, obs: “” },
{ id: “juridico”, nome: “Assessoria Jurídica”, valor: 605, vence: “2026-05-25”, prioridade: 2, tag: “admin”, obs: “” },
{ id: “etico”, nome: “Ético Contabilidade”, valor: 170, vence: “2026-05-05”, prioridade: 2, tag: “admin”, obs: “” },
{ id: “consorcio”, nome: “Consórcio”, valor: 1253, vence: “2026-05-10”, prioridade: 2, tag: “financeiro”, obs: “” },
{ id: “itau_azul”, nome: “Itaú Azul (renegociar)”, valor: 13789.95, vence: “2026-05-20”, prioridade: 2, tag: “dívida”, obs: “Quitar por R$ 8.116 (desconto R$ 5.673) — quando Moacyr” },
{ id: “santander”, nome: “Santander rotativo”, valor: 5845.17, vence: “2026-05-15”, prioridade: 2, tag: “dívida”, obs: “Parcelar 47x R$ 141 OU quitar com Moacyr” },
{ id: “fgts_edi”, nome: “FGTS Edi — parcelar amanhã”, valor: 2033, vence: “2026-05-10”, prioridade: 2, tag: “fiscal”, obs: “fgtsdigital.sistema.gov.br” },
{ id: “barra_alug”, nome: “Sala Barra aluguel”, valor: 1800, vence: “2026-05-30”, prioridade: 2, tag: “consultório”, obs: “” },
{ id: “barra_cond”, nome: “Barra cond+água+taxas”, valor: 1869, vence: “2026-05-30”, prioridade: 2, tag: “consultório”, obs: “” },
{ id: “prevent”, nome: “Prevent Senior (abr+mai)”, valor: 1402.40, vence: “2026-05-30”, prioridade: 2, tag: “família”, obs: “Abril não pago — sem juros ainda” },
{ id: “psicologa”, nome: “Psicóloga”, valor: 1000, vence: “2026-05-01”, prioridade: 2, tag: “pessoal”, obs: “Pagar quando Moacyr entrar” },

// 🟠 PODE ESPERAR
{ id: “carne_fev”, nome: “Carnê Leão Fev/26”, valor: 810.86, vence: “2026-05-31”, prioridade: 3, tag: “fiscal”, obs: “Quitar quando Moacyr entrar” },
{ id: “carne_mar”, nome: “Carnê Leão Mar/26”, valor: 7394.02, vence: “2026-05-31”, prioridade: 3, tag: “fiscal”, obs: “Parcelar no e-CAC — ainda não feito” },
{ id: “parcel1”, nome: “Parcelamento Receita 1”, valor: 355.70, vence: “2026-05-29”, prioridade: 3, tag: “fiscal”, obs: “Em andamento” },
{ id: “parcel2”, nome: “Parcelamento Receita 2”, valor: 425.46, vence: “2026-05-29”, prioridade: 3, tag: “fiscal”, obs: “Em andamento” },
{ id: “parcel3”, nome: “Parcelamento Receita 3”, valor: 264.20, vence: “2026-05-29”, prioridade: 3, tag: “fiscal”, obs: “Em andamento” },
];

const TAG_COLORS = {
fiscal:”#f85149”, cartão:”#f85149”, dívida:”#f85149”,
consultório:”#58a6ff”, sistema:”#58a6ff”, marketing:”#58a6ff”, admin:”#58a6ff”,
saúde:”#3fb950”, pessoal:”#3fb950”, família:”#3fb950”,
casa:”#d29922”, financeiro:”#d29922”,
};

const PRIO_LABEL = { 1:“🔴 Máxima”, 2:“🟡 Importante”, 3:“🟠 Pode esperar” };

const PARCELAMENTOS = [
{ nome:“Parcelamento Receita 1”, parcela:355.70, restam:53 },
{ nome:“Parcelamento Receita 2”, parcela:425.46, restam:41 },
{ nome:“Parcelamento Receita 3”, parcela:264.20, restam:34 },
{ nome:“eSocial Edi (parcelado hoje)”, parcela:594, restam:12 },
];

const RESUMO = [
{ ok:true, txt:“Barra paga — R$ 1.829,69” },
{ ok:true, txt:“eSocial Edi parcelado — 12x de R$ 594 (1ª parcela 08/05)” },
{ ok:true, txt:“Pró-labore criado — Nubank Caixinha Turbo (já tem R$ 700)” },
{ ok:true, txt:“Caxias novo: Clínica Daiane Dias, quarta 8h–20h, R$ 2.000/mês” },
{ ok:false, txt:“FGTS Edi — parcelar amanhã em fgtsdigital.sistema.gov.br” },
{ ok:false, txt:“DARFs eSocial vencidos — pagar assim que puder” },
{ ok:false, txt:“Carnê Leão Mar/26 — parcelar no e-CAC” },
{ ok:false, txt:“Santander R$ 5.845 — parcelar 47x R$ 141 ou quitar c/ Moacyr” },
{ ok:false, txt:“Itaú Azul — quitar por R$ 8.116 (desconto R$ 5.673) c/ Moacyr” },
{ ok:false, txt:“Cartão Itaú Black R$ 13.600 — negociar parcelamento urgente” },
];

const REGRAS = [
“Pró-labore: R$ 1.000 todo dia 1 na Caixinha Turbo Nubank”,
“Máximo 4 cortesias por mês”,
“Meta = faturamento, não volume de consultas”,
“Histeroscopia só em Ipanema”,
“Caxias novo: Daiane Dias, quarta 8h–20h, R$ 2.000, sem injetáveis”,
“Perneira R$ 1.500 é sua — fica com você”,
“Santander/Itaú: quitar assim que Moacyr entrar”,
];

const fmt = (v) => v.toLocaleString(“pt-BR”, { style:“currency”, currency:“BRL” });
const fmtDate = (s) => { const d = new Date(s+“T12:00:00”); return d.toLocaleDateString(“pt-BR”); };
const today = () => new Date().toISOString().split(“T”)[0];
const defaultState = () => ({ entradas:[], sinais:[], saidas:[], contasPagas:{}, moacyrEntrou:false });

export default function App() {
const [state, setState] = useState(null);
const [tab, setTab] = useState(“painel”);
const [nE, setNE] = useState({ desc:””, valor:””, data:today(), tipo:“consulta” });
const [nS, setNS] = useState({ desc:””, valor:””, data:today() });
const [nSa, setNSa] = useState({ desc:””, valor:””, data:today() });
const [saving, setSaving] = useState(false);

useEffect(() => {
(async () => {
try { const r = await Promise.resolve({value: localStorage.getItem(STORAGE_KEY)}); setState(r?.value ? JSON.parse(r.value) : defaultState()); }
catch { setState(defaultState()); }
})();
}, []);

const save = useCallback(async (ns) => {
setSaving(true);
try { await Promise.resolve(localStorage.setItem(STORAGE_KEY, JSON.stringify(ns))); } catch {}
setTimeout(() => setSaving(false), 800);
}, []);

const update = (fn) => setState(prev => { const next = fn(prev); save(next); return next; });

if (!state) return <div style={{background:”#0d1117”,minHeight:“100vh”,display:“flex”,alignItems:“center”,justifyContent:“center”,color:”#58a6ff”,fontFamily:“monospace”}}>Carregando…</div>;

const totalE = state.entradas.reduce((s,e)=>s+e.valor,0) + (state.moacyrEntrou?MOACYR:0);
const totalS = (state.sinais||[]).reduce((s,e)=>s+e.valor,0);
const totalSa = state.saidas.reduce((s,e)=>s+e.valor,0);
const saldo = 12704.43 + totalE - totalSa;
const pct = Math.min(((totalE+totalS)/META_MES)*100,100);
const falta = Math.max(META_MES-totalE-totalS,0);
const totalContas = CONTAS.reduce((s,c)=>s+c.valor,0);
const totalPago = CONTAS.filter(c=>state.contasPagas[c.id]).reduce((s,c)=>s+c.valor,0);
const totalParc = PARCELAMENTOS.reduce((s,p)=>s+p.parcela,0);

const addE = () => { if(!nE.desc||!nE.valor)return; update(p=>({…p,entradas:[…p.entradas,{id:Date.now(),…nE,valor:parseFloat(nE.valor)}]})); setNE({desc:””,valor:””,data:today(),tipo:“consulta”}); };
const addS = () => { if(!nS.desc||!nS.valor)return; update(p=>({…p,sinais:[…(p.sinais||[]),{id:Date.now(),…nS,valor:parseFloat(nS.valor)}]})); setNS({desc:””,valor:””,data:today()}); };
const addSa = () => { if(!nSa.desc||!nSa.valor)return; update(p=>({…p,saidas:[…p.saidas,{id:Date.now(),…nSa,valor:parseFloat(nSa.valor)}]})); setNSa({desc:””,valor:””,data:today()}); };
const convSinal = (id) => { const sinal=(state.sinais||[]).find(s=>s.id===id); if(!sinal)return; update(p=>({…p,sinais:(p.sinais||[]).filter(s=>s.id!==id),entradas:[…p.entradas,{…sinal,tipo:“convertido”,desc:`[✓] ${sinal.desc}`}]})); };
const togglePago = (id) => update(p=>({…p,contasPagas:{…p.contasPagas,[id]:!p.contasPagas[id]}}));
const delE = (id) => update(p=>({…p,entradas:p.entradas.filter(e=>e.id!==id)}));
const delS = (id) => update(p=>({…p,sinais:(p.sinais||[]).filter(e=>e.id!==id)}));
const delSa = (id) => update(p=>({…p,saidas:p.saidas.filter(e=>e.id!==id)}));

const st = {
app:{background:”#0d1117”,minHeight:“100vh”,fontFamily:”‘DM Sans’,system-ui,sans-serif”,color:”#e6edf3”,paddingBottom:40},
hdr:{background:“linear-gradient(135deg,#161b22 0%,#0d1117 100%)”,borderBottom:“1px solid #21262d”,padding:“20px 20px 0”},
tabs:{display:“flex”,gap:0,marginTop:8,overflowX:“auto”},
tab:(a)=>({padding:“10px 11px”,fontSize:11,fontWeight:600,cursor:“pointer”,border:“none”,background:“transparent”,color:a?”#58a6ff”:”#8b949e”,borderBottom:a?“2px solid #58a6ff”:“2px solid transparent”,whiteSpace:“nowrap”}),
body:{padding:16},
card:{background:”#161b22”,border:“1px solid #21262d”,borderRadius:12,padding:16,marginBottom:12},
ct:{fontSize:11,fontWeight:700,color:”#8b949e”,letterSpacing:1,textTransform:“uppercase”,marginBottom:12},
g2:{display:“grid”,gridTemplateColumns:“1fr 1fr”,gap:10,marginBottom:12},
mc:{background:”#0d1117”,border:“1px solid #21262d”,borderRadius:10,padding:“12px 14px”},
inp:{width:“100%”,background:”#0d1117”,border:“1px solid #30363d”,borderRadius:8,padding:“10px 12px”,color:”#e6edf3”,fontSize:13,outline:“none”,boxSizing:“border-box”},
sel:{width:“100%”,background:”#0d1117”,border:“1px solid #30363d”,borderRadius:8,padding:“10px 12px”,color:”#e6edf3”,fontSize:13,outline:“none”,boxSizing:“border-box”},
btn:(cl)=>({background:cl,border:“none”,borderRadius:8,padding:“10px 18px”,color:”#fff”,fontWeight:700,fontSize:13,cursor:“pointer”,width:“100%”,marginTop:8}),
bsm:(cl)=>({background:cl,border:“none”,borderRadius:6,padding:“5px 10px”,color:”#fff”,fontWeight:600,fontSize:11,cursor:“pointer”}),
row:{display:“flex”,alignItems:“center”,gap:8,padding:“10px 0”,borderBottom:“1px solid #21262d”},
tag:(cl)=>({background:cl+“22”,color:cl,borderRadius:4,padding:“2px 7px”,fontSize:10,fontWeight:600}),
crow:(p)=>({display:“flex”,alignItems:“flex-start”,gap:10,padding:“12px 0”,borderBottom:“1px solid #21262d”,opacity:p?0.45:1}),
chk:(p)=>({width:22,height:22,borderRadius:6,border:`2px solid ${p?"#3fb950":"#30363d"}`,background:p?”#3fb950”:“transparent”,display:“flex”,alignItems:“center”,justifyContent:“center”,cursor:“pointer”,flexShrink:0,marginTop:2}),
lbl:{fontSize:11,color:”#8b949e”,marginBottom:4},
};

const pb = {background:”#21262d”,borderRadius:99,height:8,overflow:“hidden”,marginTop:8};
const pf = {width:`${pct}%`,height:“100%”,background:pct>=100?”#3fb950”:pct>=60?”#d29922”:”#f85149”,borderRadius:99,transition:“width 0.5s”};

return (
<div style={st.app}>
<div style={st.hdr}>
<div style={{display:“flex”,justifyContent:“space-between”,alignItems:“flex-start”,marginBottom:16}}>
<div>
<div style={{fontSize:17,fontWeight:700}}>💊 Caixa — Dra. Caroline</div>
<div style={{fontSize:11,color:”#8b949e”,marginTop:2}}>Maio 2026 · salva automático</div>
</div>
<div style={{fontSize:10,color:”#3fb950”,background:”#0d2818”,border:“1px solid #21262d”,borderRadius:20,padding:“3px 10px”,opacity:saving?1:0.5}}>
{saving?“salvando…”:“✓ salvo”}
</div>
</div>
<div style={st.tabs}>
{[[“painel”,“Painel”],[“entradas”,”+ Entrada”],[“sinais”,“🔔 Sinais”],[“saidas”,”- Saída”],[“contas”,“Contas”],[“resumo”,“Resumo”]].map(([k,l])=>(
<button key={k} style={st.tab(tab===k)} onClick={()=>setTab(k)}>{l}</button>
))}
</div>
</div>

```
  <div style={st.body}>

    {tab==="painel" && <>
      <div style={st.card}>
        <div style={st.ct}>Saldo disponível agora</div>
        <div style={{fontSize:26,fontWeight:800,color:saldo>=0?"#3fb950":"#f85149"}}>{fmt(saldo)}</div>
        <div style={{fontSize:11,color:"#8b949e",marginTop:4}}>Caixa R$ 12.704 + entradas − saídas lançadas</div>
      </div>

      <div style={st.card}>
        <div style={st.ct}>Meta consultório — maio</div>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end"}}>
          <div>
            <div style={{fontSize:24,fontWeight:800,color:"#58a6ff"}}>{fmt(totalE)}</div>
            <div style={{fontSize:11,color:"#8b949e",marginTop:2}}>confirmado · meta {fmt(META_MES)}</div>
          </div>
          <div style={{textAlign:"right"}}>
            <div style={{fontSize:20,fontWeight:800,color:"#d29922"}}>{Math.round(pct)}%</div>
            {totalS>0&&<div style={{fontSize:10,color:"#bc8cff"}}>+{fmt(totalS)} sinais</div>}
          </div>
        </div>
        <div style={pb}><div style={pf}/></div>
        {falta>0&&<div style={{fontSize:12,color:"#d29922",marginTop:8}}>Faltam {fmt(falta)} para a meta</div>}
      </div>

      <div style={{...st.card,cursor:"pointer",background:state.moacyrEntrou?"#0d2818":"#161b22",border:`1px solid ${state.moacyrEntrou?"#3fb950":"#21262d"}`}}
        onClick={()=>update(p=>({...p,moacyrEntrou:!p.moacyrEntrou}))}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={st.chk(state.moacyrEntrou)}>{state.moacyrEntrou&&<span style={{color:"#fff",fontSize:14,fontWeight:700}}>✓</span>}</div>
          <div>
            <div style={{fontSize:13,fontWeight:600}}>Moacyr entrou — R$ 5.280</div>
            <div style={{fontSize:11,color:"#8b949e"}}>Marcar quando cair → pagar Santander + Itaú Azul</div>
          </div>
        </div>
      </div>

      <div style={st.g2}>
        {[[fmt(totalE),"Entradas confirmadas","#3fb950"],[fmt(totalS),"Sinais aguardando","#bc8cff"],[fmt(totalPago),"Contas pagas","#d29922"],[fmt(totalContas-totalPago),"Em aberto","#f85149"]].map(([v,l,cl],i)=>(
          <div key={i} style={st.mc}>
            <div style={{fontSize:14,fontWeight:700,color:cl}}>{v}</div>
            <div style={{fontSize:10,color:"#8b949e",marginTop:2}}>{l}</div>
          </div>
        ))}
      </div>

      <div style={{...st.card,background:"#0d1117",border:"1px solid #d29922"}}>
        <div style={{fontSize:11,fontWeight:700,color:"#d29922",marginBottom:8}}>⚡ PRÓXIMAS AÇÕES</div>
        {[
          {txt:"Pagar eSocial parcela 1 — vence 08/05 (R$ 594)",u:true},
          {txt:"Parcelar FGTS Edi amanhã — fgtsdigital.sistema.gov.br",u:true},
          {txt:"Parcelar carnê leão mar/26 no e-CAC",u:true},
          {txt:"Quando Moacyr entrar: quitar Santander + Itaú Azul",u:false},
          {txt:"Negociar Itaú Black R$ 13.600 — dia 09",u:false},
        ].map((a,i)=>(
          <div key={i} style={{fontSize:12,color:a.u?"#f85149":"#8b949e",padding:"5px 0",borderBottom:"1px solid #21262d"}}>
            {a.u?"🔴":"🟡"} {a.txt}
          </div>
        ))}
      </div>
    </>}

    {tab==="entradas" && <>
      <div style={st.card}>
        <div style={st.ct}>Registrar entrada</div>
        <div style={{marginBottom:8}}><div style={st.lbl}>Descrição</div><input style={st.inp} placeholder="Ex: Consulta Márcia, DIU Ana..." value={nE.desc} onChange={e=>setNE(p=>({...p,desc:e.target.value}))}/></div>
        <div style={{marginBottom:8}}><div style={st.lbl}>Valor (R$)</div><input style={st.inp} type="number" placeholder="0,00" value={nE.valor} onChange={e=>setNE(p=>({...p,valor:e.target.value}))}/></div>
        <div style={st.g2}>
          <div><div style={st.lbl}>Tipo</div>
            <select style={st.sel} value={nE.tipo} onChange={e=>setNE(p=>({...p,tipo:e.target.value}))}>
              <option value="consulta">Consulta</option>
              <option value="diu_implanon">DIU / Implanon</option>
              <option value="histeroscopia">Histeroscopia</option>
              <option value="protocolo">Protocolo</option>
              <option value="trh">TRH / Sotopelle</option>
              <option value="moacyr">Moacyr</option>
              <option value="outro">Outro</option>
            </select>
          </div>
          <div><div style={st.lbl}>Data</div><input style={st.inp} type="date" value={nE.data} onChange={e=>setNE(p=>({...p,data:e.target.value}))}/></div>
        </div>
        <button style={st.btn("#3fb950")} onClick={addE}>+ Registrar entrada</button>
      </div>
      <div style={st.card}>
        <div style={st.ct}>Histórico — {fmt(totalE)}</div>
        {state.entradas.length===0&&<div style={{color:"#8b949e",fontSize:13}}>Nenhuma entrada ainda.</div>}
        {[...state.entradas].reverse().map(e=>(
          <div key={e.id} style={st.row}>
            <div style={{flex:1}}>
              <div style={{fontSize:13,fontWeight:600}}>{e.desc}</div>
              <div style={{fontSize:10,color:"#8b949e"}}>{fmtDate(e.data)} · <span style={st.tag("#3fb950")}>{e.tipo}</span></div>
            </div>
            <div style={{color:"#3fb950",fontWeight:700,fontSize:14,marginRight:8}}>+{fmt(e.valor)}</div>
            <div style={{color:"#f85149",cursor:"pointer",fontSize:16}} onClick={()=>delE(e.id)}>×</div>
          </div>
        ))}
      </div>
    </>}

    {tab==="sinais" && <>
      <div style={{...st.card,border:"1px solid #bc8cff"}}>
        <div style={{fontSize:12,color:"#bc8cff",fontWeight:700,marginBottom:4}}>🔔 Para que serve?</div>
        <div style={{fontSize:12,color:"#8b949e"}}>Registre o sinal/entrada de procedimento recebido antes do atendimento. Quando realizar, toque em ✓ para converter em entrada confirmada.</div>
      </div>
      <div style={st.card}>
        <div style={st.ct}>Registrar sinal</div>
        <div style={{marginBottom:8}}><div style={st.lbl}>Paciente + procedimento</div><input style={st.inp} placeholder="Ex: Sinal histeroscopia Ana Lima" value={nS.desc} onChange={e=>setNS(p=>({...p,desc:e.target.value}))}/></div>
        <div style={{marginBottom:8}}><div style={st.lbl}>Valor do sinal (R$)</div><input style={st.inp} type="number" placeholder="Ex: 350" value={nS.valor} onChange={e=>setNS(p=>({...p,valor:e.target.value}))}/></div>
        <div><div style={st.lbl}>Data</div><input style={st.inp} type="date" value={nS.data} onChange={e=>setNS(p=>({...p,data:e.target.value}))}/></div>
        <button style={st.btn("#bc8cff")} onClick={addS}>🔔 Registrar sinal</button>
      </div>
      <div style={st.card}>
        <div style={st.ct}>Sinais em aberto — {fmt(totalS)}</div>
        {(state.sinais||[]).length===0&&<div style={{color:"#8b949e",fontSize:13}}>Nenhum sinal registrado.</div>}
        {[...(state.sinais||[])].reverse().map(e=>(
          <div key={e.id} style={st.row}>
            <div style={{flex:1}}>
              <div style={{fontSize:13,fontWeight:600}}>{e.desc}</div>
              <div style={{fontSize:10,color:"#8b949e"}}>{fmtDate(e.data)}</div>
            </div>
            <div style={{color:"#bc8cff",fontWeight:700,fontSize:13,marginRight:8}}>{fmt(e.valor)}</div>
            <button style={{...st.bsm("#3fb950"),marginRight:6}} onClick={()=>convSinal(e.id)}>✓ virou</button>
            <div style={{color:"#f85149",cursor:"pointer",fontSize:16}} onClick={()=>delS(e.id)}>×</div>
          </div>
        ))}
      </div>
    </>}

    {tab==="saidas" && <>
      <div style={st.card}>
        <div style={st.ct}>Registrar saída avulsa</div>
        <div style={{marginBottom:8}}><div style={st.lbl}>Descrição</div><input style={st.inp} placeholder="Ex: farmácia, Uber..." value={nSa.desc} onChange={e=>setNSa(p=>({...p,desc:e.target.value}))}/></div>
        <div style={{marginBottom:8}}><div style={st.lbl}>Valor (R$)</div><input style={st.inp} type="number" placeholder="0,00" value={nSa.valor} onChange={e=>setNSa(p=>({...p,valor:e.target.value}))}/></div>
        <div><div style={st.lbl}>Data</div><input style={st.inp} type="date" value={nSa.data} onChange={e=>setNSa(p=>({...p,data:e.target.value}))}/></div>
        <button style={st.btn("#f85149")} onClick={addSa}>− Registrar saída</button>
      </div>
      <div style={st.card}>
        <div style={st.ct}>Saídas — {fmt(totalSa)}</div>
        {state.saidas.length===0&&<div style={{color:"#8b949e",fontSize:13}}>Nenhuma saída ainda.</div>}
        {[...state.saidas].reverse().map(e=>(
          <div key={e.id} style={st.row}>
            <div style={{flex:1}}>
              <div style={{fontSize:13,fontWeight:600}}>{e.desc}</div>
              <div style={{fontSize:10,color:"#8b949e"}}>{fmtDate(e.data)}</div>
            </div>
            <div style={{color:"#f85149",fontWeight:700,fontSize:14,marginRight:8}}>−{fmt(e.valor)}</div>
            <div style={{color:"#f85149",cursor:"pointer",fontSize:16}} onClick={()=>delSa(e.id)}>×</div>
          </div>
        ))}
      </div>
    </>}

    {tab==="contas" && <>
      <div style={{...st.card,background:"#0d1117",border:"1px solid #f85149"}}>
        <div style={{fontSize:12,color:"#f85149",fontWeight:700}}>⚠️ Total em aberto: {fmt(totalContas-totalPago)}</div>
        <div style={{fontSize:11,color:"#8b949e",marginTop:4}}>Toque para marcar como pago. Fica salvo.</div>
      </div>
      <div style={{...st.card,border:"1px solid #d29922"}}>
        <div style={{fontSize:11,fontWeight:700,color:"#d29922",marginBottom:8}}>📋 PARCELAMENTOS — {fmt(totalParc)}/mês</div>
        {PARCELAMENTOS.map((p,i)=>(
          <div key={i} style={{display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:"1px solid #21262d",fontSize:12}}>
            <div style={{color:"#8b949e"}}>{p.nome}</div>
            <div style={{color:"#d29922",fontWeight:700}}>{fmt(p.parcela)} · {p.restam}x</div>
          </div>
        ))}
      </div>
      {[1,2,3].map(prio=>(
        <div key={prio} style={{marginBottom:20}}>
          <div style={{fontSize:12,fontWeight:700,color:prio===1?"#f85149":prio===2?"#d29922":"#58a6ff",marginBottom:8}}>{PRIO_LABEL[prio]}</div>
          <div style={st.card}>
            {CONTAS.filter(ct=>ct.prioridade===prio).sort((a,b)=>a.vence.localeCompare(b.vence)).map(ct=>{
              const pago=!!state.contasPagas[ct.id];
              return (
                <div key={ct.id} style={st.crow(pago)}>
                  <div style={st.chk(pago)} onClick={()=>togglePago(ct.id)}>{pago&&<span style={{color:"#fff",fontSize:14,fontWeight:700}}>✓</span>}</div>
                  <div style={{flex:1}}>
                    <div style={{fontSize:13,fontWeight:600,textDecoration:pago?"line-through":"none"}}>{ct.nome}</div>
                    <div style={{display:"flex",gap:6,marginTop:4,flexWrap:"wrap",alignItems:"center"}}>
                      <span style={st.tag(TAG_COLORS[ct.tag]||"#8b949e")}>{ct.tag}</span>
                      <span style={{fontSize:10,color:"#8b949e"}}>vence {fmtDate(ct.vence)}</span>
                      {ct.obs&&<span style={{fontSize:10,color:ct.obs.startsWith("✅")?"#3fb950":"#d29922"}}>{ct.obs}</span>}
                    </div>
                  </div>
                  <div style={{fontWeight:700,fontSize:14,color:pago?"#3fb950":"#e6edf3",flexShrink:0,marginLeft:8}}>{fmt(ct.valor)}</div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </>}

    {tab==="resumo" && <>
      <div style={{...st.card,border:"1px solid #3fb950"}}>
        <div style={{fontSize:13,fontWeight:700,color:"#3fb950",marginBottom:12}}>O QUE FOI RESOLVIDO — 05/05</div>
        {RESUMO.map((r,i)=>(
          <div key={i} style={{display:"flex",gap:10,padding:"8px 0",borderBottom:"1px solid #21262d"}}>
            <div style={{fontSize:15}}>{r.ok?"✅":"⏳"}</div>
            <div style={{fontSize:13,color:r.ok?"#e6edf3":"#8b949e"}}>{r.txt}</div>
          </div>
        ))}
      </div>
      <div style={st.card}>
        <div style={{fontSize:13,fontWeight:700,color:"#d29922",marginBottom:12}}>📌 REGRAS DEFINIDAS</div>
        {REGRAS.map((r,i)=>(
          <div key={i} style={{fontSize:12,color:"#e6edf3",padding:"7px 0",borderBottom:"1px solid #21262d"}}>· {r}</div>
        ))}
      </div>
      <div style={st.card}>
        <div style={{fontSize:13,fontWeight:700,color:"#58a6ff",marginBottom:12}}>📊 PARCELAMENTOS — {fmt(totalParc)}/mês</div>
        {PARCELAMENTOS.map((p,i)=>(
          <div key={i} style={{display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:"1px solid #21262d",fontSize:12}}>
            <div style={{color:"#8b949e"}}>{p.nome}</div>
            <div style={{color:"#e6edf3",fontWeight:700}}>{fmt(p.parcela)}/mês · {p.restam}x</div>
          </div>
        ))}
        <div style={{display:"flex",justifyContent:"space-between",padding:"10px 0",fontSize:13,fontWeight:700}}>
          <div>Total mensal</div><div style={{color:"#f85149"}}>{fmt(totalParc)}/mês</div>
        </div>
      </div>
    </>}

  </div>
</div>
```

);
}
