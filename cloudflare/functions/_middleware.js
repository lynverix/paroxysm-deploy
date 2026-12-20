// ip gate, like zaka's vps gate but run at the cloudflare edge instead of a caddy forward_auth.
// datacenter / hosting / vpn ips (where crawlers, scanners and filter classifiers live) only ever
// see the studydesk decoy; real residential and school ips get the launcher. no proof-of-work, so
// nothing here trips ad blockers or anti-miner filters the way abhi did.

// well-known pure hosting/cloud asns (student/home isps are never in here)
const DC_ASNS = new Set([
    16509, 14618, 8987, 38895,      // amazon aws
    15169, 396982, 139070,          // google / gcp
    8075, 8068, 8069,               // microsoft / azure
    31898, 7160,                    // oracle
    16276,                          // ovh
    14061,                          // digitalocean
    63949,                          // linode / akamai
    24940, 213230,                  // hetzner
    20473,                          // vultr / choopa
    51167,                          // contabo
    45102, 37963,                   // alibaba
    13335, 132892,                  // cloudflare
    60781, 28753,                   // leaseweb
    9009,                           // m247 (vpn)
    60068, 212238,                  // datacamp / cdn77 (vpn)
    12876,                          // scaleway / online
    54113                           // fastly
]);
// backstop: match the network org name for hosts/vpns not in the asn set above
const DC_ORG = /amazon|aws|google|microsoft|azure|oracle|digitalocean|\bovh\b|hetzner|vultr|choopa|contabo|linode|akamai|alibaba|tencent|leaseweb|m247|datacamp|cdn77|mullvad|nordvpn|protonvpn|scaleway|quadranet|psychz|hosting|datacent(?:er|re)|colocation|\bvpn\b|dedicated server/i;

export async function onRequest({ request, next, env }) {
    const cf = request.cf || {};
    const asn = Number(cf.asn) || 0;
    const org = String(cf.asOrganization || "");
    const datacenter = DC_ASNS.has(asn) || DC_ORG.test(org);
    if (!datacenter) return next();
    // hide everything behind the decoy for datacenter / bot ips. use the clean url (/decoy, not
    // /decoy.html) because pages 308-redirects the .html form, which would hand back an empty body.
    const res = await env.ASSETS.fetch(new URL("/decoy", request.url));
    return new Response(res.body, {
        status: 200,
        headers: {
            "content-type": "text/html; charset=utf-8",
            "cache-control": "no-store",
            "x-robots-tag": "noindex, nofollow"
        }
    });
}
