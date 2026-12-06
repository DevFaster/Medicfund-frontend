import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Activity, ArrowDownLeft, ArrowUpRight, BadgeCheck, Bell, ChevronDown, CircleHelp, Clock3, Copy, ExternalLink, FileCheck2, Heart, HeartHandshake, LayoutDashboard, LifeBuoy, Plus, Search, ShieldCheck, Wallet, X } from "lucide-react";
import { api, type PaymentRequest, type RegistryRecord } from "./api";
import { connectWallet, payRequest } from "./stellar";

type Request = PaymentRequest & { isSample?: boolean };
type Filter = "All requests" | "Open" | "Paid";
const sampleRequests: Request[] = [
  { id: "sample-mf-2048", reference: "MF-7K2P9", providerName: "Lagos Community Clinic", category: "Essential medicines", description: "", amount: "42.00", assetCode: "USDC", assetIssuer: "", destination: "", status: "open", createdAt: "2026-12-04", dueAt: "2026-12-14", isSample: true },
  { id: "sample-mf-1902", reference: "MF-4J8D1", providerName: "Unity Family Pharmacy", category: "Maternal care", description: "", amount: "28.50", assetCode: "USDC", assetIssuer: "", destination: "", status: "paid", createdAt: "2026-12-01", dueAt: "2026-12-10", isSample: true },
  { id: "sample-mf-1774", reference: "MF-2P5M6", providerName: "Hope Diagnostics Centre", category: "Diagnostic testing", description: "", amount: "65.00", assetCode: "USDC", assetIssuer: "", destination: "", status: "open", createdAt: "2026-11-30", dueAt: "2026-12-12", isSample: true }
];

