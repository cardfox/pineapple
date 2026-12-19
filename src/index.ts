console.log("ENV KEYS:", Object.keys(process.env).filter(k => k.includes("SLACK")));

import { App } from "@slack/bolt";
import { VercelReceiver } from "@vercel/slack-bolt";
import { waitUntil } from "@vercel/functions";

const receiver = new VercelReceiver();

const app = new App({
    token: process.env.SLACK_BOT_TOKEN?.trim() ?? "",
    signingSecret: process.env.SLACK_SIGNING_SECRET?.trim() ?? "",
    receiver,
});


app.command('/pineapples', async ({ ack, respond }) => {
    await ack();
    console.log('works');
    waitUntil(
        respond({
            response_type: 'in_channel',
            text: `:pineapple::pineapple::pineapple:I love pineapples, everyone should join the pina party!`
        })
    );
});

app.message(/^poem\b/i, async ({ message, say }) => {
    if (
        message.subtype === undefined ||
        message.subtype === 'bot_message' ||
        message.subtype === 'file_share' ||
        message.subtype === 'thread_broadcast'
    ) {
        waitUntil(
            say(`Roses are red\nI can not write an illiad\nI can entertain you well though\nfor I am but a humble bromeliad.`)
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

const initPromise = app.init();

export async function POST(request: Request) {
    await initPromise;
    return receiver.fetch(request);
}
