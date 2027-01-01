/**
 * Sends the evening notifications. Run by .github/workflows/notify.yml with TZ
 * set to the user's time zone, which all date logic follows.
 *
 * The repository is public and so are its logs: print counts, never contents.
 */
import { createSign } from "node:crypto";
import { DEFAULT_SETTINGS } from "../src/lib/constants";
import { toISODate } from "../src/lib/dates";
import { translator } from "../src/lib/i18n/translate";
import { fromRecords } from "../src/lib/sync";
import { planMessages, type Message } from "./plan";

const SEND_HOUR = 21;
const SCOPES = [
  "https://www.googleapis.com/auth/datastore",
  "https://www.googleapis.com/auth/firebase.messaging",
];

interface ServiceAccount {
  project_id: string;
  client_email: string;
  private_key: string;
}

/** The subset of Firestore's REST value types these documents use. */
interface Doc {
  name: string;
  fields?: Record<string, { stringValue?: string; integerValue?: string; doubleValue?: number }>;
}

async function accessToken(account: ServiceAccount): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const encode = (v: object) => Buffer.from(JSON.stringify(v)).toString("base64url");
  const unsigned = `${encode({ alg: "RS256", typ: "JWT" })}.${encode({
    iss: account.client_email,
    scope: SCOPES.join(" "),
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  })}`;
  const signature = createSign("RSA-SHA256").update(unsigned).sign(account.private_key);
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${unsigned}.${signature.toString("base64url")}`,
    }),
  });
  if (!res.ok) throw new Error(`Google rejected the access key (HTTP ${res.status})`);
  return ((await res.json()) as { access_token: string }).access_token;
}

async function main() {
  const key = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!key) {
    console.log("::notice::FIREBASE_SERVICE_ACCOUNT isn't set up yet; nothing to do.");
    return;
  }
  const isTest = process.env.NOTIFY_TEST === "true";

  // Scheduled runs start early because GitHub often delays them. Wait out
  // what's left, and after midnight skip rather than buzz about the wrong day.
  if (!isTest) {
    const due = new Date();
    due.setHours(SEND_HOUR, 0, 0, 0);
    const wait = due.getTime() - Date.now();
    if (wait > 60 * 60 * 1000) {
      console.log("::warning::Started more than an hour away from the send time; skipped.");
      return;
    }
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
  }

  let account: ServiceAccount;
  try {
    account = JSON.parse(key) as ServiceAccount;
  } catch {
    // The parser's own message could quote part of the key.
    throw new Error("FIREBASE_SERVICE_ACCOUNT isn't valid JSON; paste the whole key file");
  }
  const headers = { Authorization: `Bearer ${await accessToken(account)}` };

  async function list(path: string, query = ""): Promise<Doc[]> {
    const out: Doc[] = [];
    let page = "";
    do {
      const res = await fetch(
        `https://firestore.googleapis.com/v1/projects/${account.project_id}` +
          `/databases/(default)/documents/${path}?pageSize=300${query}&pageToken=${page}`,
        { headers }
      );
      if (!res.ok) throw new Error(`Reading the database failed (HTTP ${res.status})`);
      const body = (await res.json()) as { documents?: Doc[]; nextPageToken?: string };
      out.push(...(body.documents ?? []));
      page = encodeURIComponent(body.nextPageToken ?? "");
    } while (page);
    return out;
  }

  async function send(token: string, { title, body, tag, ttl }: Message) {
    const res = await fetch(
      `https://fcm.googleapis.com/v1/projects/${account.project_id}/messages:send`,
      {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({
          message: {
            token,
            data: { title, body, tag },
            webpush: { headers: { TTL: String(ttl), Urgency: "high" } },
          },
        }),
      }
    );
    return res.status;
  }

  let sent = 0;
  let gone = 0;
  let failed = 0;
  // showMissing: a user document itself never exists, only its subcollections.
  for (const user of await list("users", "&showMissing=true")) {
    const path = `users/${user.name.split("/").pop()}`;
    const devices = await list(`${path}/devices`);
    if (devices.length === 0) continue;

    const records = new Map<string, unknown>();
    for (const doc of await list(`${path}/records`)) {
      const value = doc.fields?.v?.stringValue; // absent for a deletion
      const id = decodeURIComponent(doc.name.split("/").pop()!);
      if (value !== undefined) records.set(id, JSON.parse(value));
    }
    const data = fromRecords(records, DEFAULT_SETTINGS);
    const t = translator(data.settings.language ?? "en");
    const messages = isTest
      ? [{ title: t("push.testTitle"), body: t("push.testBody"), tag: "expense-toolkit-test", ttl: 600 }]
      : planMessages(data, new Date());

    for (const device of devices) {
      const token = device.fields?.token?.stringValue;
      if (!token) continue;
      for (const message of messages) {
        const status = await send(token, message);
        if (status === 200) sent++;
        else if (status === 404) gone++; // uninstalled, or notifications revoked
        else {
          failed++;
          console.log(`::warning::A notification was refused (HTTP ${status})`);
        }
      }
    }
  }
  console.log(`${toISODate(new Date())}: sent ${sent}, device gone ${gone}, failed ${failed}`);
  if (failed > 0) process.exitCode = 1;
}

main().catch((e: Error) => {
  console.log(`::error::${e.message}`);
  process.exitCode = 1;
});
