import * as xrpl from "xrpl";
import * as dotenv from "dotenv";
import { enableRippling } from "./utils";

dotenv.config();

const issuerSeed = process.env.RECEIVER_SEED || "";

const client = new xrpl.Client("wss://s.altnet.rippletest.net:51233");

const main = async () => {
    console.log("Connecting...");
    await client.connect();

    const issuer = xrpl.Wallet.fromSeed(issuerSeed);
    console.log("Issuer address:", issuer.address);

    console.log("Enabling rippling for issuer...");
    await enableRippling({ wallet: issuer, client });

    console.log("Rippling enabled.");

    await client.disconnect();
    console.log("Done.");
};

main();
