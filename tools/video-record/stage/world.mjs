// The stand-in web of a recording stage (tools/video-record/README.md): the sites Keryx collects
// from in a film. Every organization here is invented and lives under the reserved .example
// domain; nothing is fetched from the internet. The real fetcher asks each site for its
// robots.txt and its feed over HTTP(S), as it would any site, and gets what is written here.
//
// A film changes a site through the stage's control (`stage.site(host, { mode })`, `addItem`,
// `editItem`), the way a real site changes: it goes down, blocks crawlers, publishes or corrects.
import { createServer as createHttp } from 'node:http';
import { createServer as createHttps } from 'node:https';

const EV = 'http://purl.org/rss/1.0/modules/event/';

/** The sites, by host. `hours` is how long before "now" an item was published; an event starts `inDays` from now at `at` Toronto time. */
export const SITES = {
  'redeemedrun.example': {
    organization: 'Redeemed Run Club', region: 'toronto', feed: '/feed', title: 'Redeemed Run Club news',
    items: [
      { slug: 'redeemer-5k', hours: 3, title: 'Redeemer 5K returns to the Toronto waterfront', summary: 'Registration is open for the spring 5K, a church running tradition with a family mile before the race.',
        event: { inDays: 21, at: '08:00', hours: 3, place: 'Sunnyside Park, Toronto' } },
      { slug: 'sunrise-running-group', hours: 9, title: 'Sunrise running group now meets twice a week', summary: 'The Tuesday and Saturday groups leave from the church steps at 6:30. All paces welcome: faith and fitness in one hour.' },
      { slug: 'couch-to-5k', hours: 27, title: 'Couch to 5K training plan starts in Toronto this month', summary: 'A nine week running plan for beginners, with a coach from the club at every session.' },
      { slug: 'relay-volunteers', hours: 50, title: 'Volunteers needed for the fall relay', summary: 'Marshals, water stations and a cheer squad: sign up after the Sunday service.' },
    ],
  },
  'templefit.example': {
    organization: 'Temple Fit Studio', region: 'mississauga', feed: '/news/rss.xml', title: 'Temple Fit Studio',
    items: [
      { slug: 'second-studio', hours: 5, title: 'Temple Fit opens a second studio in Mississauga', summary: 'The new strength and conditioning studio opens with a free week of fitness training.' },
      { slug: 'six-week-bootcamp', hours: 30, title: 'Strength for every body: a six week bootcamp', summary: 'Small groups, simple barbell work and a short devotional to close. Wellness for body and soul.' },
      { slug: 'nutrition-night', hours: 54, title: 'Nutrition night: meal prep for busy families', summary: 'A dietitian from our church family shares recipes and a week of healthy eating.' },
      { slug: 'win-supplements', hours: 60, title: 'Sponsored: win a year of protein powder', summary: 'Enter the draw at the front desk. A sponsored post from our supplier.' },
    ],
  },
  'covenantcycling.example': {
    organization: 'Covenant Cycling', region: 'oakville', feed: '/feed', title: 'Covenant Cycling',
    items: [
      { slug: 'ride-for-refuge', hours: 7, title: 'Ride for Refuge: a 50 km charity challenge through Oakville', summary: 'Covenant Cycling raises funds for the church food bank. Fitness riders and families welcome.',
        event: { inDays: 35, at: '09:00', hours: 4, place: 'Coronation Park, Oakville' } },
      { slug: 'recovery-spins', hours: 33, title: 'Thursday recovery spins move indoors', summary: 'Winter wellness rides start at the church hall, with coffee and prayer after.' },
      { slug: 'youth-clinic', hours: 70, title: 'Youth cycling clinic teaches road safety', summary: 'A free clinic for riders aged 10 to 16, run by our sports ministry volunteers.',
        event: { inDays: 12, at: '10:00', hours: 2, place: 'Bronte Athletic Park, Oakville' } },
    ],
  },
  'shepherdstable.example': {
    organization: "Shepherd's Table Kitchen", region: 'markham', feed: '/feed', title: "Shepherd's Table Kitchen",
    items: [
      { slug: 'healthy-meals', hours: 11, title: 'Community kitchen serves 400 healthy meals a week', summary: 'Volunteers from three Markham congregations cook with donated produce. Nutrition first, always.' },
      { slug: 'faith-and-food', hours: 40, title: 'Faith and food: a cooking program for newcomers', summary: 'Eight evenings of simple recipes, shared tables and conversation in Markham.' },
    ],
  },
  // An international newsletter: little of it names the GTA, so some of it is held for review.
  'faithfitnessweekly.example': {
    organization: 'Faith & Fitness Weekly', region: 'global', feed: '/rss', title: 'Faith & Fitness Weekly',
    items: [
      { slug: 'wellness-habit', hours: 6, title: 'How one church built a wellness habit that lasts', summary: 'Ten minutes of movement before every meeting changed the week for a small congregation.' },
      { slug: 'strength-and-faith', hours: 20, title: 'Why strength training belongs in your faith routine', summary: 'A coach and a pastor on discipline, rest and patience.' },
      { slug: 'runners-devotional', hours: 44, title: "A runner's devotional for race week", summary: 'Seven short readings on running, faith and fitness.' },
      { slug: 'casino-night', hours: 66, title: 'Casino night fundraisers: do they fit a wellness ministry?', summary: 'Readers write in on raising money and keeping the mission.' },
    ],
  },
  // A network that reposts its members' news: the same story from a second source.
  'tcsn.example': {
    organization: 'Toronto Church Sports Network', region: 'toronto', feed: '/feed', title: 'Toronto Church Sports Network',
    items: [
      { slug: 'redeemer-5k', hours: 2, link: 'https://redeemedrun.example/news/redeemer-5k?utm_source=tcsn&utm_medium=feed', title: 'Redeemer 5K returns to the Toronto waterfront', summary: 'From Redeemed Run Club: registration is open for the spring 5K, a church running tradition.' },
      { slug: 'hoops-tip-off', hours: 15, title: 'Harvest Hoops tips off in Pickering church gyms', summary: 'Twelve teams, one season and a devotional at half time.' },
      { slug: 'old-link', hours: 80, link: 'javascript:void(0)', title: 'Photo gallery: summer league finals', summary: 'Open the gallery.' },
    ],
  },
  // Sites that do not answer as Keryx hopes. `mode` is the trouble each starts in.
  'stbrendans.example': {
    organization: "St. Brendan's Parish Athletics", region: 'vaughan', feed: '/athletics/feed', title: "St. Brendan's Parish Athletics", mode: 'gone',
    items: [
      { slug: 'parish-fun-run', hours: 4, title: 'Parish fun run raises funds for the youth gym', summary: 'A 3 km fitness walk and run through Vaughan after the 10:30 service at the church.' },
    ],
  },
  'harvesthoops.example': {
    organization: 'Harvest Hoops League', region: 'pickering', feed: '/feed', title: 'Harvest Hoops League', mode: 'error',
    items: [
      { slug: 'season-opener', hours: 8, title: 'Season opener: church league fitness night in Pickering', summary: 'Open gym, a strength circuit and team sign-ups.' },
    ],
  },
  'lakeshorewellness.example': {
    organization: 'Lakeshore Wellness Collective', region: 'ajax', feed: '/feed', title: 'Lakeshore Wellness Collective', mode: 'robots',
    items: [
      { slug: 'walk-and-pray', hours: 10, title: 'Walk and pray: a lakeside wellness morning in Ajax', summary: 'A gentle fitness walk with stops for prayer.' },
    ],
  },
};

