import { useEffect, useState } from "react";
import { BadgeCheck, HeartHandshake, ShieldCheck, Wallet } from "lucide-react";
import { api, type PaymentRequest } from "./api";
import { connectWallet, payRequest } from "./stellar";

export default function SharedRequestPage({ reference }: { reference: string }) {
  const [request, setRequest] = useState<PaymentRequest | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState("");
  useEffect(() => { api.getRequestByReference(reference).then(({ request: found }) => setRequest(found)).catch(e => setError(e instanceof Error ? e.message : "Could not load request")); }, [reference]);

  const pay = async () => {
    if (!request) return;
    setBusy(true); setError("");
    try {
      const payer = await connectWallet();
      const hash = await payRequest(request, payer);
      const { request: updated } = await api.verifyPayment(request.id, hash);
      setRequest(updated); setReceipt(hash);
    } catch (e) { setError(e instanceof Error ? e.message : "Payment could not be verified"); }
    finally { setBusy(false); }
  };

  return <main className="shared-page"><a className="brand" href="/"><span className="brand-icon"><HeartHandshake size={21}/></span><span>medic<span>fund</span></span></a><section className="shared-card"><span className="pay-mark"><HeartHandshake size={30}/></span><div className="section-label">MEDICFUND PAYMENT REQUEST</div><h1>{request?.providerName ?? (error ? "Request unavailable" : "Loading request…")}</h1>{request&&<><p className="pay-sub">{request.category} · Reference {request.reference}</p><div className="pay-amount"><span>Requested amount</span><b>${request.amount} <small>{request.assetCode}</small></b><em><i/> Stellar Testnet</em></div><div className="wallet-line"><span>Paying provider wallet</span><b>{request.destination.slice(0,7)}…{request.destination.slice(-5)}</b></div><div className="form-note"><ShieldCheck size={16}/> MedicFund has not verified provider identity or the medical bill. Confirm the wallet independently before paying.</div>{request.status==="paid"?<div className="paid-confirmation"><BadgeCheck size={18}/> Payment verified{request.transactionHash&&<a href={`https://stellar.expert/explorer/testnet/tx/${request.transactionHash}`} target="_blank" rel="noreferrer">View on Stellar Expert</a>}</div>:<button className="primary submit" onClick={pay} disabled={busy||request.status!=="open"}><Wallet size={16}/>{busy?"Waiting for wallet and verification…":"Pay with Stellar wallet"}</button>}</>}{error&&<p className="shared-error">{error}</p>}{receipt&&<p className="receipt-hash">Receipt: <a href={`https://stellar.expert/explorer/testnet/tx/${receipt}`} target="_blank" rel="noreferrer">{receipt.slice(0,12)}…</a></p>}<p className="no-funds">Testnet prototype. No patient medical information is collected on this page.</p></section><footer className="shared-foot">MedicFund · A privacy-conscious payment prototype</footer></main>;
}
