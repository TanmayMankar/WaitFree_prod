import { setVapidDetails, sendNotification } from "web-push";

const vapidSubject = process.env.VAPID_SUBJECT;
const vapidPublicKey = process.env.VAPID_PUBLIC_KEY;
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY;

const vapidConfigured = Boolean(vapidSubject && vapidPublicKey && vapidPrivateKey);

if (vapidConfigured) {
    setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);
}

export const sendPushAlert = async (subscription, title, body) => {
    if (!subscription || !vapidConfigured) return;

    await sendNotification(
        subscription,
        JSON.stringify({ title, body })
    );
};
