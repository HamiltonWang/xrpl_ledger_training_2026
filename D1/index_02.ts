import * as xrpl from "xrpl";
import * as dotenv from "dotenv";
import { createToken } from "./createToken";
import { convertStringToHexPadded } from "./utils";

dotenv.config();

// Full tutorial with cold and hot wallet
// https://github.com/XRPLF/xrpl-dev-portal/blob/master/_code-samples/issue-a-token/js/issue-a-token.js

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

    // create Token
    await createToken({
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
