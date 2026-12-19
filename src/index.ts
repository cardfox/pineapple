import { App } from "@slack/bolt";
import { VercelReceiver } from "@vercel/slack-bolt";
import { waitUntil } from "@vercel/functions";

let cachedApp: App | null = null;
let cachedReceiver: VercelReceiver | null = null;
let initPromise: Promise<unknown> | null = null;

function getBoltApp() {
    if (cachedApp && cachedReceiver) {
        return { app: cachedApp, receiver: cachedReceiver };
    }

    // --- UPDATED SECTION START ---
    const token = process.env["SLACK_BOT_TOKEN"]?.trim().replace(/^["']|["']$/g, "") ?? "";
    const signingSecret = process.env["SLACK_SIGNING_SECRET"]?.trim().replace(/^["']|["']$/g, "") ?? "";

    console.log("PREFIX:", token.slice(0, 5), "TOKEN LEN:", token.length, "SECRET LEN:", signingSecret.length);

    const receiver = new VercelReceiver();
    const app = new App({
        token,
        signingSecret,
        receiver,
        authorize: async () => ({
            botToken: token,
        }),
    });
    // --- UPDATED SECTION END ---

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
        if (event.channel === process.env["CHANNEL_ID"]?.trim()) {
            waitUntil(
                say(`<@${event.user}> has joined! One more bromeliad for the family ig`)
            );
        }
    });

    cachedApp = app;
    cachedReceiver = receiver;
    initPromise = app.init();

    return { app, receiver };
}

export async function POST(request: Request) {
    const { receiver } = getBoltApp();
    await initPromise;
    return receiver.fetch(request);
}
