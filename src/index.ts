import { App } from "@slack/bolt";
import { VercelReceiver } from "@vercel/slack-bolt";
import { waitUntil } from "@vercel/functions";

const token = process.env.SLACK_BOT_TOKEN?.trim();
const signingSecret = process.env.SLACK_SIGNING_SECRET?.trim();

if (!token || !signingSecret) {
  throw new Error("SLACK_BOT_TOKEN and SLACK_SIGNING_SECRET must be set");
}

const receiver = new VercelReceiver({ signingSecret });

const app = new App({
  token,
  signingSecret,
  receiver,
  deferInitialization: true,
});

let initPromise: Promise<unknown> | null = null;
async function ensureInitialized() {
  if (!initPromise) initPromise = app.init();
  await initPromise;
}

app.command("/pineapples", async ({ ack, respond }) => {
  await ack();
  waitUntil(
    respond({
      response_type: "in_channel",
      text: ":pineapple::pineapple::pineapple:I love pineapples, everyone should join the pina party!",
    })
  );
});

app.message(/^poem\b/i, async ({ message, say }) => {
  if (
    message.subtype === undefined ||
    message.subtype === "bot_message" ||
    message.subtype === "file_share" ||
    message.subtype === "thread_broadcast"
  ) {
    waitUntil(
      say(
        `Roses are red\nI can not write an illiad\nI can entertain you well though\nfor I am but a humble bromeliad.`
      )
    );
  }
});

app.event("member_joined_channel", async ({ event, say }) => {
  if (event.channel === process.env.CHANNEL_ID?.trim()) {
    waitUntil(
      say(`<@${event.user}> has joined! One more bromeliad for the family ig`)
    );
  }
});

export async function POST(request: Request) {
  // 1) Intercept url_verification manually, bypassing signature verification.
  //    Use clone() to read the body without consuming the original request.
  const cloned = request.clone();
  try {
    const body = await cloned.json();
    if (body?.type === "url_verification" && typeof body.challenge === "string") {
      return new Response(JSON.stringify({ challenge: body.challenge }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }
  } catch {
    // Not JSON, or body not readable; fall through to the normal path.
  }

  // 2) Normal requests: ensure Bolt is initialized, then hand off to the receiver.
  await ensureInitialized();
  return receiver.fetch(request);
}