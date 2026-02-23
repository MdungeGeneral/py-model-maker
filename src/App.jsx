import { useState, useEffect, useRef } from "react";

/* ═══════════════════════════════════════════════════════
   DESIGN TOKENS — identical palette to DAG canvas
═══════════════════════════════════════════════════════ */
const C = {
  bg:         "#0D1117",
  surface:    "#161B22",
  surfaceHi:  "#1C2333",
  surfaceMid: "#21262D",
  border:     "#30363D",
  borderMid:  "#484F58",
  text:       "#E6EDF3",
  muted:      "#8B949E",
  dim:        "#484F58",
  teal:       "#1ABC9C",
  tealDark:   "#0E6655",
  tealBg:     "#0B3D2E",
  blue:       "#3B82F6",
  blueDark:   "#1D4ED8",
  blueBg:     "#0D2340",
  purple:     "#A855F7",
  purpleBg:   "#2A1245",
  amber:      "#F59E0B",
  amberBg:    "#3D1F00",
  green:      "#22C55E",
  greenBg:    "#052E16",
  red:        "#EF4444",
  redBg:      "#3D0A0A",
  mono:       "'JetBrains Mono', 'Fira Code', monospace",
  sans:       "'IBM Plex Sans', sans-serif",
};

/* ═══════════════════════════════════════════════════════
   GLOBAL STYLES
═══════════════════════════════════════════════════════ */
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:ital,wght@0,300;0,400;0,600;0,700;1,400&family=JetBrains+Mono:wght@400;500;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: ${C.bg}; }
    ::-webkit-scrollbar { width: 5px; height: 5px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 3px; }
    ::-webkit-scrollbar-thumb:hover { background: ${C.borderMid}; }
    button { cursor: pointer; transition: opacity 0.15s, background 0.15s; }
    button:hover { opacity: 0.85; }
    @keyframes pulse-ring {
      0%   { box-shadow: 0 0 0 0 rgba(245,158,11,0.5); }
      70%  { box-shadow: 0 0 0 6px rgba(245,158,11,0); }
      100% { box-shadow: 0 0 0 0 rgba(245,158,11,0); }
    }
    @keyframes fadeIn { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:translateY(0); } }
    @keyframes shimmer {
      0%   { background-position: -400px 0; }
      100% { background-position: 400px 0; }
    }
  `}</style>
);

/* ═══════════════════════════════════════════════════════
   SHARED ATOMS
═══════════════════════════════════════════════════════ */
const Grid = () => (
  <svg style={{position:"absolute",inset:0,width:"100%",height:"100%",pointerEvents:"none",zIndex:0}} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <pattern id="dotgrid" x="0" y="0" width="28" height="28" patternUnits="userSpaceOnUse">
        <circle cx="1" cy="1" r="0.8" fill="rgba(255,255,255,0.06)"/>
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#dotgrid)"/>
  </svg>
);

const Tag = ({ children, color = C.teal, bg, size = 10 }) => (
  <span style={{
    display:"inline-flex", alignItems:"center", gap:4,
    padding:"2px 8px", borderRadius:4,
    background: bg || `${color}18`,
    border:`1px solid ${color}35`,
    fontSize:size, fontFamily:C.mono, fontWeight:700,
    color, letterSpacing:0.6, whiteSpace:"nowrap",
  }}>{children}</span>
);

const Pip = ({ status }) => {
  const m = {
    success:  [C.green,  C.greenBg,  "COMPLETE"],
    running:  [C.amber,  C.amberBg,  "RUNNING" ],
    pending:  [C.muted,  C.surfaceHi,"PENDING" ],
    failed:   [C.red,    C.redBg,    "FAILED"  ],
    approved: [C.teal,   C.tealBg,   "APPROVED"],
    draft:    [C.blue,   C.blueBg,   "DRAFT"   ],
    staged:   [C.purple, C.purpleBg, "STAGED"  ],
    blocked:  [C.red,    C.redBg,    "BLOCKED" ],
  }[status] || [C.muted, C.surfaceHi, status?.toUpperCase()];
  return <Tag color={m[0]} bg={m[1]}>{m[2]}</Tag>;
};

const Dot = ({ status, pulse }) => {
  const col = { success:C.green, running:C.amber, pending:C.muted, failed:C.red, approved:C.teal, draft:C.blue }[status] || C.muted;
  return (
    <span style={{
      display:"inline-block", width:7, height:7, borderRadius:"50%",
      background:col, flexShrink:0,
      animation: pulse ? "pulse-ring 1.8s ease-out infinite" : "none",
    }}/>
  );
};

const Card = ({ children, style, glow }) => (
  <div style={{
    background:C.surface, border:`1px solid ${glow ? glow+"40" : C.border}`,
    borderRadius:8, overflow:"hidden", position:"relative",
    boxShadow: glow ? `0 0 20px ${glow}12, 0 2px 16px rgba(0,0,0,0.4)` : "0 2px 12px rgba(0,0,0,0.3)",
    ...style,
  }}>
    {glow && <div style={{position:"absolute",top:0,left:0,right:0,height:2,background:glow,zIndex:1}}/>}
    <div style={{position:"relative",zIndex:1,height:"100%"}}>{children}</div>
  </div>
);

const Btn = ({ children, variant="ghost", color=C.teal, small, onClick }) => {
  const px = small ? "8px 12px" : "7px 15px";
  const fs = small ? 11 : 12;
  const s = {
    primary: { background:color, border:"none", color:"#000", fontWeight:700 },
    ghost:   { background:"transparent", border:`1px solid ${C.border}`, color:C.muted },
    outline: { background:`${color}14`, border:`1px solid ${color}40`, color, fontWeight:600 },
    danger:  { background:C.redBg, border:`1px solid ${C.red}40`, color:C.red, fontWeight:600 },
  }[variant];
  return (
    <button onClick={onClick} style={{padding:px,borderRadius:6,fontSize:fs,fontFamily:C.sans,...s}}>
      {children}
    </button>
  );
};

const SecHead = ({ label, count, right }) => (
  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
    <div style={{display:"flex",alignItems:"center",gap:8}}>
      <span style={{fontSize:10,fontWeight:700,color:C.muted,fontFamily:C.mono,textTransform:"uppercase",letterSpacing:1.2}}>{label}</span>
      {count !== undefined && <span style={{fontSize:10,color:C.dim,fontFamily:C.mono}}>· {count}</span>}
    </div>
    {right}
  </div>
);

const Sep = ({ my=12 }) => <div style={{height:1,background:C.border,margin:`${my}px 0`}}/>;

/* ═══════════════════════════════════════════════════════
   LAYOUT SHELL — Sidebar + Topbar
═══════════════════════════════════════════════════════ */
const NAV_ITEMS = [
  { id:"dashboard",   icon:"⬡", label:"Dashboard",        accent:C.teal   },
  { id:"explorer",    icon:"◈", label:"Model Explorer",    accent:C.blue   },
  { id:"pipeline",    icon:"⇌", label:"Pipeline Studio",   accent:C.teal   },
  { id:"runs",        icon:"◎", label:"Run Orchestrator",  accent:C.blue   },
  { id:"assumptions", icon:"◉", label:"Assumptions",       accent:C.purple },
  { id:"results",     icon:"▦", label:"Results Viewer",    accent:C.teal   },
  { id:"audit",       icon:"⧖", label:"Audit Console",     accent:C.amber  },
  { id:"admin",       icon:"⊕", label:"Admin & IAM",       accent:C.purple },
];

const Sidebar = ({ active, onNav }) => (
  <aside style={{
    width:216, flexShrink:0, background:C.surface,
    borderRight:`1px solid ${C.border}`,
    display:"flex", flexDirection:"column",
    position:"relative", overflow:"hidden",
  }}>
    <Grid/>
    <div style={{position:"relative",zIndex:1,display:"flex",flexDirection:"column",height:"100%"}}>
      {/* Logo */}
      <div style={{padding:"18px 16px 14px",borderBottom:`1px solid ${C.border}`}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{
            width:34, height:34, borderRadius:9, flexShrink:0,
            background:`linear-gradient(135deg, ${C.teal}, ${C.blue})`,
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:18, boxShadow:`0 0 16px ${C.teal}30`,
          }}>⬡</div>
          <div>
            <div style={{fontSize:14,fontWeight:700,color:C.text,fontFamily:C.sans,letterSpacing:"-0.4px",lineHeight:1.2}}>PyActuary</div>
            <div style={{fontSize:9,color:C.muted,fontFamily:C.mono,letterSpacing:0.5,marginTop:1}}>PLATFORM v0.6</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{padding:"10px 8px",flex:1,overflow:"auto"}}>
        <div style={{fontSize:9,color:C.dim,fontFamily:C.mono,letterSpacing:1.5,padding:"4px 8px 8px",textTransform:"uppercase"}}>Navigation</div>
        {NAV_ITEMS.map(item => {
          const on = active === item.id;
          return (
            <button key={item.id} onClick={() => onNav(item.id)} style={{
              display:"flex", alignItems:"center", gap:9, width:"100%",
              padding:"9px 10px", borderRadius:6, border:"none",
              background: on ? `${item.accent}1A` : "transparent",
              borderLeft: on ? `2px solid ${item.accent}` : "2px solid transparent",
              marginBottom:1,
            }}>
              <span style={{fontSize:14,color: on ? item.accent : C.dim, width:18,textAlign:"center",lineHeight:1}}>{item.icon}</span>
              <span style={{fontSize:12,fontFamily:C.sans,fontWeight: on ? 600 : 400,color: on ? C.text : C.muted}}>{item.label}</span>
              {item.id === "audit" && (
                <span style={{marginLeft:"auto",width:16,height:16,borderRadius:"50%",background:C.amberBg,border:`1px solid ${C.amber}50`,fontSize:9,color:C.amber,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:C.mono,fontWeight:700}}>3</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Env indicator */}
      <div style={{padding:"10px 14px",borderTop:`1px solid ${C.border}`,background:C.surfaceMid}}>
        <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:8}}>
          <Dot status="success" pulse/>
          <span style={{fontSize:10,fontFamily:C.mono,color:C.muted}}>PRODUCTION · Q4 2025</span>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          <div style={{
            width:26, height:26, borderRadius:"50%",
            background:`linear-gradient(135deg, ${C.tealBg}, ${C.blueBg})`,
            border:`1px solid ${C.teal}40`, flexShrink:0,
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:10, color:C.teal, fontWeight:700, fontFamily:C.mono,
          }}>JS</div>
          <div>
            <div style={{fontSize:11,fontWeight:600,color:C.text,fontFamily:C.sans,lineHeight:1.2}}>J. Smith</div>
            <div style={{fontSize:9,color:C.teal,fontFamily:C.mono}}>SENIOR ACTUARY</div>
          </div>
        </div>
      </div>
    </div>
  </aside>
);

const TopBar = ({ title, sub, right }) => (
  <div style={{
    padding:"13px 22px", borderBottom:`1px solid ${C.border}`,
    background:C.surface, display:"flex", justifyContent:"space-between",
    alignItems:"center", flexShrink:0, position:"relative", zIndex:10,
    boxShadow:`0 1px 0 ${C.border}`,
  }}>
    <div>
      <div style={{fontSize:15,fontWeight:700,color:C.text,fontFamily:C.sans,letterSpacing:"-0.3px",lineHeight:1.3}}>{title}</div>
      {sub && <div style={{fontSize:10,color:C.muted,fontFamily:C.mono,marginTop:2,letterSpacing:0.2}}>{sub}</div>}
    </div>
    {right && <div style={{display:"flex",gap:8,alignItems:"center"}}>{right}</div>}
  </div>
);

/* ═══════════════════════════════════════════════════════
   SCREEN 1 — DASHBOARD
═══════════════════════════════════════════════════════ */
const Dashboard = () => {
  const kpis = [
    { icon:"◈", label:"Active Models",     val:"12", sub:"3 running now",          color:C.blue   },
    { icon:"⇌", label:"Pipelines",         val:"8",  sub:"2 pending approval",     color:C.teal   },
    { icon:"◎", label:"Runs This Month",   val:"47", sub:"↑12% vs last month",     color:C.purple },
    { icon:"⧖", label:"Pending Sign-offs", val:"3",  sub:"Oldest: 2 days ago",     color:C.amber  },
  ];
  const runs = [
    { name:"Q4 2025 Valuation · Protection",     env:"PROD",status:"success",user:"J. Smith", t:"2h ago" },
    { name:"Q4 2025 Valuation · Annuity",        env:"PROD",status:"success",user:"J. Smith", t:"3h ago" },
    { name:"Dec SCR Stress Scenarios",           env:"VAL", status:"running",user:"A. Patel",  t:"running" },
    { name:"Nov Movement Analysis",              env:"PROD",status:"approved",user:"C. Nkosi", t:"1d ago" },
    { name:"Lapse Assumption Refresh",           env:"DEV", status:"failed",  user:"T. Wang",  t:"2d ago" },
  ];
  const cycle = [
    {s:"Policy Extract ETL",    pct:100,st:"success"},
    {s:"Protection Projection", pct:100,st:"success"},
    {s:"Annuity Projection",    pct:100,st:"success"},
    {s:"Group Aggregation",     pct:68, st:"running"},
    {s:"IFRS 17 Output",        pct:0,  st:"pending"},
    {s:"Sign-off",              pct:0,  st:"pending"},
  ];
  const envC = {PROD:C.teal,VAL:C.blue,DEV:C.purple};

  return (
    <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",animation:"fadeIn 0.25s ease"}}>
      <TopBar
        title="Dashboard"
        sub="Q4 2025 Valuation Cycle · Valuation Date: 31 Dec 2025"
        right={<>
          <Tag color={C.green} bg={C.greenBg}>● SYSTEM HEALTHY</Tag>
          <Btn variant="primary">+ New Run</Btn>
        </>}
      />
      <div style={{flex:1,overflow:"auto",padding:22,position:"relative"}}>
        <Grid/>
        <div style={{position:"relative",zIndex:1}}>
          {/* KPI strip */}
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:20}}>
            {kpis.map(k => (
              <Card key={k.label} glow={k.color}>
                <div style={{padding:"18px 20px 16px"}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
                    <span style={{fontSize:22,color:k.color,lineHeight:1}}>{k.icon}</span>
                    <span style={{fontSize:9,color:C.muted,fontFamily:C.mono,textTransform:"uppercase",letterSpacing:1.2}}>{k.label}</span>
                  </div>
                  <div style={{fontSize:38,fontWeight:700,color:C.text,fontFamily:C.mono,lineHeight:1,marginBottom:4}}>{k.val}</div>
                  <div style={{fontSize:11,color:C.muted,fontFamily:C.sans}}>{k.sub}</div>
                </div>
              </Card>
            ))}
          </div>

          <div style={{display:"grid",gridTemplateColumns:"1fr 320px",gap:14}}>
            {/* Recent runs */}
            <Card>
              <div style={{padding:18}}>
                <SecHead label="Recent Runs" count={runs.length} right={<Btn variant="ghost" small>View All →</Btn>}/>
                {runs.map((r,i) => (
                  <div key={i} style={{
                    display:"flex",alignItems:"center",gap:10,padding:"9px 0",
                    borderBottom: i<runs.length-1 ? `1px solid ${C.border}` : "none",
                  }}>
                    <Dot status={r.status} pulse={r.status==="running"}/>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:12,fontWeight:600,color:C.text,fontFamily:C.sans,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{r.name}</div>
                      <div style={{fontSize:10,color:C.muted,fontFamily:C.mono,marginTop:1}}>{r.user} · {r.t}</div>
                    </div>
                    <Tag color={envC[r.env]} size={9}>{r.env}</Tag>
                    <Pip status={r.status}/>
                  </div>
                ))}
              </div>
            </Card>

            <div style={{display:"flex",flexDirection:"column",gap:14}}>
              {/* Cycle progress */}
              <Card glow={C.teal}>
                <div style={{padding:"16px 18px"}}>
                  <SecHead label="Q4 2025 Cycle Progress"/>
                  {cycle.map((s,i) => (
                    <div key={i} style={{marginBottom:s.pct>0||i===cycle.length-1?10:8}}>
                      <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}>
                        <span style={{fontSize:11,color:s.pct===100?C.muted:C.text,fontFamily:C.sans}}>{s.s}</span>
                        <span style={{fontSize:10,fontFamily:C.mono,color:s.st==="running"?C.amber:s.pct===100?C.green:C.dim}}>{s.pct}%</span>
                      </div>
                      <div style={{height:3,background:C.surfaceHi,borderRadius:2,overflow:"hidden"}}>
                        <div style={{
                          height:"100%", width:`${s.pct}%`, borderRadius:2,
                          background:s.st==="running"?`linear-gradient(90deg,${C.amber},#FCD34D)`:s.pct===100?C.green:C.dim,
                        }}/>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Sign-offs */}
              <Card glow={C.amber}>
                <div style={{padding:"16px 18px"}}>
                  <SecHead label="Pending Sign-offs" count={3} right={<Btn variant="outline" color={C.amber} small>Review →</Btn>}/>
                  {[
                    {name:"Protection Model v2.4",role:"Senior Actuary",age:"2d"},
                    {name:"Lapse Table 2025-Q4",  role:"Reviewer",      age:"1d"},
                    {name:"RI Treaty Extract v2", role:"Data Engineer",  age:"4h"},
                  ].map((s,i) => (
                    <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:i<2?`1px solid ${C.border}`:"none"}}>
                      <div>
                        <div style={{fontSize:11,fontWeight:600,color:C.text,fontFamily:C.sans}}>{s.name}</div>
                        <div style={{fontSize:10,color:C.muted,fontFamily:C.mono}}>{s.role}</div>
                      </div>
                      <span style={{fontSize:10,color:C.amber,fontFamily:C.mono}}>{s.age}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════
   SCREEN 2 — MODEL EXPLORER
═══════════════════════════════════════════════════════ */
const ModelExplorer = () => {
  const [sel, setSel] = useState("prot_v2");
  const [exp, setExp] = useState(["life","agg"]);
  const toggle = id => setExp(e => e.includes(id)?e.filter(x=>x!==id):[...e,id]);

  const tree = [
    {id:"life",   label:"Life & Protection", children:[
      {id:"prot_v2",label:"protection_v2.py",status:"approved",sha:"a3f9c12",repo:"remote"},
      {id:"prot_v1",label:"protection_v1.py",status:"draft",   sha:"91e7b44",repo:"local"},
    ]},
    {id:"annuity",label:"Annuities", children:[
      {id:"ann_v1", label:"annuity_v1.py",   status:"approved",sha:"c72d081",repo:"remote"},
    ]},
    {id:"agg",    label:"Aggregation", children:[
      {id:"grp_agg",label:"group_agg.py",    status:"approved",sha:"f44a91c",repo:"remote"},
    ]},
  ];

  const codeLines = [
    {t:"kw",  v:"import"},{t:"pl",v:" numpy "},{t:"kw",v:"as"},{t:"pl",v:" np\n"},
    {t:"cm",  v:"# dtype declared in schema.json alongside script in Git\n"},
    {t:"kw",  v:"POLICY_DTYPE"},{t:"pl",v:" = np.dtype([\n"},
    {t:"pl",  v:"    "},{t:"st",v:"('policy_id',  'U20')"},{t:"pl",v:",  "},{t:"st",v:"('age',       'i4')"},{t:"pl",v:",\n"},
    {t:"pl",  v:"    "},{t:"st",v:"('gender',    'U1')"},{t:"pl",v:",   "},{t:"st",v:"('sum_assured','f8')"},{t:"pl",v:",\n"},
    {t:"pl",  v:"    "},{t:"st",v:"('term',      'i4')"},{t:"pl",v:",   "},{t:"st",v:"('start_date','datetime64[D]')"},{t:"pl",v:",\n"},
    {t:"pl",  v:"])\n\n"},
    {t:"kw",  v:"def"},{t:"fn",v:" project_policy"},{t:"pl",v:"(\n"},
    {t:"pl",  v:"    policies:    "},{t:"ty",v:"np.ndarray"},{t:"pl",v:",  "},{t:"cm",v:"# POLICY_DTYPE\n"},
    {t:"pl",  v:"    assumptions: "},{t:"ty",v:"dict"},{t:"pl",v:"]["},{t:"ty",v:"str"},{t:"pl",v:", "},{t:"ty",v:"np.ndarray"},{t:"pl",v:"],\n"},
    {t:"pl",  v:"    run_config:  "},{t:"ty",v:"dict"},{t:"pl",v:",\n"},
    {t:"pl",  v:") -> "},{t:"ty",v:"dict"},{t:"pl",v:":"},{t:"pl",v:"\n"},
    {t:"cm",  v:"    # Access fields by name — fully vectorised\n"},
    {t:"pl",  v:"    ages = policies"},{t:"st",v:"['age']"},{t:"pl",v:"          "},{t:"cm",v:"# (n_policies,)\n"},
    {t:"pl",  v:"    sa   = policies"},{t:"st",v:"['sum_assured']"},{t:"pl",v:"\n"},
    {t:"pl",  v:"    q_x  = assumptions"},{t:"st",v:"['q_x']"},{t:"st",v:"['qx']"},{t:"pl",v:"  "},{t:"cm",v:"# shape (121,)\n"},
    {t:"pl",  v:"    ...\n"},
    {t:"kw",  v:"    return"},{t:"pl",v:" {\n"},
    {t:"st",  v:"        'cashflows'"},{t:"pl",v:": cf,   "},{t:"st",v:"'reserves'"},{t:"pl",v:": res\n"},
    {t:"pl",  v:"    }\n"},
  ];

  const tokenColor = { kw:C.purple, fn:C.blue, ty:C.blue, st:C.teal, cm:C.dim, pl:C.muted };

  const meta = [
    ["File","protection_v2.py"],["Product","Life & Protection"],
    ["Author","J. Smith"],["SHA","a3f9c12"],
    ["Branch","main"],["Repo type","Remote"],
    ["Remote","github.com/firm/pyact"],["dtype","POLICY_DTYPE"],
  ];

  return (
    <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",animation:"fadeIn 0.25s ease"}}>
      <TopBar
        title="Model Explorer"
        sub="Git-backed model repository · 3 products · 4 models"
        right={<>
          <Btn variant="ghost">⊕ Register Model</Btn>
          <Btn variant="outline" color={C.blue}>↗ Open in Git</Btn>
        </>}
      />
      <div style={{flex:1,display:"flex",overflow:"hidden"}}>
        {/* Tree panel */}
        <div style={{width:220,borderRight:`1px solid ${C.border}`,background:C.surface,padding:14,overflow:"auto",flexShrink:0}}>
          <SecHead label="Model Tree"/>
          {tree.map(prod => (
            <div key={prod.id}>
              <button onClick={()=>toggle(prod.id)} style={{
                display:"flex",alignItems:"center",gap:6,width:"100%",
                padding:"6px 8px",background:"none",border:"none",
                color:C.muted,fontSize:11,fontFamily:C.mono,textAlign:"left",
              }}>
                <span style={{color:C.dim,fontSize:10}}>{exp.includes(prod.id)?"▾":"▸"}</span>
                <span style={{color:C.blue,marginRight:2}}>◈</span>
                {prod.label}
              </button>
              {exp.includes(prod.id) && prod.children.map(m => (
                <button key={m.id} onClick={()=>setSel(m.id)} style={{
                  display:"flex",alignItems:"center",gap:6,width:"100%",
                  padding:"7px 8px 7px 26px",background:sel===m.id?`${C.blue}18`:"none",
                  border:"none",borderLeft:sel===m.id?`2px solid ${C.blue}`:"2px solid transparent",
                  fontSize:11,fontFamily:C.mono,textAlign:"left",marginBottom:1,
                }}>
                  <span style={{color:sel===m.id?C.text:C.muted,flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{m.label}</span>
                  <span style={{fontSize:8,fontFamily:C.mono,color:m.repo==="local"?C.purple:C.tealDark,flexShrink:0}}>{m.repo==="local"?"LOCAL":"REMOTE"}</span>
                </button>
              ))}
            </div>
          ))}
        </div>

        {/* Code pane */}
        <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
          {/* Tab bar */}
          <div style={{display:"flex",alignItems:"center",padding:"0 14px",borderBottom:`1px solid ${C.border}`,background:C.surfaceMid,height:38,flexShrink:0}}>
            <div style={{display:"flex",alignItems:"center",gap:7,padding:"0 10px",borderBottom:`2px solid ${C.blue}`,height:"100%",marginRight:6}}>
              <span style={{color:C.blue,fontSize:11}}>◈</span>
              <span style={{fontSize:11,color:C.text,fontFamily:C.mono}}>protection_v2.py</span>
              <span style={{width:6,height:6,borderRadius:"50%",background:C.amber}}/>
            </div>
            <div style={{marginLeft:"auto",display:"flex",gap:6,alignItems:"center"}}>
              <Tag color={C.green} bg={C.greenBg} size={9}>SHA: a3f9c12</Tag>
              <Tag color={C.teal}  size={9}>main</Tag>
              <Pip status="approved"/>
            </div>
          </div>
          {/* Code body */}
          <div style={{flex:1,overflow:"auto",background:"#090D12",padding:"16px 20px"}}>
            <pre style={{margin:0,fontSize:12,lineHeight:1.8,fontFamily:C.mono}}>
              {codeLines.map((t,i) => (
                <span key={i} style={{color:tokenColor[t.t]||C.muted}}>{t.v}</span>
              ))}
            </pre>
          </div>
        </div>

        {/* Metadata panel */}
        <div style={{width:252,borderLeft:`1px solid ${C.border}`,background:C.surface,padding:14,overflow:"auto",flexShrink:0}}>
          <SecHead label="Metadata"/>
          {meta.map(([k,v]) => (
            <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:`1px solid ${C.border}`}}>
              <span style={{fontSize:10,color:C.muted,fontFamily:C.mono}}>{k}</span>
              <span style={{fontSize:10,color:C.text,fontFamily:C.mono,textAlign:"right",overflow:"auto",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{v}</span>
            </div>
          ))}
          <Sep my={14}/>
          <SecHead label="Outputs"/>
          {["cashflows → CASHFLOW_DTYPE","reserves  → RESERVE_DTYPE"].map(o=>(
            <div key={o} style={{fontSize:10,color:C.blue,fontFamily:C.mono,padding:"4px 8px",background:C.blueBg,borderRadius:4,marginBottom:4,borderLeft:`2px solid ${C.blue}`}}>{o}</div>
          ))}
          <Sep my={14}/>
          <div style={{display:"flex",flexDirection:"column",gap:6}}>
            <Btn variant="outline" color={C.blue}>▶ Run This Model</Btn>
            <Btn variant="ghost">⊕ New Version</Btn>
            <Btn variant="ghost">◷ Run History</Btn>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════
   SCREEN 3 — PIPELINE STUDIO
═══════════════════════════════════════════════════════ */
const PipelineStudio = () => {
  const [sel, setSel] = useState("pol");
  const pipes = [
    {id:"pol",  label:"in_force_policies.py", domain:"Policy Data",  status:"approved",conn:"Oracle DB",  dtype:"POLICY_DTYPE"},
    {id:"ri",   label:"ri_treaties.py",        domain:"Reinsurance",  status:"staged",  conn:"CSV/Excel", dtype:"TREATY_DTYPE"},
    {id:"exp",  label:"expense_load.py",       domain:"Expenses",     status:"draft",   conn:"S3 Parquet",dtype:"EXPENSE_DTYPE"},
    {id:"mort", label:"mortality_tables.py",   domain:"Assumptions",  status:"approved",conn:"PostgreSQL",dtype:"MORT_DTYPE"},
  ];
  const sp = pipes.find(p=>p.id===sel);

  const code = `import numpy as np
import pyarrow.parquet as pq
from pyactuary.connectors import OracleConnector

# Schema declared in schema.json alongside pipeline script in Git
POLICY_DTYPE = np.dtype([
    ('policy_id',    'U20'),  ('age',          'i4'),
    ('gender',       'U1'),   ('sum_assured',  'f8'),
    ('term',         'i4'),   ('start_date',   'datetime64[D]'),
    ('product_code', 'U10'),  ('ri_treaty_id', 'U10'),
])

def run_pipeline(
    source: OracleConnector,   # credentials injected by platform via Vault
    run_config: dict,
) -> dict[str, np.ndarray]:
    """
    Returns dict of named NumPy structured arrays.
    Each array validated against registered dtype schema
    before being staged as Parquet in the staging store.
    """
    val_date = run_config['valuation_date']
    rows = source.query("""
        SELECT policy_id, age, gender, sum_assured,
               term, start_date, product_code, ri_treaty_id
        FROM   in_force_policies
        WHERE  status = 'ACTIVE'
        AND    :val_date BETWEEN start_date AND end_date
    """, val_date=val_date)

    arr = np.array([
        (r.policy_id, r.age, r.gender, r.sum_assured,
         r.term, np.datetime64(r.start_date,'D'),
         r.product_code, r.ri_treaty_id)
        for r in rows
    ], dtype=POLICY_DTYPE)

    # Platform writes arr to Parquet via PyArrow bridge
    # then registers output in staging store
    return {'model_points': arr}   # 350,421 rows`;

  const schema = [
    {f:"policy_id",  dt:"U20",           nn:true},
    {f:"age",        dt:"int32",          nn:true},
    {f:"gender",     dt:"U1",            nn:true},
    {f:"sum_assured",dt:"float64",       nn:true},
    {f:"term",       dt:"int32",          nn:true},
    {f:"start_date", dt:"datetime64[D]", nn:true},
    {f:"product_code",dt:"U10",          nn:false},
    {f:"ri_treaty_id",dt:"U10",          nn:false},
  ];

  const checks = [
    {c:"dtype validation",    r:"PASS",ok:true},
    {c:"row count (350,421)", r:"PASS",ok:true},
    {c:"referential integrity",r:"PASS",ok:true},
    {c:"age range 16–120",   r:"WARN",ok:false},
    {c:"SHA-256 checksum",   r:"PASS",ok:true},
  ];

  return (
    <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",animation:"fadeIn 0.25s ease"}}>
      <TopBar
        title="Data Pipeline Studio"
        sub="ETL scripts · Parquet staging store · NumPy structured array hydration"
        right={<>
          <Btn variant="ghost">⊕ New Pipeline</Btn>
          <Btn variant="primary" color={C.teal}>▶ Run Pipeline</Btn>
        </>}
      />
      <div style={{flex:1,display:"flex",overflow:"hidden"}}>
        {/* Pipeline list */}
        <div style={{width:220,borderRight:`1px solid ${C.border}`,background:C.surface,padding:14,overflow:"auto",flexShrink:0}}>
          <SecHead label="Pipelines" count={pipes.length}/>
          {pipes.map(p => (
            <button key={p.id} onClick={()=>setSel(p.id)} style={{
              display:"block",width:"100%",padding:"11px 10px",
              background:sel===p.id?`${C.teal}14`:"none",
              border:"none",borderLeft:sel===p.id?`2px solid ${C.teal}`:"2px solid transparent",
              borderRadius:0,textAlign:"left",marginBottom:2,
            }}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                <span style={{fontSize:11,color:sel===p.id?C.text:C.muted,fontFamily:C.mono,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{p.label}</span>
                <Pip status={p.status}/>
              </div>
              <div style={{fontSize:10,color:C.dim,fontFamily:C.sans}}>{p.domain} · {p.conn}</div>
            </button>
          ))}
        </div>

        {/* Editor */}
        <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
          <div style={{display:"flex",alignItems:"center",gap:8,padding:"0 14px",borderBottom:`1px solid ${C.border}`,background:C.surfaceMid,height:38,flexShrink:0}}>
            <span style={{color:C.teal,fontSize:13}}>⇌</span>
            <span style={{fontSize:11,fontFamily:C.mono,color:C.text}}>{sp?.label}</span>
            <div style={{marginLeft:"auto",display:"flex",gap:6}}>
              <Tag color={C.teal}  size={9}>{sp?.conn}</Tag>
              <Tag color={C.blue}  size={9}>dtype: {sp?.dtype}</Tag>
            </div>
          </div>
          <div style={{flex:1,overflow:"auto",background:"#090D12",padding:"14px 20px"}}>
            <pre style={{margin:0,fontSize:11.5,lineHeight:1.75,fontFamily:C.mono,color:C.muted}}>{code}</pre>
          </div>
        </div>

        {/* Schema + validation */}
        <div style={{width:252,borderLeft:`1px solid ${C.border}`,background:C.surface,padding:14,overflow:"auto",flexShrink:0}}>
          <SecHead label="Output Schema"/>
          {schema.map(f=>(
            <div key={f.f} style={{display:"flex",alignItems:"center",gap:4,padding:"4px 0",borderBottom:`1px solid ${C.border}`}}>
              <span style={{fontSize:10,color:C.text,fontFamily:C.mono,flex:1}}>{f.f}</span>
              <span style={{fontSize:9,color:C.blue,fontFamily:C.mono}}>{f.dt}</span>
              {f.nn && <span style={{fontSize:8,color:C.red,fontFamily:C.mono}}>NN</span>}
            </div>
          ))}
          <Sep my={14}/>
          <SecHead label="Last Run Validation"/>
          {checks.map(c=>(
            <div key={c.c} style={{display:"flex",justifyContent:"space-between",padding:"5px 0",borderBottom:`1px solid ${C.border}`}}>
              <span style={{fontSize:10,color:C.muted,fontFamily:C.sans}}>{c.c}</span>
              <span style={{fontSize:10,fontFamily:C.mono,fontWeight:700,color:c.ok?C.green:C.amber}}>{c.r}</span>
            </div>
          ))}
          <Sep my={14}/>
          <div style={{padding:"8px 10px",background:C.surfaceHi,borderRadius:6,border:`1px solid ${C.border}`}}>
            <div style={{fontSize:9,color:C.muted,fontFamily:C.mono,marginBottom:4}}>HYDRATION</div>
            <div style={{fontSize:9,color:C.teal,fontFamily:C.mono,lineHeight:1.7}}>
              pq.read_table()<br/>→ .to_numpy(structured=True)<br/>→ np.ndarray(POLICY_DTYPE)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════
   SCREEN 4 — RUN ORCHESTRATOR (DAG)
═══════════════════════════════════════════════════════ */
const RunOrchestrator = () => {
  const [hov, setHov] = useState(null);
  const [progress, setProgress] = useState(68);

  useEffect(() => {
    const t = setInterval(() => setProgress(p => p >= 99 ? 40 : p + 0.3), 100);
    return () => clearInterval(t);
  }, []);

  const NC = {
    etl:    {fill:C.tealBg,   stroke:C.teal,   badge:C.teal  },
    model:  {fill:C.blueBg,   stroke:C.blue,   badge:C.blue  },
    output: {fill:C.purpleBg, stroke:C.purple, badge:C.purple},
  };
  const SC = {success:C.green, running:C.amber, pending:C.dim, failed:C.red};

  const nodes = [
    {id:"e1",type:"etl",   label:"Policy Extract",    sub:"pol_extract.py", x:44,  y:90,  status:"success"},
    {id:"e2",type:"etl",   label:"RI Treaties",       sub:"ri_treaties.py", x:44,  y:220, status:"success"},
    {id:"e3",type:"etl",   label:"Expense Tables",    sub:"expense_load.py",x:44,  y:350, status:"pending"},
    {id:"m1",type:"model", label:"Protection",        sub:"protection_v2.py",x:290,y:145, status:"running"},
    {id:"m2",type:"model", label:"Annuity",           sub:"annuity_v1.py",   x:290,y:300, status:"pending"},
    {id:"m3",type:"model", label:"Aggregation",       sub:"group_agg.py",    x:530,y:220, status:"pending"},
    {id:"o1",type:"output",label:"IFRS 17",           sub:"ifrs17.py",        x:770,y:160, status:"pending"},
    {id:"o2",type:"output",label:"Solvency II",       sub:"scr_output.py",   x:770,y:290, status:"pending"},
  ];

  const W = 180, H = 72, PX = W, PY = H/2;
  const portOut = n => ({x:n.x+W, y:n.y+PY});
  const portIn  = n => ({x:n.x,   y:n.y+PY});

  const edges = [
    {from:"e1",to:"m1",label:"model_points: POLICY_DTYPE"},
    {from:"e2",to:"m1",label:"ri_treaties: TREATY_DTYPE"},
    {from:"e1",to:"m2",label:"model_points: POLICY_DTYPE"},
    {from:"e3",to:"m2",label:"expense_tables: EXPENSE_DTYPE"},
    {from:"m1",to:"m3",label:"cashflows + reserves: CASHFLOW_DTYPE"},
    {from:"m2",to:"m3",label:"cashflows + reserves: CASHFLOW_DTYPE"},
    {from:"m3",to:"o1",label:"group_bel, ra, csm: SCALAR_DTYPE"},
    {from:"m3",to:"o2",label:"group_bel, ra: SCALAR_DTYPE"},
  ];

  return (
    <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",animation:"fadeIn 0.25s ease"}}>
      <TopBar
        title="Run Orchestrator"
        sub="Q4 2025 Valuation DAG · dag_q4_2025.json @ f91c334 · 31 Dec 2025"
        right={<>
          <Tag color={C.amber} bg={C.amberBg}>● 1 RUNNING</Tag>
          <Btn variant="ghost">Auto-layout</Btn>
          <Btn variant="ghost">Export DAG</Btn>
          <Btn variant="primary">▶ Run All</Btn>
        </>}
      />
      <div style={{flex:1,position:"relative",overflow:"hidden"}}>
        <Grid/>
        <svg width="100%" height="100%" style={{position:"absolute",inset:0}}>
          <defs>
            <marker id="arrO" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3z" fill={C.border}/></marker>
            <marker id="arrH" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3z" fill={C.teal}/></marker>
          </defs>
          {edges.map((e,i) => {
            const fn = nodes.find(n=>n.id===e.from);
            const tn = nodes.find(n=>n.id===e.to);
            if (!fn||!tn) return null;
            const p1 = portOut(fn), p2 = portIn(tn);
            const cx = (p1.x+p2.x)/2;
            const mx = (p1.x+p2.x)/2, my = (p1.y+p2.y)/2;
            const isH = hov===i;
            return (
              <g key={i} onMouseEnter={()=>setHov(i)} onMouseLeave={()=>setHov(null)}>
                <path d={`M${p1.x} ${p1.y} C${cx} ${p1.y} ${cx} ${p2.y} ${p2.x} ${p2.y}`}
                  fill="none" stroke="transparent" strokeWidth={16} style={{cursor:"pointer"}}/>
                <path d={`M${p1.x} ${p1.y} C${cx} ${p1.y} ${cx} ${p2.y} ${p2.x} ${p2.y}`}
                  fill="none" stroke={isH?C.teal:C.border} strokeWidth={isH?2:1.5}
                  strokeDasharray={isH?"none":"5 3"}
                  markerEnd={`url(#${isH?"arrH":"arrO"})`}/>
                {isH && <>
                  <rect x={mx-75} y={my-14} width={150} height={22} rx={4}
                    fill={C.surfaceHi} stroke={C.teal} strokeWidth={1}/>
                  <text x={mx} y={my+3} textAnchor="middle" fontSize={9}
                    fill={C.teal} fontFamily={C.mono}>{e.label}</text>
                </>}
              </g>
            );
          })}
          {nodes.map(n => {
            const ns = NC[n.type];
            return (
              <g key={n.id} transform={`translate(${n.x},${n.y})`} style={{cursor:"pointer"}}>
                <rect x={1} y={3} width={W} height={H} rx={8} fill="rgba(0,0,0,0.45)"/>
                <rect x={0} y={0} width={W} height={H} rx={8} fill={ns.fill} stroke={ns.stroke} strokeWidth={1}/>
                <rect x={0} y={0} width={W} height={3} rx={8} fill={ns.badge}/>
                <text x={10} y={17} fontSize={8} fontWeight={700} fill={ns.badge} fontFamily={C.mono} letterSpacing={1}>
                  {n.type.toUpperCase()}
                </text>
                <text x={10} y={36} fontSize={12} fontWeight={700} fill={C.text} fontFamily={C.sans}>{n.label}</text>
                <text x={10} y={51} fontSize={9} fill={ns.badge} fontFamily={C.mono}>{n.sub}</text>
                <circle cx={12} cy={64} r={4} fill={SC[n.status]}
                  style={n.status==="running"?{animation:"pulse-ring 1.8s ease-out infinite"}:{}}/>
                <text x={20} y={67} fontSize={9} fill={C.muted} fontFamily={C.sans}>{n.status}</text>
                {n.status==="running" && <>
                  <rect x={60} y={59} width={112} height={4} rx={2} fill={C.surfaceHi}/>
                  <rect x={60} y={59} width={112*(progress/100)} height={4} rx={2}
                    fill={`linear-gradient(90deg,${C.amber},#FCD34D)`}
                    style={{background:`linear-gradient(90deg,${C.amber},#FCD34D)`}}/>
                </>}
                <circle cx={W}  cy={PY} r={5} fill={ns.badge} opacity={0.85} stroke={C.bg} strokeWidth={1.5}/>
                <circle cx={0}  cy={PY} r={5} fill={ns.stroke} opacity={0.7} stroke={C.bg} strokeWidth={1.5}/>
              </g>
            );
          })}
        </svg>

        {/* Live progress overlay */}
        <div style={{
          position:"absolute",bottom:16,left:16,width:252,
          background:C.surface,border:`1px solid ${C.amber}40`,
          borderRadius:10,padding:14,
          boxShadow:`0 0 24px rgba(245,158,11,0.12)`,
        }}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
            <span style={{fontSize:11,fontWeight:700,color:C.amber,fontFamily:C.mono}}>● RUNNING · Protection</span>
            <span style={{fontSize:11,color:C.muted,fontFamily:C.mono}}>{Math.round(progress)}%</span>
          </div>
          <div style={{height:5,background:C.surfaceHi,borderRadius:3,overflow:"hidden",marginBottom:8}}>
            <div style={{height:"100%",width:`${progress}%`,borderRadius:3,background:`linear-gradient(90deg,${C.amber},#FCD34D)`,transition:"width 0.1s linear"}}/>
          </div>
          <div style={{display:"flex",justifyContent:"space-between"}}>
            <span style={{fontSize:10,color:C.muted,fontFamily:C.mono}}>{Math.round(350421*progress/100).toLocaleString()} / 350,421</span>
            <span style={{fontSize:10,color:C.muted,fontFamily:C.mono}}>~{Math.round((100-progress)/0.3/60)}m left</span>
          </div>
        </div>

        {/* Hover hint */}
        <div style={{position:"absolute",bottom:16,right:16,fontSize:10,color:C.dim,fontFamily:C.mono}}>
          Hover edges to inspect data payloads · Drag nodes to reposition
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════
   SCREEN 5 — ASSUMPTION MANAGER
═══════════════════════════════════════════════════════ */
const AssumptionManager = () => {
  const [sel, setSel] = useState("qx");
  const assumps = [
    {id:"qx",    label:"Mortality 2025 (S&U)",  type:"MORTALITY", status:"approved",ver:"v3.1",eff:"01 Jan 2025",dim:"2D · Age×Duration",rows:"121×15"},
    {id:"lapse", label:"Lapse Rates Q4 2025",   type:"LAPSE",     status:"approved",ver:"v2.0",eff:"01 Oct 2025",dim:"1D · Age",          rows:"121"},
    {id:"exp",   label:"Expense Loadings 2025", type:"EXPENSE",   status:"staged",  ver:"v1.3",eff:"01 Jan 2025",dim:"Structured",         rows:"48"},
    {id:"disc",  label:"Discount Curve Dec 2025",type:"INTEREST", status:"approved",ver:"v12", eff:"31 Dec 2025",dim:"1D · Term",          rows:"600"},
    {id:"stress",label:"Lapse Rates — Stress",  type:"LAPSE",     status:"draft",   ver:"v0.1",eff:"31 Dec 2025",dim:"1D · Age",          rows:"121"},
  ];
  const sa = assumps.find(a=>a.id===sel);
  const tc = {MORTALITY:C.red, LAPSE:C.amber, EXPENSE:C.teal, INTEREST:C.blue};

  const preview = [
    [16,0,"0.000412"],[16,1,"0.000390"],[16,2,"0.000381"],
    [25,0,"0.000498"],[25,1,"0.000471"],[25,2,"0.000453"],
    [45,0,"0.001820"],[45,1,"0.001754"],[45,2,"0.001698"],
    [65,0,"0.012100"],[65,1,"0.011850"],[65,2,"0.011610"],
    [80,0,"0.048200"],[80,1,"0.046900"],[80,2,"0.045700"],
  ];

  return (
    <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",animation:"fadeIn 0.25s ease"}}>
      <TopBar
        title="Assumption Manager"
        sub="Versioned rate tables · Parquet storage · NumPy structured array hydration"
        right={<>
          <Btn variant="ghost">⊕ Import Table</Btn>
          <Btn variant="outline" color={C.purple}>+ New Version</Btn>
        </>}
      />
      <div style={{flex:1,display:"flex",overflow:"hidden"}}>
        {/* List */}
        <div style={{width:256,borderRight:`1px solid ${C.border}`,background:C.surface,padding:14,overflow:"auto",flexShrink:0}}>
          <SecHead label="Assumption Sets" count={assumps.length}/>
          {assumps.map(a => {
            const c = tc[a.type]||C.muted;
            return (
              <button key={a.id} onClick={()=>setSel(a.id)} style={{
                display:"block",width:"100%",padding:"12px 10px",
                background:sel===a.id?`${C.purple}14`:"none",
                border:"none",borderLeft:sel===a.id?`2px solid ${C.purple}`:"2px solid transparent",
                cursor:"pointer",textAlign:"left",marginBottom:3,
              }}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:5}}>
                  <span style={{fontSize:12,fontWeight:600,color:sel===a.id?C.text:C.muted,fontFamily:C.sans,lineHeight:1.3}}>{a.label}</span>
                  <Pip status={a.status}/>
                </div>
                <div style={{display:"flex",gap:6,alignItems:"center"}}>
                  <Tag color={c} size={9}>{a.type}</Tag>
                  <span style={{fontSize:9,color:C.dim,fontFamily:C.mono}}>{a.ver}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Detail */}
        <div style={{flex:1,padding:20,overflow:"auto"}}>
          {sa && (
            <>
              <div style={{display:"flex",alignItems:"flex-start",gap:12,marginBottom:18}}>
                <div style={{flex:1}}>
                  <h2 style={{fontSize:18,color:C.text,fontFamily:C.sans,fontWeight:700,marginBottom:4}}>{sa.label}</h2>
                  <div style={{fontSize:11,color:C.muted,fontFamily:C.mono}}>{sa.ver} · Effective {sa.eff} · {sa.dim}</div>
                </div>
                <div style={{display:"flex",gap:8}}>
                  <Pip status={sa.status}/>
                  <Btn variant="outline" color={C.purple}>Approve</Btn>
                </div>
              </div>

              <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12,marginBottom:18}}>
                {[
                  {l:"Storage Format",v:"Apache Parquet",     c:C.teal},
                  {l:"NumPy dtype",   v:`${sa.type}_DTYPE`,    c:C.blue},
                  {l:"Dimensions",    v:sa.rows,               c:C.purple},
                ].map(m=>(
                  <Card key={m.l} glow={m.c}>
                    <div style={{padding:"12px 14px"}}>
                      <div style={{fontSize:9,color:C.muted,fontFamily:C.mono,textTransform:"uppercase",letterSpacing:1,marginBottom:6}}>{m.l}</div>
                      <div style={{fontSize:13,fontWeight:700,color:C.text,fontFamily:C.mono}}>{m.v}</div>
                    </div>
                  </Card>
                ))}
              </div>

              <Card>
                <div style={{padding:16}}>
                  <SecHead label={`Data Preview — tidy long-form Parquet → NumPy ${sa.type}_DTYPE tensor`}/>
                  <div style={{overflowX:"auto"}}>
                    <table style={{width:"100%",borderCollapse:"collapse",fontSize:11,fontFamily:C.mono}}>
                      <thead>
                        <tr>{["Age","Duration","qx (Rate)","Relative magnitude"].map(h=>(
                          <th key={h} style={{padding:"8px 12px",textAlign:"left",color:C.muted,borderBottom:`1px solid ${C.border}`,fontSize:10}}>{h}</th>
                        ))}</tr>
                      </thead>
                      <tbody>
                        {preview.map(([age,dur,rate],i)=>(
                          <tr key={i} style={{background:i%2===0?C.surfaceHi:"transparent"}}>
                            <td style={{padding:"6px 12px",color:C.text}}>{age}</td>
                            <td style={{padding:"6px 12px",color:C.text}}>{dur}</td>
                            <td style={{padding:"6px 12px",color:C.teal}}>{rate}</td>
                            <td style={{padding:"6px 12px"}}>
                              <div style={{height:6,width:`${Math.min(parseFloat(rate)/0.0482*120,160)}px`,background:C.teal,opacity:0.7,borderRadius:2,minWidth:2}}/>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div style={{marginTop:10,padding:"6px 10px",background:C.surfaceHi,borderRadius:5,border:`1px solid ${C.border}`}}>
                    <span style={{fontSize:9,color:C.dim,fontFamily:C.mono}}>
                      Hydration: pq.read_table('Mortality_v3.1.parquet') → pl.read_parquet().to_numpy(structured=True) → reshape (121, 15) tensor → rate = mortality_cube[age, duration]
                    </span>
                  </div>
                </div>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════
   SCREEN 6 — RESULTS VIEWER
═══════════════════════════════════════════════════════ */
const ResultsViewer = () => {
  const [tab, setTab] = useState("summary");
  const tabs = ["summary","movement","policy drill"];

  const summary = [
    {prod:"Protection",  bel:"284.2",  ra:"14.2", csm:"52.1",  scr:"41.2"},
    {prod:"Annuity",     bel:"1,204.7",ra:"60.2", csm:"0.0",   scr:"180.7"},
    {prod:"Group Risk",  bel:"18.4",   ra:"0.9",  csm:"7.2",   scr:"2.8"},
    {prod:"TOTAL",       bel:"1,507.3",ra:"75.3", csm:"59.3",  scr:"224.7"},
  ];

  const movement = [
    {d:"Opening Balance",     v:"+1,428.1",c:C.muted,w:100},
    {d:"New Business",        v:"+62.4",   c:C.green,w:44},
    {d:"Expected Unwind",     v:"−48.2",   c:C.blue, w:34},
    {d:"Assumption Changes",  v:"−12.7",   c:C.amber,w:9},
    {d:"Experience Variance", v:"+3.8",    c:C.teal, w:3},
    {d:"Economic Changes",    v:"+73.9",   c:C.red,  w:52},
    {d:"Closing Balance",     v:"+1,507.3",c:C.text, w:100},
  ];

  const pols = [
    ["POL-001234",52,"TERM20","£250,000","£8,420","£7,918"],
    ["POL-001891",61,"TERM20","£500,000","£31,200","£28,944"],
    ["POL-002047",55,"TERM20","£150,000","£11,300","£10,622"],
    ["POL-003118",49,"TERM20","£400,000","£22,100","£20,774"],
    ["POL-004209",67,"TERM20","£200,000","£41,800","£39,292"],
  ];

  return (
    <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",animation:"fadeIn 0.25s ease"}}>
      <TopBar
        title="Results Viewer"
        sub="Q4 2025 Valuation · RUN-20251231-047 · Approved: A. Patel · DuckDB columnar engine"
        right={<>
          <Tag color={C.green} bg={C.greenBg}>● APPROVED</Tag>
          <Btn variant="ghost">↓ Export CSV</Btn>
          <Btn variant="outline" color={C.teal}>↓ Excel / QRT</Btn>
        </>}
      />
      <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",padding:20}}>
        {/* Tabs */}
        <div style={{display:"flex",gap:0,marginBottom:18,borderBottom:`1px solid ${C.border}`,flexShrink:0}}>
          {tabs.map(t => (
            <button key={t} onClick={()=>setTab(t)} style={{
              padding:"8px 18px",background:"none",border:"none",
              borderBottom:tab===t?`2px solid ${C.teal}`:"2px solid transparent",
              color:tab===t?C.teal:C.muted,
              fontSize:12,fontFamily:C.sans,fontWeight:600,cursor:"pointer",
              textTransform:"capitalize",
            }}>{t}</button>
          ))}
          <div style={{marginLeft:"auto",display:"flex",gap:8,paddingBottom:8,alignItems:"flex-end"}}>
            <Btn variant="ghost" small>Group: Product</Btn>
            <Btn variant="ghost" small>Currency: GBP (£M)</Btn>
          </div>
        </div>

        <div style={{flex:1,overflow:"auto"}}>
          {tab==="summary" && (
            <Card>
              <table style={{width:"100%",borderCollapse:"collapse",fontSize:12,fontFamily:C.mono}}>
                <thead>
                  <tr style={{background:C.surfaceMid}}>
                    {["Product","BEL (£M)","Risk Adj. (£M)","CSM (£M)","SCR (£M)"].map(h=>(
                      <th key={h} style={{padding:"11px 16px",textAlign:h==="Product"?"left":"right",color:C.muted,borderBottom:`1px solid ${C.border}`,fontSize:10,fontWeight:700,letterSpacing:0.5}}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {summary.map((r,i)=>(
                    <tr key={i} style={{
                      background:r.prod==="TOTAL"?C.surfaceHi:i%2===0?"transparent":`${C.surfaceHi}60`,
                      borderTop:r.prod==="TOTAL"?`2px solid ${C.teal}`:"none",
                    }}>
                      <td style={{padding:"10px 16px",color:r.prod==="TOTAL"?C.teal:C.text,fontWeight:r.prod==="TOTAL"?700:400}}>{r.prod}</td>
                      {[r.bel,r.ra,r.csm,r.scr].map((v,j)=>(
                        <td key={j} style={{padding:"10px 16px",textAlign:"right",color:r.prod==="TOTAL"?C.teal:C.text,fontWeight:r.prod==="TOTAL"?700:400}}>{v}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}

          {tab==="movement" && (
            <Card style={{padding:20}}>
              <SecHead label="BEL Movement Analysis · Q3 2025 → Q4 2025 (£M)"/>
              {movement.map((m,i)=>(
                <div key={i} style={{
                  display:"flex",alignItems:"center",gap:16,padding:"10px 0",
                  borderBottom:i<movement.length-1?`1px solid ${C.border}`:`2px solid ${C.teal}`,
                }}>
                  <span style={{fontSize:12,color:C.muted,fontFamily:C.sans,width:200,flexShrink:0}}>{m.d}</span>
                  <div style={{flex:1,height:8,background:C.surfaceHi,borderRadius:4,overflow:"hidden"}}>
                    <div style={{height:"100%",width:`${m.w}%`,background:m.c,borderRadius:4,opacity:0.8}}/>
                  </div>
                  <span style={{fontSize:13,fontFamily:C.mono,fontWeight:700,color:m.c,width:90,textAlign:"right",flexShrink:0}}>£{m.v}M</span>
                </div>
              ))}
            </Card>
          )}

          {tab==="policy drill" && (
            <Card style={{padding:20}}>
              <SecHead label="Policy-Level Drill-Down · DuckDB columnar scan"/>
              <div style={{display:"flex",gap:6,marginBottom:14,flexWrap:"wrap"}}>
                {["product_code = 'TERM20'","age > 48","reserve_t0 > 8000"].map(f=>(
                  <Tag key={f} color={C.blue} size={10}>{f} ×</Tag>
                ))}
              </div>
              <div style={{overflowX:"auto"}}>
                <table style={{width:"100%",borderCollapse:"collapse",fontSize:11,fontFamily:C.mono}}>
                  <thead>
                    <tr>{["Policy ID","Age","Product","Sum Assured","Reserve t₀","BEL"].map(h=>(
                      <th key={h} style={{padding:"8px 12px",textAlign:"left",color:C.muted,borderBottom:`1px solid ${C.border}`,fontSize:10}}>{h}</th>
                    ))}</tr>
                  </thead>
                  <tbody>
                    {pols.map((r,i)=>(
                      <tr key={i} style={{background:i%2===0?C.surfaceHi:"transparent"}}>
                        {r.map((v,j)=>(
                          <td key={j} style={{padding:"7px 12px",color:j===0?C.blue:C.text}}>{v}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{marginTop:12,fontSize:10,color:C.dim,fontFamily:C.mono}}>
                5 of 12,847 filtered rows · Query time: 84ms · Source: NumPy arrays → PyArrow → Parquet → DuckDB
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════
   SCREEN 7 — AUDIT CONSOLE
═══════════════════════════════════════════════════════ */
const AuditConsole = () => {
  const [selRun, setSelRun] = useState("RUN-20251231-047");

  const events = [
    {ts:"2025-12-31 18:42",actor:"J. Smith", ev:"RUN_APPROVED",     entity:"RUN-20251231-047",   d:"Q4 2025 Valuation signed off for regulatory use",                c:C.green},
    {ts:"2025-12-31 16:12",actor:"A. Patel", ev:"ASSUMPTION_APPROVED",entity:"qx_2025_v3.1",     d:"Mortality table approved for production",                         c:C.teal},
    {ts:"2025-12-31 14:08",actor:"System",   ev:"RUN_COMPLETE",     entity:"RUN-20251231-047",   d:"Group aggregation complete — BEL £1,507.3M",                      c:C.blue},
    {ts:"2025-12-31 10:22",actor:"T. Wang",  ev:"PIPELINE_STAGED",  entity:"pol_extract_v2.0",  d:"Policy extract: 350,421 rows staged, SHA-256 verified",           c:C.teal},
    {ts:"2025-12-30 17:55",actor:"J. Smith", ev:"MODEL_COMMITTED",  entity:"protection_v2.py",  d:"SHA a3f9c12 — 'Fix q_x indexing for age > 90'",                   c:C.purple},
    {ts:"2025-12-30 11:30",actor:"C. Nkosi", ev:"RUN_INITIATED",    entity:"RUN-20251230-042",   d:"Dry run in Development environment",                              c:C.amber},
  ];

  const snapshot = [
    ["Run ID",         "RUN-20251231-047"],
    ["DAG Config SHA", "dag_q4_2025 · f91c334"],
    ["Model SHA",      "protection_v2 · a3f9c12"],
    ["Pipeline SHA",   "pol_extract · b72e091"],
    ["Assumption Set", "qx_2025_v3.1"],
    ["Valuation Date", "31 Dec 2025"],
    ["Policies",       "350,421"],
    ["Initiated By",   "J. Smith"],
    ["Approved By",    "A. Patel"],
    ["Parquet hash",   "e3b0c44...9f3d"],
  ];

  const diff = [
    {f:"protection_v2.py",chg:"+3 / −1 lines",c:C.amber},
    {f:"qx_2025_v3.1",    chg:"Assumption updated",c:C.blue},
    {f:"group_agg.py",    chg:"Unchanged",c:C.dim},
    {f:"dag_q4_2025.json",chg:"Unchanged",c:C.dim},
  ];

  return (
    <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",animation:"fadeIn 0.25s ease"}}>
      <TopBar
        title="Audit Console"
        sub="Immutable append-only event log · SHA-pinned run snapshots · Regulatory export"
        right={<>
          <Btn variant="ghost">Filter</Btn>
          <Btn variant="outline" color={C.amber}>↓ Regulatory Export</Btn>
        </>}
      />
      <div style={{flex:1,display:"flex",overflow:"hidden",padding:20,gap:14}}>
        {/* Event log */}
        <Card style={{flex:1,overflow:"auto"}}>
          <div style={{padding:18}}>
            <SecHead label="Event Log" count={events.length}
              right={<Btn variant="ghost" small>Load More</Btn>}/>
            {events.map((e,i)=>(
              <div key={i} style={{display:"flex",gap:12,padding:"11px 0",borderBottom:i<events.length-1?`1px solid ${C.border}`:"none",cursor:"pointer"}}
                onClick={()=>setSelRun(e.entity)}>
                <div style={{width:3,background:e.c,borderRadius:2,flexShrink:0}}/>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:4,alignItems:"center"}}>
                    <div style={{display:"flex",gap:8,alignItems:"center"}}>
                      <Tag color={e.c} size={9}>{e.ev}</Tag>
                      <span style={{fontSize:11,color:C.text,fontFamily:C.mono,overflow:"auto",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{e.entity}</span>
                    </div>
                    <span style={{fontSize:10,color:C.dim,fontFamily:C.mono,flexShrink:0}}>{e.ts}</span>
                  </div>
                  <div style={{fontSize:11,color:C.muted,fontFamily:C.sans}}>{e.d}</div>
                  <div style={{fontSize:10,color:C.dim,fontFamily:C.mono,marginTop:2}}>actor: {e.actor}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Right panels */}
        <div style={{width:290,display:"flex",flexDirection:"column",gap:14,overflow:"auto"}}>
          <Card glow={C.teal} style={{flexShrink:0}}>
            <div style={{padding:16}}>
              <SecHead label="Run Snapshot"/>
              <div style={{fontSize:12,fontWeight:700,color:C.text,fontFamily:C.sans,marginBottom:12}}>{selRun}</div>
              {snapshot.map(([k,v])=>(
                <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"5px 0",borderBottom:`1px solid ${C.border}`}}>
                  <span style={{fontSize:10,color:C.muted,fontFamily:C.mono}}>{k}</span>
                  <span style={{fontSize:10,color:C.text,fontFamily:C.mono,textAlign:"right",overflow:"auto",textOverflow:"ellipsis"}}>{v}</span>
                </div>
              ))}
              <div style={{marginTop:12}}>
                <Btn variant="outline" color={C.teal}>↺ Reproduce This Run</Btn>
              </div>
            </div>
          </Card>

          <Card glow={C.amber} style={{flexShrink:0}}>
            <div style={{padding:16}}>
              <SecHead label="Diff: RUN-047 vs RUN-042"/>
              {diff.map(d=>(
                <div key={d.f} style={{display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:`1px solid ${C.border}`}}>
                  <span style={{fontSize:10,fontFamily:C.mono,color:C.muted}}>{d.f}</span>
                  <span style={{fontSize:10,fontFamily:C.mono,color:d.c}}>{d.chg}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════
   SCREEN 8 — ADMIN & IAM
═══════════════════════════════════════════════════════ */
const AdminIAM = () => {
  const users = [
    {name:"J. Smith",   i:"JS",role:"SENIOR ACTUARY",env:"Production",  status:"active", repos:3, seen:"Now"},
    {name:"A. Patel",   i:"AP",role:"REVIEWER",       env:"Production",  status:"active", repos:5, seen:"1h ago"},
    {name:"T. Wang",    i:"TW",role:"DATA ENGINEER",  env:"Validation",  status:"active", repos:2, seen:"3h ago"},
    {name:"C. Nkosi",   i:"CN",role:"ACTUARY",        env:"Development", status:"active", repos:4, seen:"1d ago"},
    {name:"M. Brown",   i:"MB",role:"ADMIN",           env:"Production",  status:"active", repos:8, seen:"2d ago"},
    {name:"R. Svensson",i:"RS",role:"ACTUARY",        env:"Development", status:"pending",repos:0, seen:"—"},
  ];
  const rc = {
    "SENIOR ACTUARY":C.teal, "REVIEWER":C.blue,
    "DATA ENGINEER":C.teal,  "ACTUARY":C.purple, "ADMIN":C.red,
  };
  const repos = [
    {label:"github.com/firm/pyactuary", type:"REMOTE",auth:"SSH Key",    status:"active"},
    {label:"/srv/models/dev-local",      type:"LOCAL", auth:"Filesystem", status:"active"},
    {label:"gitlab.firm.com/act/ri",     type:"REMOTE",auth:"PAT/Vault",  status:"active"},
  ];

  return (
    <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",animation:"fadeIn 0.25s ease"}}>
      <TopBar
        title="Admin & IAM"
        sub="RBAC · SSO/OIDC · Repository connections (remote + local) · Environment controls"
        right={<>
          <Btn variant="ghost">⊕ Invite User</Btn>
          <Btn variant="outline" color={C.purple}>⟳ Sync LDAP</Btn>
        </>}
      />
      <div style={{flex:1,overflow:"auto",padding:20,display:"flex",gap:14}}>
        {/* Users table */}
        <Card style={{flex:1,overflow:"auto"}}>
          <div style={{padding:18}}>
            <SecHead label="Users" count={users.length}/>
            <table style={{width:"100%",borderCollapse:"collapse"}}>
              <thead>
                <tr>{["User","Role","Max Environment","Repos","Last Active","Status"].map(h=>(
                  <th key={h} style={{padding:"8px 12px",textAlign:"left",color:C.muted,borderBottom:`1px solid ${C.border}`,fontSize:10,fontFamily:C.mono,fontWeight:700,letterSpacing:0.8}}>{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {users.map((u,i)=>(
                  <tr key={i} style={{background:i%2===0?C.surfaceHi:"transparent"}}>
                    <td style={{padding:"10px 12px"}}>
                      <div style={{display:"flex",alignItems:"center",gap:8}}>
                        <div style={{
                          width:28,height:28,borderRadius:"50%",flexShrink:0,
                          background:`linear-gradient(135deg,${C.tealBg},${C.blueBg})`,
                          border:`1px solid ${C.border}`,
                          display:"flex",alignItems:"center",justifyContent:"center",
                          fontSize:10,color:C.teal,fontWeight:700,fontFamily:C.mono,
                        }}>{u.i}</div>
                        <span style={{fontSize:12,fontWeight:600,color:C.text,fontFamily:C.sans}}>{u.name}</span>
                      </div>
                    </td>
                    <td style={{padding:"10px 12px"}}><Tag color={rc[u.role]||C.muted} size={9}>{u.role}</Tag></td>
                    <td style={{padding:"10px 12px",fontSize:11,color:C.muted,fontFamily:C.mono}}>{u.env}</td>
                    <td style={{padding:"10px 12px",fontSize:11,color:C.text,fontFamily:C.mono}}>{u.repos}</td>
                    <td style={{padding:"10px 12px",fontSize:11,color:C.muted,fontFamily:C.mono}}>{u.seen}</td>
                    <td style={{padding:"10px 12px"}}><Pip status={u.status==="active"?"approved":"pending"}/></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Right column */}
        <div style={{width:280,display:"flex",flexDirection:"column",gap:14}}>
          <Card glow={C.purple}>
            <div style={{padding:16}}>
              <SecHead label="Repository Connections" right={<Btn variant="ghost" small>+ Connect</Btn>}/>
              {repos.map((r,i)=>(
                <div key={i} style={{padding:"9px 0",borderBottom:i<repos.length-1?`1px solid ${C.border}`:"none"}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                    <span style={{fontSize:10,fontFamily:C.mono,color:C.text,overflow:"auto",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{r.label}</span>
                    <Dot status={r.status==="active"?"success":"failed"}/>
                  </div>
                  <div style={{display:"flex",gap:6,alignItems:"center"}}>
                    <Tag color={r.type==="LOCAL"?C.purple:C.teal} size={9}>{r.type}</Tag>
                    <span style={{fontSize:9,color:C.dim,fontFamily:C.mono}}>{r.auth}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card glow={C.teal}>
            <div style={{padding:16}}>
              <SecHead label="SSO / OIDC"/>
              {[["Provider","Azure AD / OIDC"],["Status","● Connected"],["Last Sync","14 min ago"],["MFA","Required (Prod)"]].map(([k,v])=>(
                <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:`1px solid ${C.border}`}}>
                  <span style={{fontSize:10,color:C.muted,fontFamily:C.mono}}>{k}</span>
                  <span style={{fontSize:10,color:k==="Status"?C.green:C.text,fontFamily:C.mono}}>{v}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <div style={{padding:16}}>
              <SecHead label="Environment Locks"/>
              {[
                {env:"Production", locked:true,  by:"M. Brown"},
                {env:"Validation", locked:false, by:null},
                {env:"Development",locked:false, by:null},
              ].map(e=>(
                <div key={e.env} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:`1px solid ${C.border}`}}>
                  <span style={{fontSize:11,color:C.text,fontFamily:C.sans}}>{e.env}</span>
                  <div style={{display:"flex",gap:6,alignItems:"center"}}>
                    {e.locked && <span style={{fontSize:9,color:C.amber,fontFamily:C.mono}}>{e.by}</span>}
                    <Tag color={e.locked?C.amber:C.green} size={9}>{e.locked?"🔒 LOCKED":"● OPEN"}</Tag>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════
   ROOT — wire it all together
═══════════════════════════════════════════════════════ */
const SCREENS = {
  dashboard:   Dashboard,
  explorer:    ModelExplorer,
  pipeline:    PipelineStudio,
  runs:        RunOrchestrator,
  assumptions: AssumptionManager,
  results:     ResultsViewer,
  audit:       AuditConsole,
  admin:       AdminIAM,
};

export default function PyActuaryPlatform() {
  const [active, setActive] = useState("dashboard");
  const Screen = SCREENS[active];

  return (
    <div style={{display:"flex",width:"100%",height:"100vh",background:C.bg,color:C.text,fontFamily:C.sans,overflow:"hidden"}}>
      <GlobalStyles/>
      <Sidebar active={active} onNav={setActive}/>
      <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",minWidth:0}}>
        <Screen/>
      </div>
    </div>
  );
}
