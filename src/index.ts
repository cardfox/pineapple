import { App } from "@slack/bolt";
import { VercelReceiver } from "@vercel/slack-bolt";

const receiver = new VercelReceiver();

const app = new App({
    token: process.env.SLACK_BOT_TOKEN!,
    signingSecret: process.env.SLACK_SIGNING_SECRET!,
    receiver,
});

app.command('/pineapples', async ({ command, ack, respond }) => {
    await ack();
    console.log('works');
    await respond({
        response_type: 'in_channel',
        text: `:pineapple::pineapple::pineapple:I love pineapples, everyone should join the pina party!`
    });
});

// match any message that contains 'poem'
app.message(/^poem\b/i, async ({ message, say }) => {
    if (
        message.subtype === undefined ||
        message.subtype === 'bot_message' ||
        message.subtype === 'file_share' ||
        message.subtype === 'thread_broadcast'
    ) {
        await say(`Roses are red\nI can not write an illiad\nI can entertain you well though\nfor I am but a humble bromeliad.`);
    }
});

app.event("member_joined_channel", async ({ event, say }) => {
    if (event.channel === process.env.CHANNEL_ID) {
        await say(`<@${event.user}> has joined! One more bromeliad for the family ig`);
    }
});

export async function POST(request: Request) {
    await app.init();
    return receiver.fetch(request);
}
