// The page for CORVAX's Android test app (github.com/sloev/CORVAX/issues/29). It talks to 127.0.0.1 only.
const $ = id => document.getElementById(id), sleep = ms => new Promise(r => setTimeout(r, ms))
const PORT = 4797, opened = performance.now(), log = []
let peer = location.hash.slice(1), on = false, n = 0, ok = 0, lost = 0, lastGood = 0, longest = 0, path = '', allowed = '?', first = null, waiting = 0, back = 0
if (/^[a-z0-9]{52}$/.test(peer)) localStorage.peer = peer; else peer = localStorage.peer || ''

const show = (id, text, cls = '') => { $(id).textContent = text; $(id).className = cls }
function note (s) { log.unshift(`${new Date().toLocaleTimeString()}  ${s}`); log.length = Math.min(log.length, 100); $('log').textContent = log.join('\n') }
const secs = ms => ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`

function open () {
  return new Promise((resolve, reject) => {
    const w = new WebSocket(`ws://127.0.0.1:${PORT}/`)
    w.onopen = () => resolve(w)
    w.onerror = () => reject(new Error('no answer'))
  })
}
// One question at a time; the answer to it, or an error when the connection ends or stays silent.
function ask (w, q, within = 40000) {
  return new Promise((resolve, reject) => {
    // it may have ended since the last question, and sending would then fail silently: Chrome ends it for a page in the background
    if (w.readyState !== 1) return reject(new Error('closed'))
    const t = setTimeout(() => { w.close(); reject(new Error('no answer')) }, within)
    w.onclose = () => { clearTimeout(t); reject(new Error('closed')) }
    w.onmessage = e => { clearTimeout(t); resolve(JSON.parse(e.data)) }
    w.send(JSON.stringify(q))
  })
}
async function permission () {
  for (const name of ['loopback-network', 'local-network-access']) try { return (await navigator.permissions.query({ name })).state } catch {}
  return 'this browser has none'
}

async function session () {
  const t = performance.now(), w = await open()
  show('app', `works (${secs(performance.now() - t)})`, 'good')
  $('say').textContent = peer ? 'The app answers. Looking for the computer at home…' : 'The app answers. Open the link from your computer to test the rest.'
  note('reached the app on this phone')
  await ask(w, { t: 'echo' })
  while (on) {
    if (!peer) { show('home', 'open the link from the computer'); await ask(w, { t: 'echo' }) } else {
      const a = await ask(w, { t: 'ping', to: peer, n: ++n })
      if (a.ok) {
        ok++
        if (first === null) { first = performance.now() - opened; note(`first reply ${secs(first)} after opening the page`) }
        else if (waiting) { const t = performance.now() - waiting; back = Math.max(back, t); note(`replies again after ${secs(t)}`) }
        waiting = 0
        $('say').textContent = 'Everything works. Now switch between Wi-Fi and mobile data, and wait for the replies to come back.'
        if (lastGood) longest = Math.max(longest, performance.now() - lastGood)
        lastGood = performance.now()
        if (a.path !== path) { path = a.path; note(`${path}, ${a.ms} ms`) }
        show('home', `${a.path}, ${a.ms} ms`, 'good')
      } else { lost++; waiting ||= performance.now(); const why = a.error.startsWith('no record') ? 'not found: is it running?' : a.error; show('home', why, 'bad'); note(`no reply: ${why}`) }
      show('pause', longest ? secs(longest) : '–'); show('count', `${ok} back, ${lost} lost`)
    }
    await sleep(2000)
  }
  w.close()
}
async function run () {
  if (on) return
  on = true
  $('start').textContent = 'Stop'
  for (let wait = 500; on; wait = Math.min(wait * 2, 5000)) {
    const t = performance.now()
    try { await session() } catch (e) {
      waiting ||= performance.now()
      allowed = await permission()
      show('app', allowed === 'denied' ? 'blocked by the browser' : 'no answer', 'bad')
      $('say').textContent = allowed === 'denied' ? 'The browser blocked it. Allow access to apps on this device in the site settings (tap the icon left of the address).' : 'No answer. Is the test app open?'
      if (performance.now() - t > 5000) wait = 500
      note(`the app: ${e.message} (permission: ${allowed})`)
    }
    if (on) await sleep(wait)
  }
}
$('start').onclick = () => { if (on) { on = false; $('start').textContent = 'Start' } else { lastGood = 0; run() } }
$('copy').onclick = async () => {
  const report = [`CORVAX phone test, ${new Date().toISOString()}`, navigator.userAgent, `installed: ${matchMedia('(display-mode: standalone)').matches}, permission: ${await permission()}`,
    `app: ${$('app').textContent}`, `home: ${$('home').textContent}`, `longest pause: ${$('pause').textContent}`, `replies: ${$('count').textContent}`,
    `first reply after opening: ${first === null ? '–' : secs(first)}, longest wait after coming back or an error: ${back ? secs(back) : '–'}`, '', ...log].join('\n')
  try { await navigator.clipboard.writeText(report); $('copy').textContent = 'Copied' } catch { $('log').textContent = report }
  setTimeout(() => { $('copy').textContent = 'Copy the report' }, 2000)
}
// Time the page spends in the background doesn't count as a pause, but the wait after it does
document.addEventListener('visibilitychange', () => { note(document.hidden ? 'page hidden' : 'page shown'); lastGood = 0; if (on && !document.hidden) waiting ||= performance.now() })
// Once allowed, start by itself: that is what a paired app would do
permission().then(p => { allowed = p; if (p === 'granted') run() })