export default function App() {
  const [requests, setRequests] = useState<Request[]>(sampleRequests);
  const [filter, setFilter] = useState<Filter>("All requests");
  const [query, setQuery] = useState("");
  const [dialog, setDialog] = useState<"new" | "pay" | null>(null);
  const [selected, setSelected] = useState<Request>(sampleRequests[0]);
  const [notice, setNotice] = useState("");
  const [wallet, setWallet] = useState("");
  const [busy, setBusy] = useState(false);
  const [registry, setRegistry] = useState<RegistryRecord | null>(null);
  useEffect(() => {
    if (dialog !== "pay" || selected.isSample) { setRegistry(null); return; }
    let active = true;
    api.getRegistryRecord(selected.reference).then(value => { if (active) setRegistry(value); }).catch(() => { if (active) setRegistry(null); });
    return () => { active = false; };
  }, [dialog, selected.reference, selected.isSample]);
  useEffect(() => { api.listRequests().then(({ requests: records }) => { if (records.length) setRequests(records); }).catch(() => undefined); }, []);

  const toast = (message: string) => { setNotice(message); window.setTimeout(() => setNotice(""), 3500); };
  const filtered = useMemo(() => requests.filter(r => (filter === "All requests" || r.status === filter.toLowerCase()) && `${r.providerName} ${r.category} ${r.reference}`.toLowerCase().includes(query.toLowerCase())), [requests, filter, query]);
  const openCount = requests.filter(r => r.status === "open").length;
  const paidSum = requests.filter(r => r.status === "paid").reduce((n, r) => n + Number(r.amount), 0);
  const openSum = requests.filter(r => r.status === "open").reduce((n, r) => n + Number(r.amount), 0);

  const addRequest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    try {
      const { request } = await api.createRequest({
        providerName: String(data.get("provider")), category: String(data.get("category")),
        description: String(data.get("description") ?? ""), amount: Number(data.get("amount")).toFixed(2),
        assetCode: String(data.get("assetCode")) as "USDC" | "XLM", assetIssuer: String(data.get("assetIssuer") ?? "").trim(),
        destination: String(data.get("destination")).trim(), dueAt: String(data.get("due"))
      });
      setRequests(previous => [request, ...previous.filter(r => !r.isSample)]);
      setDialog(null); toast("Payment request saved to the MedicFund API");
    } catch (error) { toast(error instanceof Error ? error.message : "Could not save request. Is the API running?"); }
    finally { setBusy(false); }
  };

  const handleConnect = async () => {
    setBusy(true);
    try { const address = await connectWallet(); setWallet(address); toast(`Wallet connected: ${address.slice(0, 6)}…${address.slice(-4)}`); }
    catch (error) { toast(error instanceof Error ? error.message : "Could not connect wallet"); }
    finally { setBusy(false); }
  };

  const submitPayment = async () => {
    if (selected.isSample) { toast("Sample rows are illustrative. Create a request through the API to make a Testnet payment."); return; }
    setBusy(true);
    try {
      const payer = wallet || await connectWallet();
      setWallet(payer);
      const hash = await payRequest(selected, payer);
      const { request } = await api.verifyPayment(selected.id, hash);
      setRequests(previous => previous.map(r => r.id === request.id ? request : r));
      setSelected(request); setDialog(null); toast(`Verified on Stellar Testnet: ${hash.slice(0, 10)}…`);
    } catch (error) { toast(error instanceof Error ? error.message : "Payment could not be verified"); }
    finally { setBusy(false); }
  };

  const copyLink = async (request: Request) => {
    if (request.isSample) { toast("Sample rows do not have a live payment link"); return; }
    try { await navigator.clipboard.writeText(`${location.origin}/request/${request.reference}`); toast("Request link copied"); }
    catch { toast("Could not copy the link in this browser"); }
  };

  return <div className="shell">
    <aside className="sidebar">
      <a className="brand" href="#home"><span className="brand-icon"><HeartHandshake size={21}/></span><span>medic<span>fund</span></span></a>
      <button className="workspace"><span className="workspace-avatar">LC</span><span><b>Lagos Care Network</b><small>Community workspace</small></span><ChevronDown size={15}/></button>
      <div className="nav-label">WORKSPACE</div><nav><a className="nav-link active" href="#overview"><LayoutDashboard/>Overview</a><a className="nav-link" href="#requests"><FileCheck2/>Payment requests<span className="nav-count">{openCount}</span></a><a className="nav-link" href="#activity"><Activity/>Activity</a></nav>
      <div className="nav-label nav-gap">MANAGE</div><nav><a className="nav-link" href="#providers"><Heart/>Providers</a><a className="nav-link" href="#wallet"><Wallet/>Wallet & network</a></nav>
      <div className="sidebar-bottom"><div className="private-card"><span className="private-icon"><ShieldCheck size={16}/></span><b>Keep care private</b><p>Never add patient names or medical records to a payment request.</p><a href="#privacy">Privacy guide <ArrowUpRight size={13}/></a></div><a className="nav-link" href="#help"><CircleHelp/>Help center</a><a className="nav-link" href="#support"><LifeBuoy/>Contact support</a><div className="user-profile"><div className="user-avatar">AO</div><span><b>Amara Okafor</b><small>Care coordinator</small></span><button className="icon-btn" aria-label="Account"><ChevronDown size={16}/></button></div></div>
    </aside>
    <main className="main"><header className="topbar"><div className="breadcrumb">Workspace <i>/</i> <b>Overview</b></div><div className="top-actions"><span className="network"><i/> Stellar Testnet</span><button className="icon-btn bell" aria-label="Notifications"><Bell size={18}/><i/></button><button className="connect" disabled={busy} onClick={handleConnect}><Wallet size={16}/>{wallet?`${wallet.slice(0,5)}…${wallet.slice(-4)}`:"Connect wallet"}</button></div></header>
      <div className="content"><section className="welcome"><div><div className="eyebrow"><Heart size={12} fill="currentColor"/> CARE THAT MOVES FORWARD</div><h1>Good morning, Amara <span>✦</span></h1><p>Here’s how your community is helping care reach further.</p></div><button className="primary" onClick={()=>setDialog("new")}><Plus size={17}/> New payment request</button></section>{requests.some(r=>r.isSample)&&<div className="sample-notice">Sample rows are illustrative only. Create a request while the API is running before sending a Testnet payment.</div>}
        <section className="privacy-banner"><span className="privacy-mark"><ShieldCheck size={20}/></span><div><b>Your privacy comes first</b><span>Keep requests limited to payment details. Never include patient names, diagnoses, or medical documents.</span></div><a href="#privacy">Learn more <ArrowUpRight size={13}/></a></section>
        <section className="stats"><Stat title="Total requests" value={String(requests.length).padStart(2,"0")} detail="Across your workspace" badge="Live workspace" icon={<FileCheck2/>} tint="mint"/><Stat title="Care delivered" value={`${requests.length-openCount} requests`} detail="Payment confirmed" badge={`${Math.round((requests.length-openCount)/Math.max(requests.length,1)*100)}% funded`} icon={<BadgeCheck/>} tint="lilac"/><Stat title="Community support" value={`$${paidSum.toFixed(2)}`} detail="USDC/XLM on Testnet" badge="Confirmed" icon={<HeartHandshake/>} tint="peach"/><Stat title="Awaiting support" value={`$${openSum.toFixed(2)}`} detail={`${openCount} requests still open`} badge="In progress" icon={<Clock3/>} tint="blue"/></section>
        <section className="columns"><div className="panel requests" id="requests"><div className="panel-head"><div><div className="section-label">YOUR WORKSPACE</div><h2>Payment requests</h2></div><button className="link-btn" onClick={()=>setFilter("All requests")}>View all <ArrowUpRight size={14}/></button></div><div className="tools"><div className="filters">{(["All requests","Open","Paid"] as Filter[]).map(f=><button onClick={()=>setFilter(f)} className={filter===f?"chosen":""} key={f}>{f}{f==="All requests"&&<small>{requests.length}</small>}</button>)}</div><label className="search"><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search requests"/></label></div><div className="request-list">{filtered.length?filtered.map(r=><div className="request-row" key={r.id}><span className="provider-icon"><Heart size={16}/></span><div className="request-info"><div className="request-title">{r.providerName}<span className={`status ${r.status}`}>{r.status==="paid"?<BadgeCheck size={12}/>:<i/>}{r.status==="paid"?"Paid":"Open"}</span></div><div className="request-meta">{r.category}<i/>Ref {r.reference}<button onClick={()=>void copyLink(r)} aria-label="Copy request link"><Copy size={12}/></button></div></div><div className="amount"><b>${r.amount}</b><small>{r.assetCode}</small></div>{r.status==="open"?<button className="row-review" onClick={()=>{setSelected(r);setDialog("pay")}}>Review <ArrowUpRight size={14}/></button>:<button className="icon-btn receipt" onClick={()=>void copyLink(r)} aria-label="Copy receipt"><FileCheck2 size={16}/></button>}</div>):<div className="empty">No requests match your search.</div>}</div><div className="list-footer"><span>Showing <b>{filtered.length}</b> of {requests.length} requests</span><button onClick={()=>api.listRequests().then(({requests:records})=>setRequests(records)).then(()=>toast("Workspace refreshed")).catch(()=>toast("Could not reach the API"))}>Refresh <b>↻</b></button></div></div>
          <aside className="right-col"><div className="panel impact"><div className="panel-head compact"><div><div className="section-label">YOUR IMPACT</div><h2>Small acts, real care</h2></div><span className="spark">✦</span></div><div className="impact-art"><span className="orbit orbit-a"/><span className="orbit orbit-b"/><span className="heart-art"><HeartHandshake size={36}/></span><i className="dot d1"/><i className="dot d2"/><i className="dot d3"/></div><p>Every verified contribution brings someone closer to the care they need.</p><div className="impact-foot"><span><i/> {requests.length-openCount} payments confirmed</span><a href="#activity">See activity <ArrowUpRight size={13}/></a></div></div>
            <div className="panel activity" id="activity"><div className="panel-head compact"><div><div className="section-label">SAMPLE ACTIVITY</div><h2>Illustrative updates</h2></div><button className="icon-btn" aria-label="Activity options"><ChevronDown size={15}/></button></div><ActivityRow icon={<ArrowDownLeft/>} tint="green" title="Example payment" text="Unity Family Pharmacy · $28.50" date="Illustrative only"/><ActivityRow icon={<Plus/>} tint="amber" title="Example request" text="Lagos Community Clinic · $42.00" date="Illustrative only"/><ActivityRow icon={<ArrowUpRight/>} tint="blue" title="Example share" text="Hope Diagnostics Centre" date="Illustrative only"/><button className="activity-more" onClick={()=>toast("Activity history will be connected in a later step")}>View all activity <ArrowUpRight size={13}/></button></div></aside>
        </section><footer className="footer"><span>© 2026 MedicFund <i/> Built for care that reaches everyone</span><span><b className="testnet-foot"><i/> Testnet demo</b><a href="#privacy">Privacy</a><a href="#docs">Documentation <ExternalLink size={12}/></a></span></footer>
      </div>
    </main>
    {dialog==="new"&&<div className="backdrop" onMouseDown={()=>setDialog(null)}><section className="modal" onMouseDown={e=>e.stopPropagation()}><div className="modal-head"><div><div className="section-label">NEW REQUEST</div><h2>Create a care payment request</h2><p>Share only non-identifying payment information.</p></div><button className="icon-btn" onClick={()=>setDialog(null)} aria-label="Close"><X/></button></div><form onSubmit={addRequest}><label>Provider or facility<input name="provider" required maxLength={80} placeholder="e.g. Unity Community Clinic"/></label><label>Provider Stellar public address<input name="destination" required pattern="G[A-Z2-7]{55}" title="Enter a valid Stellar G... public address" placeholder="G…"/></label><div className="form-split"><label>Expense category<select name="category"><option>Essential medicines</option><option>Diagnostic testing</option><option>Maternal care</option><option>Clinic visit</option><option>Medical supplies</option></select></label><label>Amount<input name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00"/></label></div><div className="form-split"><label>Asset<select name="assetCode"><option value="USDC">USDC</option><option value="XLM">XLM</option></select></label><label>USDC issuer<input name="assetIssuer" pattern="G[A-Z2-7]{55}" placeholder="Required for USDC"/></label></div><label>Short description <small>No names or diagnoses</small><textarea name="description" maxLength={140} placeholder="What care expense will this support?"/></label><label>Due date<input name="due" type="date" required min={new Date().toISOString().slice(0,10)}/></label><div className="form-note"><ShieldCheck size={16}/> Patient information is prohibited. Provider identity and bill details are not verified by this prototype.</div><button className="primary submit" disabled={busy}><Plus size={16}/>{busy?"Saving request…":"Create request"}</button></form></section></div>}
    {dialog==="pay"&&<div className="backdrop" onMouseDown={()=>setDialog(null)}><section className="modal pay-modal" onMouseDown={e=>e.stopPropagation()}><button className="modal-x icon-btn" onClick={()=>setDialog(null)} aria-label="Close"><X/></button><span className="pay-mark"><HeartHandshake size={30}/></span><div className="section-label">SUPPORT A CARE REQUEST</div><h2>{selected.providerName}</h2><p className="pay-sub">{selected.category} · Ref {selected.reference}</p><div className="pay-amount"><span>Request amount</span><b>${selected.amount} <small>{selected.assetCode}</small></b><em><i/> Stellar Testnet</em></div><div className="wallet-line"><span>Provider wallet</span><b>{selected.destination?`${selected.destination.slice(0,6)}…${selected.destination.slice(-4)}`:"Sample only"}</b></div><div className="form-note"><CircleHelp size={16}/> Your wallet reviews and signs the exact payment. MedicFund verifies settlement through Horizon.</div><div className="form-note"><ShieldCheck size={16}/>{!registry?"Checking deployed registry…":registry.configured?registry.request?`Registry request found on Testnet (${registry.contractId.slice(0,8)}…).`:"Registry is connected; this request has not been created on chain yet.":"Registry read is not configured. Payments are currently verified through Horizon."}</div><button className="primary submit" disabled={busy||selected.isSample} onClick={submitPayment}><Wallet size={16}/>{selected.isSample?"Sample request only":busy?"Waiting for wallet / verification…":"Pay with Stellar wallet"}</button><p className="no-funds">Testnet only. Check the asset, amount, address, and memo in your wallet.</p></section></div>}
    {notice&&<div className="toast"><BadgeCheck size={16}/>{notice}</div>}
  </div>;
}

function Stat({title,value,detail,badge,icon,tint}:{title:string;value:string;detail:string;badge:string;icon:ReactNode;tint:string}){return <article className="stat-card"><div className="stat-top"><span>{title}</span><i className={`stat-icon ${tint}`}>{icon}</i></div><strong>{value}</strong><div className="stat-bottom"><span>{detail}</span><small>{badge}</small></div></article>}
function ActivityRow({icon,tint,title,text,date,verified}:{icon:ReactNode;tint:string;title:string;text:string;date:string;verified?:boolean}){return <div className="activity-row"><span className={`activity-icon ${tint}`}>{icon}</span><div><b>{title}</b><span>{text}</span><small>{date}</small></div>{verified&&<BadgeCheck className="verified" size={15}/>}</div>}
