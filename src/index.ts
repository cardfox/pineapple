import { App } from "@slack/bolt";
import { VercelReceiver } from "@vercel/slack-bolt";
import { waitUntil } from "@vercel/functions";

const token = process.env.SLACK_BOT_TOKEN;
const signingSecret = process.env.SLACK_SIGNING_SECRET;

if (!token || !signingSecret) {
  throw new Error("SLACK_BOT_TOKEN and SLACK_SIGNING_SECRET must be set");
}

const receiver = new VercelReceiver();

const app = new App({
  token,
  signingSecret,
  receiver,
  deferInitialization: true,
});

app.command("/pineapples", async ({ ack, respond }) => {
  await ack();
  console.log("works");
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

// v2: export the receiver's POST handler directly (works with Next.js and similar frameworks)
export const POST = receiver.POST;