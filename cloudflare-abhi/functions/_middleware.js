// abhi in front of the launcher: bots and web filters get its checking screen; browsers pass once and keep a 6 hour cookie
import { abhi } from "abhi";

let guard;

export async function onRequest({ request, env, next }) {
    guard ??= abhi({ secret: env.ABHI_SECRET });
    const blocked = await guard.fetch(request, { ip: request.headers.get("cf-connecting-ip") });
    return blocked ?? next();
}