/** Names that resolve, and to what. A site resolves to a public address the stage never dials; the last two show the safety rule. */
export const hostsTable = () => ({
  ...Object.fromEntries(Object.keys(SITES).map((host) => [host, ['2001:2::1']])),
  'intranet.example': ['10.0.0.12'],
  'metadata.example': ['169.254.169.254'],
});

const xml = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The Toronto wall-clock time `at` (HH:MM) on the day `inDays` from `now`, with its UTC offset on that day. */
function torontoTime(now, inDays, at) {
  const day = new Date(now.getTime() + inDays * 86_400_000);
  const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', year: 'numeric', month: '2-digit', day: '2-digit' }).format(day);
  const zone = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Toronto', timeZoneName: 'longOffset' }).formatToParts(day).find((p) => p.type === 'timeZoneName').value;
  return `${date}T${at}:00${zone.replace('GMT', '') || '+00:00'}`;
}

function feed(host, site, now, epoch) {
  const items = site.items.map((item) => {
    const link = item.link ?? `https://${host}/news/${item.slug}`;
    // Dated from the stage's start, not from each request: a feed that has not changed reads the same on every fetch.
    const published = new Date(epoch.getTime() - item.hours * 3_600_000).toUTCString();
    const event = item.event
      ? `<ev:startdate>${torontoTime(epoch, item.event.inDays, item.event.at)}</ev:startdate>` +
        `<ev:enddate>${torontoTime(epoch, item.event.inDays, `${String(+item.event.at.slice(0, 2) + item.event.hours).padStart(2, '0')}${item.event.at.slice(2)}`)}</ev:enddate>` +
        `<ev:location>${xml(item.event.place)}</ev:location>`
      : '';
    const tags = (item.tags ?? []).map((tag) => `<category>${xml(tag)}</category>`).join('');
    return `<item><title>${xml(item.title)}</title><link>${xml(link)}</link><description>${xml(item.summary)}</description><pubDate>${published}</pubDate>${tags}${event}</item>`;
  }).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:ev="${EV}"><channel><title>${xml(site.title)}</title><link>https://${host}/</link><description>${xml(site.organization)}</description>\n${items}\n</channel></rss>\n`;
}

