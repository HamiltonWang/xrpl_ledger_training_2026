import * as xrpl from "xrpl";
import * as dotenv from "dotenv";
import { createAMM } from "./createAMM";
import { enableRippling, convertStringToHexPadded } from "./utils";

dotenv.config();

const client = new xrpl.Client("wss://s.altnet.rippletest.net:51233")

const issuerSeed = process.env.ISSUER_SEED || "";
const receiverSeed = process.env.RECEIVER_SEED || "";

const issuer = xrpl.Wallet.fromSeed(issuerSeed);
const receiver = xrpl.Wallet.fromSeed(receiverSeed);

const token = "HELLOKITTY"

const main = async () => {
    console.log("lets get started...");
    await client.connect();

    console.log({
        balance1: await client.getBalances(issuer.classicAddress),
        address1: issuer.address,
        balance2: await client.getBalances(receiver.classicAddress),
        address2: receiver.address,
    });

    await enableRippling({ wallet: issuer, client });

    // create AMM
    await createAMM({
        issuer,
        receiver,
        client,
        tokenCode: convertStringToHexPadded(token),
    });

    console.log({
        balance1: await client.getBalances(issuer.classicAddress),
        address1: issuer.address,
        balance2: await client.getBalances(receiver.classicAddress),
        address2: receiver.address,
    });

    await client.disconnect();
    console.log("all done!");
};

main();
