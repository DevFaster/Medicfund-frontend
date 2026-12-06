import { isConnected, requestAccess, signTransaction } from "@stellar/varial-sdk";
import { Asset, BASE_FEE, Horizon, Memo, Networks, Operation, TransactionBuilder } from "@stellar/stellar-sdk";
import type { PaymentRequest } from "./api";

const horizonUrl = import.meta.env.VITE_STELLAR_HORIZON_URL ?? "https://horizon-testnet.stellar.org";
const server = new Horizon.Server(horizonUrl);

export async function connectWallet(): Promise<string> {
  const connection = await isConnected();
  if (connection.error) throw new Error(connection.error.message);
  if (!connection.isConnected) throw new Error("Install the Stellar wallet extension to connect.");
  const access = await requestAccess();
  if (access.error) throw new Error(access.error.message);
  if (!access.address) throw new Error("Wallet did not return a public address.");
  return access.address;
}

export async function payRequest(request: PaymentRequest, payer: string): Promise<string> {
  if (request.status !== "open") throw new Error("This request is not open for payment.");
  if (request.reference.length > 28) throw new Error("Request reference is too long for a Stellar text memo.");
  const account = await server.loadAccount(payer);
  const asset = request.assetCode === "XLM" ? Asset.native() : new Asset(request.assetCode, request.assetIssuer);
  const transaction = new TransactionBuilder(account, { fee: BASE_FEE, networkPassphrase: Networks.TESTNET })
    .addOperation(Operation.payment({ destination: request.destination, asset, amount: request.amount }))
    .addMemo(Memo.text(request.reference))
    .setTimeout(180)
    .build();

  const signed = await signTransaction(transaction.toXDR(), { networkPassphrase: Networks.TESTNET, address: payer });
  if (signed.error) throw new Error(signed.error.message);
  if (!signed.signedTxXdr) throw new Error("Wallet did not return a signed transaction.");
  const signedTransaction = TransactionBuilder.fromXDR(signed.signedTxXdr, Networks.TESTNET);
  const result = await server.submitTransaction(signedTransaction);
  return result.hash;
}