/**
 * Starts the stand-in web on two loopback ports (HTTP and HTTPS). `now()` is the stage's clock.
 * Returns the sites (to change) and every request received (to show what Keryx sent).
 */
export function startWorld({ port, tlsPort, key, cert, now }) {
  const sites = structuredClone(SITES);
  const epoch = now();
  const hits = [];
  const handler = (scheme) => (request, response) => {
    const host = (request.headers.host ?? '').split(':')[0].toLowerCase();
    const site = sites[host];
    const path = new URL(request.url, `${scheme}://${host}`).pathname;
    const send = (status, type, body, headers = {}) => {
      hits.push({ at: now().toISOString(), scheme, host, path, status, userAgent: request.headers['user-agent'] ?? '' });
      response.writeHead(status, { 'content-type': type, ...headers });
      response.end(body);
    };
    if (!site) return send(404, 'text/plain', 'No such site.');
    const mode = site.mode ?? 'ok';
    if (path === '/robots.txt') {
      return mode === 'robots'
        ? send(200, 'text/plain', 'User-agent: Keryx\nDisallow: /\n\nUser-agent: *\nAllow: /\n')
        : send(200, 'text/plain', `User-agent: *\nAllow: /\n${site.crawlDelay ? `Crawl-delay: ${site.crawlDelay}\n` : ''}`);
    }
    if (path !== site.feed) {
      return send(200, 'text/html; charset=utf-8', `<!doctype html><html lang="en"><head><title>${xml(site.organization)}</title></head><body><h1>${xml(site.organization)}</h1></body></html>`);
    }
    if (mode === 'gone') return send(404, 'text/html; charset=utf-8', '<!doctype html><title>Not found</title><h1>Page not found</h1>');
    if (mode === 'error') return send(503, 'text/plain', 'Service unavailable.', { 'retry-after': '1' });
    if (mode === 'html') return send(200, 'text/html; charset=utf-8', `<!doctype html><title>${xml(site.organization)}</title><h1>We have a new website</h1>`);
    if (mode === 'slow') return void hits.push({ at: now().toISOString(), scheme, host, path, status: 0, userAgent: request.headers['user-agent'] ?? '' }); // never answers
    return send(200, 'application/rss+xml; charset=utf-8', feed(host, site, now(), epoch));
  };
  const servers = [createHttp(handler('http')).listen(port, '127.0.0.1'), createHttps({ key, cert }, handler('https')).listen(tlsPort, '127.0.0.1')];
  return { sites, hits, close: () => servers.forEach((server) => { server.closeAllConnections?.(); server.close(); }) };
}
