// Tries the real CORVAX app: the local bridge of CORVAX SPEC §17. The peer's address is in the link's fragment.
const $ = id => document.getElementById(id), to = location.hash.slice(1), KEY = 'corvax-app-test ' + to
const saved = JSON.parse(localStorage[KEY] || '{}'), keep = o => localStorage[KEY] = JSON.stringify(Object.assign(saved, o))
let ws, replies = 0, sent = 0, pong = 0, timer
const say = s => { $('say').textContent = s }
const log = s => { $('log').textContent = new Date().toLocaleTimeString('en-GB') + '  ' + s + '\n' + $('log').textContent.slice(0, 8000) }

function next() { sent = Date.now(); if (ws?.readyState === 1) ws.send(JSON.stringify({ t: 'send', id: 1, d: 'x' + sent })) }
function open() {
  clearTimeout(timer)
  if (!saved.ask) keep({ ask: Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('') })
  const w = ws = new WebSocket('ws://127.0.0.1:4799/bridge')
  let stop = false
  w.onopen = () => { log('the app answers'); w.send(JSON.stringify({ t: 'hello', v: 1, to, ap: 'corvax-test/1', ask: saved.ask, token: saved.token, page: location.href })) }
  w.onclose = () => { if (w !== ws) return; ws = null; log('closed'); if (!stop) timer = setTimeout(open, 2000) }
  w.onmessage = e => {
    if (w !== ws) return
    const m = JSON.parse(e.data)
    if (m.t === 'pong') { pong = Date.now(); return }
    if (m.t === 'data') { if (m.d === 'x' + sent) { log(`reply ${++replies} in ${Date.now() - sent} ms`); say(`It works: ${replies} replies`); setTimeout(next, 2000) } return }
    if (m.t === 'sent') return
    log(m.t + ' ' + (m.state || m.why || '') + ' ' + (m.path || ''))
    if (m.t === 'ask') say('Allow this website in CORVAX.')
    if (m.t === 'grant') { keep({ token: m.token }); say('Allowed. Connecting…') }
    if (['refused', 'removed', 'bad', 'busy', 'replaced'].includes(m.t)) { stop = true; if (m.t !== 'busy' && m.t !== 'replaced') { delete saved.token; delete saved.ask; keep({}) } say(`The app says: ${m.t}. Tap Start to try again.`) }
    if (m.t === 'state' && m.state === 'connected') next()
  }
}
$('start').onclick = () => { if (!ws) open() }
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return
  if (!ws) { if (saved.token) open(); return }      // the Open button in the app brings back this tab, without loading it again
  const w = ws, at = Date.now()
  if (w.readyState === 1) w.send('{"t":"ping"}')
  setTimeout(() => { if (ws === w && pong < at) { log('no answer after coming back: opening again'); ws = null; w.close(); open() } }, 2000)
})
if (!/^[a-z0-9]{40,64}$/.test(to)) { $('start').disabled = true; say('The link lacks the address of a computer.') } else if (saved.token) open()
