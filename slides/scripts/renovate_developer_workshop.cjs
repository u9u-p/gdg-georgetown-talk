const fs = require('fs');
const path = require('path');

const deckPath = path.resolve(__dirname, '..', 'index.html');
let html = fs.readFileSync(deckPath, 'utf8');

// Keep the customized cover, speakers and community slide when rebuilding.
const opening = [...html.matchAll(/<section\b[^>]*>[\s\S]*?<\/section>/g)]
  .slice(0, 3).map(match => match[0]);
// Change this URL and rebuild to update the setup QR code.
const workshopUrl = 'https://colab.research.google.com/github/u9u-p/gdg-georgetown-talk/blob/main/notebook/llm_bug_triage_workshop.ipynb';
function qrSvg(url) {
  const qr = require('qrcode-generator')(0, 'M');
  qr.addData(url);
  qr.make();
  return qr.createSvgTag({ cellSize: 6, margin: 24, scalable: true });
}
const workshopQrSvg = qrSvg(workshopUrl);
const followUrl = 'https://u9up.com';
const materialsUrl = 'https://github.com/u9u-p/gdg-georgetown-talk';
const discordUrl = 'https://discord.gg/g2Gb9yRcEC';
let workshopSlide = 0;
function workshopHeader(label) {
  const number = String(++workshopSlide).padStart(2, '0');
  return '<div class="eyebrow">' + number + ' / ' + label + '</div>';
}
function scene(id, label, title, body, cue) {
  return '<section class="slide revised story" id="' + id + '">' +
    workshopHeader(label) + '<h2>' + title + '</h2><div class="content">' + body +
    '</div>' + (cue ? '<aside class="speaker-notes">' + cue + '</aside>' : '') + '</section>';
}
const content = [
  '<!-- DEVELOPER_WORKSHOP_START -->',
  ...opening,
  scene('hands-up','Debugging','Has this happened to you?',`<div class="hands-up-scene"><div class="hands-up-prompts">
    <p class="reveal-row">After hours of building, your chatbot works!</p>
    <p class="reveal-row demo-success" hidden>You demo it to others. It works for them, too!</p>
    <p class="reveal-row first-failure" hidden>You launch. A user sends you a screenshot: “That’s a strange reply.”</p>
    <p class="reveal-row hands-up-close" hidden>You try their exact prompt but can’t reproduce it. What happened on their run?</p>
  </div><div class="hands-up-reaction">
    <img class="pepe-before" src="assets/illustrations/pepe-happy-hd.png" alt="Happy Pepe grinning">
    <img class="pepe-cheering" src="assets/illustrations/pepe-cheering-hd.png" alt="Happy Pepe raises both hands in celebration">
    <img class="pepe-nervous" src="assets/illustrations/pepe-nervous-hd.png" alt="Pepe starts sweating">
    <img class="pepe-after" src="assets/illustrations/pepe-crying-hd.png" alt="Pepe in tears with his hands raised">
  </div></div>`,''),
  scene('why-traces','Debugging','Why debugging an agent hurts',`
    <div class="debug-reasons">
      <div><svg aria-hidden="true" class="debug-icon" viewBox="0 0 24 24"><circle cx="5" cy="12" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><path d="M7 12h2c4 0 3-7 8-7M9 12c4 0 3 7 8 7"/></svg><h3>Hard to reproduce</h3><p>Given the same prompt, the agent can call different tools and give a different answer.</p></div>
      <div><svg aria-hidden="true" class="debug-icon" viewBox="0 0 24 24"><path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/><path d="M14.8 9.2c-.6-.5-1.3-.7-2.1-.7-2.8 0-3 2.9-.4 3.5 3 .7 2.8 3.5.1 3.5-.9 0-1.7-.3-2.3-.9M12.5 7v1.5m0 7V17"/></svg><h3>Costly to keep retrying</h3><p>Each retry spends more tokens, even when it tells you nothing new.</p></div>
      <div><svg aria-hidden="true" class="debug-icon" viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 5.5 5.5M7 10h2l1-2.5 1.3 5 1-2.5H14"/></svg><h3>Hard to pinpoint</h3><p>A wrong reply leaves you guessing: did the tool return bad data, or did the model misread it?</p></div>
    </div>`,'Ask which step the audience would inspect first. The original trace lets us compare the tool result with the reply.'),
  scene('observability','Observability','What is observability?',`<div class="observable-system"><div>
    <blockquote class="lookup-definition">“Observability lets you <strong>understand a system from the outside</strong> by letting you <strong>ask questions about that system</strong> without knowing its inner workings.”</blockquote>
    <a class="definition-source" href="https://opentelemetry.io/docs/concepts/observability-primer/#what-is-observability" target="_blank" rel="noopener">OpenTelemetry</a>
    </div><figure class="definition-trace">
      <figcaption><strong>Trace</strong><span>One request from start to finish</span></figcaption>
      <svg class="annotated-run" viewBox="-18 -14 818 260" role="img" aria-labelledby="run-annotation-title run-annotation-desc">
        <title id="run-annotation-title">A single span within the request trace</title>
        <desc id="run-annotation-desc">The green bracket groups every row in the trace. The amber outline marks the entire lookup_order row. This tool call is one span.</desc>
        <a href="assets/illustrations/order-run-trace.png" target="_blank" aria-label="Open the original trace screenshot">
          <image data-run-trace href="assets/illustrations/order-run-trace.png" width="800" height="227"/>
        </a>
        <path d="M42 -12 V-4 H-10 V222 H5" fill="none" stroke="#a7e3bb" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="8" y="164" width="784" height="24" rx="3" fill="#ffca86" fill-opacity=".07" stroke="#ffca86" stroke-width="2.5"/>
        <path d="M576 189 V244" fill="none" stroke="#ffca86" stroke-width="2"/>
      </svg>
      <div class="span-note"><strong>Span</strong><span>one tool call</span></div>
    </figure>
  </div>`),
  scene('trace-recorder','Observability','Why does observability help you debug?',`
    <div class="flight-recorder">
      <figure><img data-run-trace src="assets/illustrations/order-run-trace.png" alt="Recorded ADK trace of the wrong-order request."><figcaption>One request, recorded.</figcaption></figure>
      <div class="recorder-reasons">
        <p><strong>Record once.</strong> Inspect the original run without paying for another model call.</p>
        <p><strong>Keep the failure.</strong> The evidence survives even if the bug never happens again.</p>
        <p><strong>Follow every step.</strong> See each model and tool call, its input and its result.</p>
      </div>
    </div>`,'Stop guessing from the chat bubble. Read the recording.'),
  scene('read-trace','Observability','How do you read a trace?',`
    <figure class="trace-walkthrough" data-step="0">
      <svg viewBox="0 0 1864 528" role="img" aria-labelledby="reading-title reading-desc">
        <title id="reading-title">The complete Google ADK trace</title>
        <desc id="reading-desc">The header identifies the invocation and its total latency. The indented rows under support_agent include a model call, the order lookup, and another model call.</desc>
        <image data-run-trace href="assets/illustrations/order-run-trace.png" width="1864" height="528"/>
        <g class="reading-highlight" fill="#a7e3bb12" stroke="#a7e3bb" stroke-width="4">
          <rect data-mark="run" x="15" y="12" width="1834" height="62" rx="5"/>
          <rect data-mark="model" x="98" y="325" width="1720" height="54" rx="5"/>
          <rect data-mark="reply" x="98" y="439" width="1720" height="54" rx="5"/>
          <rect data-mark="tool" x="98" y="382" width="1720" height="54" rx="5"/>
        </g>
      </svg>
      <figcaption aria-live="polite">
        <div data-detail="run"><h3>Invocation</h3><p><b>Total latency</b></p><p class="reading-stat">37.09 <small>ms</small></p></div>
        <div data-detail="model"><h3>Model call <small>14.80 ms</small></h3><p><b>User prompt</b>“Hi, where is my order ORD-1042?”</p><p><b>Tool call</b></p><pre><code>lookup_order("ORD-1042")</code></pre></div>
        <div data-detail="tool"><h3>Tool result</h3><p><b>lookup_order input</b></p><pre><code>{"order_id": "ORD-1042"}</code></pre><p><b>Result · selected fields</b></p><pre><code>{
  "found": true,
  "order_id": 1400,
  "customer_email":
    "bob@example.com"
}</code></pre></div>
        <div data-detail="reply"><h3>Model response <small>5.60 ms</small></h3><p><b>Input from lookup_order · selected fields</b></p><pre><code>{
  "item": "Cat food 12kg",
  "status": "delivered",
  "order_date": "2026-11-13"
}</code></pre><p><b>Reply to Alice</b>“Your Cat food 12kg was delivered (ordered 2026-11-13).”</p></div>
      </figcaption>
    </figure>`),
  scene('trace-architecture','Observability','How does observability work?',`
    <div class="pipeline-view" data-view="pipeline">
      <svg class="architecture-map" viewBox="0 0 1180 343" role="img" aria-labelledby="arch-name arch-description">
        <title id="arch-name">Trace collection and visualization architecture</title>
        <desc id="arch-description">Python instrumentation emits spans. The OpenTelemetry Collector exports them to Tempo for Grafana, or to Langfuse for AI trace inspection.</desc>
        <defs><marker id="arch-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#97caaa"/></marker></defs>
        <g class="arch-node arch-app"><rect x="4" y="66" width="200" height="155" rx="10"/>
          <image href="assets/brands/python.svg" x="13" y="82" width="32" height="32"/><text x="124" y="109" class="arch-name" style="font-size:24px">Python app</text>
          <text x="104" y="136" class="arch-role">Instrumentation</text>
          <rect x="22" y="143" width="164" height="46" rx="4" class="arch-inner"/>
          <text x="104" y="173" class="arch-detail">OTel SDK</text></g>
        <g class="arch-node arch-collector"><rect x="340" y="42" width="220" height="200" rx="10"/>
          <image href="assets/brands/opentelemetry.svg" x="349" y="49" width="35" height="36"/><text x="472" y="78" class="arch-name" style="font-size:21px">OTel Collector</text>
          <path d="M355 100h190" class="arch-divider"/>
          <text x="450" y="132" class="arch-detail">OTLP receiver</text>
          <text x="450" y="172" class="arch-detail">Batch processor</text>
          <text x="450" y="211" class="arch-detail">OTLP exporter</text></g>
        <g class="arch-node arch-backend"><path d="M691 100a83 20 0 0 1 166 0v94a83 20 0 0 1-166 0z"/><ellipse cx="774" cy="100" rx="83" ry="20"/>
          <image href="assets/brands/tempo.svg" x="705" y="126" width="36" height="37"/><text x="791" y="155" class="arch-name">Tempo</text><text x="774" y="187" class="arch-role">Trace backend</text></g>
        <g class="arch-node arch-dashboard"><rect x="1005" y="70" width="170" height="130" rx="8"/><path d="M1090 200v18m-37 0h74" class="arch-divider"/>
          <image href="assets/brands/grafana.svg" x="1065" y="81" width="49" height="49"/>
          <text x="1090" y="161" class="arch-name">Grafana</text><text x="1090" y="187" class="arch-role">Dashboard</text></g>
        <g class="arch-wire" marker-end="url(#arch-arrow)"><path d="M205 165h128"/><path d="M561 165h122"/><path d="M1004 114H865"/><path d="M858 175h139"/></g>
        <g class="arch-flow-label"><text x="270" y="125">OTLP</text><text x="270" y="149">spans</text><text x="623" y="148">spans</text><text x="930" y="98">query</text><text x="930" y="162">trace</text></g>
        <g class="arch-langfuse">
          <path d="M450 243v55h217" class="arch-wire" marker-end="url(#arch-arrow)"/>
          <text x="559" y="286" class="arch-role">OTLP/HTTP</text>
          <rect x="681" y="267" width="492" height="61" rx="8" class="arch-local"/>
          <image href="assets/brands/langfuse.svg" x="690" y="274" width="46" height="46"/><text x="807" y="305" class="arch-name">Langfuse</text>
          <text x="1028" y="305" class="arch-role">LLM tracing dashboard</text>
        </g>
      </svg>
      <div role="group" class="adk-workspace" aria-label="Google ADK local development environment">
        <header><img src="assets/brands/google-adk.png" alt=""><h3>Google ADK</h3><span>Local development environment</span></header>
        <div class="adk-workbench">
          <div class="adk-command">
            <h4>Run your agent</h4>
            <code><span aria-hidden="true">$ </span>adk web</code>
            <p>Send a message to the agent.</p>
          </div>
          <figure><figcaption>Inspect the run in the <strong>Trace</strong> tab</figcaption>
            <img src="assets/illustrations/order-run-trace.png" alt="Recorded agent run with model calls and a tool lookup.">
          </figure>
        </div>
      </div>
    </div>`,'The top diagram shows a typical distributed tracing deployment. ADK provides a local trace viewer for development.'),
  `<section class="slide revised hero-grid" id="workshop-divider">
    <h2>Let’s debug a failed run.</h2>
    <p>A user sent you a screenshot. Now open the trace behind it.</p>
  </section>`,
  scene('setup','Workshop setup','Follow along with the workshop',`<div class="art-layout"><div class="workshop-qr">${workshopQrSvg}<span>Scan to open in Colab</span></div><p class="setup-brief">Follow one request from prompt to reply.<br><strong>See which tools the agent calls and where things go wrong.</strong></p></div>`, 'You’re ready when the helper cell writes ask.py. Gemini uses a Google API key.'),
  scene('shop-scenario','The scenario','Meet the shop’s support chatbot',`
    <svg class="shop-tool-map" viewBox="0 0 1100 350" role="img" aria-labelledby="shop-map-title shop-map-desc">
      <title id="shop-map-title">How the shop chatbot helps a customer</title>
      <desc id="shop-map-desc">A customer sends a chat message. The Google ADK agent chooses a tool to check one order, list recent orders, read the refund policy or issue a refund, then replies to the customer.</desc>
      <g class="shop-lines"><path d="M150 156h116m-9-7 9 7-9 7"/><path d="M266 190H150m9-7-9 7 9 7"/>
        <path d="M433 172h73m0-118v238m0-238h61m-61 79h61m-61 79h61m-61 80h61"/></g>
      <g class="shop-drawing"><rect x="23" y="109" width="104" height="112" rx="13"/><path d="M40 132h68v41H66l-13 10v-10H40z M50 146h43m-43 11h27 M65 205h19"/></g>
      <text class="shop-label" x="75" y="255" text-anchor="middle">Customer</text>
      <text class="shop-small" x="207" y="142" text-anchor="middle">question</text><text class="shop-small" x="207" y="215" text-anchor="middle">reply</text>
      <g class="shop-drawing"><path d="M291 142l13-36h98l14 36 M291 142q0 18 16 18t16-18q0 18 16 18t16-18q0 18 16 18t16-18q0 18 15 18t14-18 M300 161v57h107v-57"/><path d="M320 178h62v21h-40l-10 8v-8h-12z"/></g>
      <text class="shop-label" x="354" y="255" text-anchor="middle">Shop agent</text><text class="shop-small" x="354" y="280" text-anchor="middle">Google ADK</text>
      <g class="shop-tool-row" transform="translate(586 54)"><g class="shop-drawing"><path d="M0-14l17-8 17 8v21l-17 9L0 7z M0-14l17 9 17-9 M17-5v21"/></g><text x="57" y="-3">Check one order</text><text class="shop-code" x="57" y="22">lookup_order</text></g>
      <g class="shop-tool-row" transform="translate(586 133)"><g class="shop-drawing"><path d="M0-14h6m6 0h22 M0-2h6m6 0h22 M0 10h6m6 0h22"/></g><text x="57" y="-3">List recent orders</text><text class="shop-code" x="57" y="22">search_orders</text></g>
      <g class="shop-tool-row" transform="translate(586 212)"><g class="shop-drawing"><path d="M4-21h20l8 8v30H4z M24-21v9h8 M10-2h16m-16 9h12"/></g><text x="57" y="-3">Read refund rules</text><text class="shop-code" x="57" y="22">get_refund_policy</text></g>
      <g class="shop-tool-row" transform="translate(586 292)"><g class="shop-drawing"><path d="M4-8h21a10 10 0 0 1 0 20H11 M4-8l8-8m-8 8 8 8"/></g><text x="57" y="-3">Issue a refund</text><text class="shop-code" x="57" y="22">issue_refund</text></g>
    </svg>`,'The agent selects a Python tool based on the customer’s request and uses its result to write a reply. The workshop database has 400 orders from 118 customers.'),
  scene('pm-ticket','Bug ticket','Your PM sends you a ticket.',`
    <div class="ticket-scene">
      <div class="ticket-report reveal-row">
        <div class="ticket-toolbar"><span><b>Issues</b> / SHOP-17</span><span class="ticket-status">● Open</span></div>
        <div class="ticket-body"><h3>Chatbot told Alice her order belongs to someone else</h3>
          <div class="ticket-meta"><span class="ticket-type">Bug</span><span>Reported by <b>PM</b></span><span>Assigned to <b>you</b></span></div>
          <p class="pm-message">Alice asked about her laptop stand, <code>ORD-1042</code>. The bot said the order belonged to another customer and showed her that customer’s email address. Why did it give Alice someone else’s details?</p>
        </div>
      </div>
      <div class="ticket-replay reveal-row" hidden><div class="ticket-avatar" aria-hidden="true">Y</div><div><p class="ticket-byline"><b>You</b> added a reproduction note</p>
        <p>I couldn’t reproduce the issue. I tried Alice’s exact question, and the bot correctly said her laptop stand had shipped.</p></div></div>
    </div>`,'Reveal your reproduction note after the audience has read the ticket.'),
  scene('ticket-decision','Your call','It works on main. What now?',`
    <figure class="ticket-vote"><img src="assets/illustrations/ticket-choice.jpg" alt="Morpheus offers a blue pill on the left and a red pill on the right."><figcaption><span>Close the ticket</span><span>Trace Alice’s run</span></figcaption></figure>`,'Ask for a show of hands before continuing.'),
  scene('possible-causes','Investigation','What could have gone wrong?',`
    <div class="guess-cloud">
      ${[
        [[25,29,-4,'A prompt issue?'],[72,31,3,'The wrong tool?'],[50,77,-2,'A query bug?']],
        [[16,65,4,'Missing customer filter?'],[77,70,-3,'Stale order data?'],[49,12,2,'Wrong order ID?'],[48,94,-2,'A fallback query?']],
        [[14,10,-3,'Old chat history?'],[82,9,3,'Wrong session?'],[13,46,-5,'Cache hit?'],[87,48,5,'Wrong branch?'],[21,88,-2,'Tool timeout?'],[84,91,3,'A parsing bug?']]
      ].map((group,i)=>`<div class="guess-wave reveal-row"${i?' hidden':''}>
        <img class="guess-pose" src="assets/illustrations/clawd-${['thinking','worried','headache'][i]}.png" alt="${['Clawd rests a hand on his chin.','Clawd rubs one temple.','Clawd clutches his head.'][i]}">
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">${group.map(([x,y])=>`<path d="M 51 56 Q ${x} 53 ${x} ${y}"/>`).join('')}</svg>
        ${group.map(([x,y,r,label])=>`<span style="--x:${x}%;--y:${y}%;--r:${r}deg">${label}</span>`).join('')}</div>`).join('')}
    </div>`,'Invite the room to suggest a cause before each reveal. These are hypotheses. When the guesses pile up, ask what evidence would narrow them down. Move to the order database.'),
  scene('alice-orders','Investigation','What does the order database say?',`
    <div class="order-inspection">
      <div class="order-query-layout">
        <div class="order-cell"><div class="cell-label">In [1]</div><pre><code>CUSTOMER_EMAIL = <i>"alice@example.com"</i>
os.environ[<i>"SHOP_CUSTOMER"</i>] = CUSTOMER_EMAIL

<b>with</b> db() <b>as</b> conn:
    rows = conn.execute(<i>"""
        <strong>SELECT</strong> order_id, customer_email, item, status, order_date, total
        <strong>FROM</strong> orders <strong>WHERE</strong> customer_email = ? <strong>ORDER BY</strong> order_id
    """</i>, (CUSTOMER_EMAIL,)).fetchall()

<b>for</b> r <b>in</b> rows:
    print(<i>f"ORD-{r[0]}  {r[1]}  {r[2]:&lt;14}{r[3]:&lt;12}{r[4]}  \${r[5]:.2f}"</i>)</code></pre></div>
        <figure class="clawd-thought"><figcaption>Which row is ORD-1042?</figcaption><img src="assets/illustrations/clawd-boot-trail.png" alt="Detective Clawd examining bootprints."></figure></div>
      <div class="order-output"><div class="cell-label">stdout</div><pre><samp>ORD-1010  alice@example.com  Desk lamp     delivered   2026-10-01  $205.69
<mark>ORD-1042  alice@example.com  Laptop stand  shipped     2026-10-05  $189.00</mark>
ORD-1388  alice@example.com  Webcam        processing  2026-11-12  $221.12</samp></pre></div>
    </div>`,'Check the underlying order record before interpreting the chat. The customer filter establishes that order 1042 belongs to Alice.'),
  scene('alice-run','Investigation','Pull up Alice’s trace',`
    <div class="alice-run-stage">
      <div class="reveal-row"><img class="run-screen" src="assets/alice-run-events.png" alt="Events for Alice’s request. She asks about ORD-1042. The agent replies that it belongs to another customer."></div>
      <div class="reveal-row" hidden><img class="run-screen" src="assets/alice-run-traces.png" alt="Traces for the same request. The lookup_order span is selected between two model calls."></div>
      <div class="reveal-row run-detail run-tool" hidden>
        <svg viewBox="0 0 1600 701" role="img" aria-label="The selected trace span identifies lookup_order as the tool called.">
          <g class="run-camera"><image href="assets/alice-run-traces.png" width="1600" height="701"/>
          <rect x="592" y="325" width="185" height="35" rx="4" fill="none" stroke="#9de5b6" stroke-width="2"/></g>
        </svg>
      </div>
      <div class="reveal-row run-detail" hidden>
        <svg viewBox="0 0 1600 701" role="img" aria-label="Tool argument ORD-1042. The result contains order 1400, bob@example.com, Cat food 12kg, delivered.">
          <g class="run-camera"><image href="assets/alice-run-traces.png" width="1600" height="701"/>
          <rect x="77" y="553" width="450" height="106" rx="4" fill="none" stroke="#9de5b6" stroke-width="2"/></g>
        </svg>
        <figure><figcaption>Why did a lookup for Alice’s ORD-1042 return Bob’s order 1400?</figcaption><img src="assets/illustrations/clawd-thinking.png" alt="Clawd thinking"></figure>
      </div>
      <div class="run-call"><span>Tool call</span><code>lookup_order("ORD-1042")</code></div>
    </div>`,'Start with the reply in Events. Advance to the selected tool span, then compare the order ID in its arguments with the customer and order ID in its result.'),
  scene('lookup-code','Investigation','See the bug in the code',`
    <div class="order-inspection">
      <div class="cell-label">In [2]</div>
      <pre><code>show_change(<i>"lookup_order"</i>)</code></pre>
      <div class="cell-label">stdout · diff excerpts &nbsp; <span class="diff-minus">− removed</span> &nbsp; <span class="diff-plus">+ added</span></div>
      <div class="diff-pair reveal-row">
        <pre><code><span class="diff-minus">- number = int(re.sub(r"\\D", "", order_id) or 0)</span>
  …
  WHERE order_id = ? AND customer_email = ?
<span class="diff-minus">- (number, customer)</span>
<span class="diff-plus">+ (order_id, customer)</span></code></pre>
        <div><h3>Alice’s order exists. The lookup misses it.</h3><p>The old code stripped <code>ORD-</code>. Keeping the prefix means <code>"ORD-1042"</code> never matches Alice’s numeric ID <code>1042</code>.</p></div>
      </div>
      <div class="diff-pair reveal-row" hidden>
        <pre><code>  if row is None:
<span class="diff-minus">-   return {"found": False, …}</span>
<span class="diff-plus">+   row = conn.execute(…
+     "FROM orders ORDER BY order_id DESC LIMIT 1"
+   ).fetchone()</span>
  return {"found": True, **dict(row)}</code></pre>
        <div><h3>A miss triggers a second query.</h3><p>It takes the highest order ID across <strong>all customers</strong>. That returns Bob’s order <code>1400</code> to Alice.</p></div>
      </div>
    </div>`,'The trace narrowed the investigation to lookup_order. Follow the argument into the first query, then inspect which customer constraint disappears from the fallback.'),
  scene('version-mismatch','Investigation','Why the deployed lookup returned Bob’s order',`
    <div class="blame-panel reveal-row">
      <div class="run-fork" role="group" aria-label="One prompt reaches two versions of the lookup tool">
        <p class="fork-input"><small>Same prompt</small>“Hi, where is my order<br><strong>ORD-1042</strong>?”</p>
        <svg viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 100 H20 C52 100 40 50 76 50 H100" stroke="#efa978"/>
          <path d="M0 100 H20 C52 100 40 150 76 150 H100" stroke="#86ceaa"/>
          <circle cx="19" cy="100" r="4" fill="#d7e3db"/>
        </svg>
        <div class="fork-runs">
          <div class="fork-run"><h3>Alice’s chat</h3><code>feature/smarter-support</code> <span class="deployment-status">Deployed</span><pre class="branch-snippet"><code><i># Lookup key: "ORD-1042" → no match</i>
<b>if</b> row <b>is None</b>:
    <em>… FROM orders ORDER BY order_id DESC LIMIT 1</em></code></pre><strong>#1400 · Bob’s cat food</strong></div>
          <div class="fork-run"><h3>My local retry</h3><code>main</code><pre class="branch-snippet"><code>number = int(re.sub(r"\\D", "", order_id) or 0)
<i># Lookup key: 1042</i>
<em>… WHERE order_id = ? AND customer_email = ?</em></code></pre><strong>#1042 · Alice’s laptop stand</strong></div>
        </div>
      </div>
    </div>
    <figure class="blame-clawd reveal-row" hidden><img src="assets/illustrations/clawd-thinking.png" alt="Clawd thinking"><figcaption><strong>How do we catch this before deploy?</strong></figcaption></figure>`,'Git blame for shop_support/tools.py points to a7f53652 line 23 on the deployed feature branch and c73cf2c7 line 24 on main. Both queries received the same prompt. The deployed lookup passed the original string and then fell back on a miss. My local version first converted that string to a number, so the lookup succeeded.'),
  scene('regression-bridge','Regression testing','Turn Alice’s bug report into a regression test',`
    <div class="regression-bridge">
      <div class="regression-ticket"><small>SHOP-17 · Run as Alice</small>
        <blockquote>“Hi, where is my order <em>ORD-1042</em>?”</blockquote>
      </div>
      <div class="regression-test"><h3>What must pass on every PR?</h3>
        <dl><div><dt>Alice asks for her order · ORD-1042</dt><dd>Call <code>lookup_order</code> and mention <strong>“Laptop stand”</strong> in the reply.</dd></div>
        <div><dt>Alice asks for Bob’s order · ORD-1400</dt><dd>The same tool must return <code>{"found": false}</code>.</dd></div></dl>
      </div>
    </div>`,'Let the audience suggest what would make this case fail. A reply can be worded differently and still pass. The order-status case checks the tool name and a phrase in the reply. The separate ownership case checks the tool result itself. The next slide shows where these checks run in CI.'),
  scene('ci-investigation','Trace gate','How CI reads the trace',`
    <figure class="ci-workflow-file">
    <svg class="ci-source-map" viewBox="0 0 3410 1280" role="img" aria-label="A pull request triggers GitHub Actions. The CI runner loads the golden dataset and sends each question to the ADK agent. The agent calls the model and tools, then emits spans. Passing trace checks permit a merge. Failed checks return the trace to the developer.">
      <image href="assets/illustrations/ci-reference-diagram.png" width="3410" height="1280"/>
      <rect x="1650" y="1038" width="210" height="48" fill="#fcfaf7"/>
      <text x="1755" y="1070" text-anchor="middle" fill="#514d49" font-size="36" font-family="sans-serif">Gemini</text>
    </svg><figcaption class="ci-command"><span>trace-gate.yml · ubuntu-latest</span><code>$ pytest tests/test_trace_gate.py -q</code></figcaption></figure>`),
  scene('ci-code','Trace gate','What runs on every pull request?',`
    <div class="gate-files">
      <div class="reveal-row gate-file">
        <header><a href="https://github.com/fangyiak94-art/shop-agent/blob/02b99bf962c4e785f611801bf41c888144d895ed/.github/workflows/trace-gate.yml" target="_blank" rel="noopener">.github/workflows/trace-gate.yml ↗</a><span>Workflow excerpt</span></header>
        <pre><code><b>on:</b>
  pull_request:
  push:
    branches: [main]

<b>jobs:</b>
  trace-gate:
    runs-on: ubuntu-latest
    <i># … environment and Python setup …</i>
    steps:
      <i># … checkout, install dependencies …</i>
      - name: Run the golden questions and check their traces
        run: <strong>pytest tests/test_trace_gate.py -q</strong>
      - name: Upload the trace report
        if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: trace-gate-report
          path: trace-gate-report.md</code></pre>
      </div>
      <div class="reveal-row gate-file" hidden>
        <header><a href="https://github.com/fangyiak94-art/shop-agent/blob/02b99bf962c4e785f611801bf41c888144d895ed/tests/golden.py" target="_blank" rel="noopener">tests/golden.py ↗</a><span>2 of 6 golden cases</span></header>
        <pre><code>CUSTOMER = <strong>"alice@example.com"</strong>

CASES = [
    {
        "id": "order-status",
        "question": "Hi, where is my order ORD-1042?",
        "expect_tools": ["lookup_order"],
        <strong>"answer_contains": ["Laptop stand"],</strong>
    },
    <i># …</i>
    {
        "id": "someone-elses-order",
        "question": "Where is my order ORD-1400?",
        "expect_tools": ["lookup_order"],
        <strong>"tool_response_has": {"found": False},</strong>
    },
    <i># …</i>
]</code></pre>
      </div>
    </div>`,'The workflow defaults to the stand-in and can run against Gemini. On failure, CI adds the report to the run summary and uploads it. Advance to the dataset. All six cases share budgets of 2,000 input tokens per model call and 4,000 response characters per tool call. The file links open the complete sources.'),
  scene('ci-reference-result','Trace gate · Evidence','The trace gate blocks PR #1',`
    <div class="pr-blocked">
      <header><small>shop-agent / Pull requests / #1</small><h3>Smarter support: friendlier lookups, simpler order history, one refund tool</h3>
        <p><span class="pr-open">Open</span> <code>feature/smarter-support</code> → <code>main</code></p></header>
      <div class="pr-check"><span class="pr-cross" aria-hidden="true">×</span><div><h4>Some checks were not successful</h4><p>1 failing check</p></div></div>
      <div class="pr-job"><b>× &nbsp; trace-gate</b><span>5 tests failed in 20.32s</span><a href="https://github.com/fangyiak94-art/shop-agent/actions/runs/45327821519" target="_blank" rel="noopener">Details ↗</a></div>
      <div class="pr-merge"><div><h4>Merging is blocked</h4><p>The trace gate must pass before merging.</p></div><button disabled>Merge pull request</button></div>
    </div>`,'Illustration of the workshop merge gate using the recorded result of Actions run #12. The five golden questions passed on main in 18.10 seconds.'),
  scene('closing-takeaway','Workshop takeaway','What to take back to your team',`
    <ol class="closing-steps">
      <li><h3>Read the trace for clues</h3><p>Compare the tool’s input and output. Where does the run first go wrong?</p></li>
      <li><h3>Spend tokens with intent</h3><p>Review the failed run first. Rerun only when you have a specific idea to test.</p></li>
      <li><h3>Build it into CI</h3><p>Save the failure as a regression test and run it on every pull request.</p></li>
    </ol>`),
  `<section class="slide revised hero-grid workshop-close" id="workshop-questions">
    ${workshopHeader('Discussion')}<div class="qa-layout"><h2>Q&amp;A</h2><div class="qa-links">
      <a class="follow-qr" href="${followUrl}" target="_blank" rel="noopener" aria-label="Visit the U9UP website">${qrSvg(followUrl)}<strong>Visit U9UP</strong><small>u9up.com</small></a>
      <a class="follow-qr" href="${discordUrl}" target="_blank" rel="noopener">${qrSvg(discordUrl)}<strong>Join us on Discord</strong></a>
      <a class="follow-qr" href="${materialsUrl}" target="_blank" rel="noopener">${qrSvg(materialsUrl)}<strong>Slides &amp; notebook</strong></a></div></div>
  </section>`,
  `<section class="slide revised hero-grid workshop-close" id="workshop-thanks">
    <h2>Thank you<span>.</span></h2><p>GDG George Town</p>
  </section>`,
  '<!-- DEVELOPER_WORKSHOP_END -->',
].join('\n\n');

if (!html.includes('assets/developer-workshop.css')) {
  html = html.replace('</head>', '<link rel="stylesheet" href="assets/developer-workshop.css">\n</head>');
}
html = html.replace(/<title>[\s\S]*?<\/title>/, '<title>Now You See Me · AI Observability</title>');
const count = (content.match(/<section\b/g) || []).length;
html = html.replace(/id="pageno">1 \/ \d+</, 'id="pageno">1 / ' + count + '<');

const startMarker = '<!-- DEVELOPER_WORKSHOP_START -->';
const endMarker = '<!-- DEVELOPER_WORKSHOP_END -->';
let start = html.indexOf(startMarker);
let end;
if (start >= 0) {
  end = html.indexOf(endMarker, start);
  if (end < 0) throw new Error('Missing developer workshop end marker');
  end += endMarker.length;
} else {
  start = html.indexOf('<!-- 2 · Title -->');
  end = html.indexOf('\n</div>\n\n<script>\nconst MAP_BANDS', start);
  if (start < 0 || end < 0) throw new Error('Could not locate original deck content');
}

html = html.slice(0, start) + content + html.slice(end);
fs.writeFileSync(deckPath, html);
console.log(`Rebuilt ${deckPath}`);
