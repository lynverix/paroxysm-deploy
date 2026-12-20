// abhi in front of the launcher: bots and web filters get its checking screen; browsers pass once and keep a 6 hour cookie
import { abhi } from "abhi";

let guard;

export async function onRequest({ request, env, next }) {
    // bind: "none" so the pass cookie isn't tied to the visitor's ip. school networks egress from
    // rotating proxy ips, which made abhi re-check right after passing until a manual refresh.
    guard ??= abhi({ secret: env.ABHI_SECRET, bind: "none" });
    const blocked = await guard.fetch(request, { ip: request.headers.get("cf-connecting-ip") });
    return blocked ?? next();
}
