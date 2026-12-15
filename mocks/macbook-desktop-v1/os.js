// macbook-desktop-v1: the Mac desktop inside the laptop. Everything it says comes from content/macbook-desktop.md
// (+ reading.md, home-cynthia.md, home-prose.md). Drawn at a fixed 1000 x 688 and scaled by app.js.
// window.MacOS(root) -> Promise<{ open(appId), snapshot(), setScale(k), copy }>
// opts.extra: [{ id, title, icon (svg inner, 64 box), size: [w, h], max, body(el, rec) }] apps added at the front of the dock (v2's site window)
window.MacOS = async function MacOS(root, opts = {}) {
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
  const pub = (p) => (p && p.startsWith('/') ? '/public' + p.split('/').map(encodeURIComponent).join('/').replace(/%2F/g, '/') : p)
  const get = async (p) => { try { const r = await fetch(p); return r.ok ? await r.text() : '' } catch (e) { return '' } }
  const strip = (md) => md.replace(/^---[\s\S]*?---/, '').replace(/<!--[\s\S]*?-->/g, '')
  const inline = (s) => esc(s).replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
  // `# Section` -> { kv, list, subs: [{ name, kv, list }] }
  const parse = (md) => {
    const out = {}; let sec = null, sub = null
    for (const l of strip(md).split(/\r?\n/)) {
      let m
      if ((m = l.match(/^# (.+)$/))) { sec = out[m[1].trim()] = { kv: {}, list: [], subs: [] }; sub = null; continue }
      if (!sec) continue
      if ((m = l.match(/^## (.+)$/))) { sub = { name: m[1].trim(), kv: {}, list: [] }; sec.subs.push(sub); continue }
      const tgt = sub || sec
      if ((m = l.match(/^- (.+)$/))) { tgt.list.push(m[1].trim()); continue }
      if ((m = l.match(/^([A-Za-z][\w -]*?):\s?(.*)$/))) tgt.kv[m[1].trim().toLowerCase()] = m[2].trim()
    }
    return out
  }

  const [deskMd, readingMd, cynMd, home] = await Promise.all([
    get('/content/macbook-desktop.md'), get('/content/reading.md'), get('/content/home-cynthia.md'),
    window.loadHomeProse ? window.loadHomeProse('home-mix-d') : Promise.resolve({ cards: {} })])
  const C = parse(deskMd), cyn = parse(cynMd)
  const ui = C.UI?.kv || {}
  const sec = (k) => C[k] || { kv: {}, list: [], subs: [] }
  const extra = opts.extra || []
  const apps = [...extra.map((a) => ({ id: a.id, title: a.title || ui[a.titleKey] || a.id })), ...sec('Dock').subs.map((s) => ({ id: s.name, title: s.kv.title || s.name }))]
  const title = (id) => apps.find((a) => a.id === id)?.title || id

  // Case studies for Finder: Work tab of home-cynthia, titles from home-prose cards (+ side projects)
  const cards = { ...(home.cards || {}) }
  for (const s of cyn['Side projects']?.subs || []) cards[s.name] = { title: s.kv.title, blurb: s.kv.blurb }
  const folders = (cyn.Tabs?.subs || []).map((t) => ({ name: t.name, items: t.list.map((l) => l.split('·').map((x) => x.trim())).filter(([id]) => cards[id]) }))

  // ---------- Icons. Spotify, Steam, Telegram, Safari and Messages use the real logos (Simple Icons, CC0);
  // Finder, Notes, Photos and Calendar are drawn after the macOS icons.
  const ico = {
    finder: '<rect width="64" height="64" rx="15" fill="#4fa3f0"/><path d="M32 0h17a15 15 0 0 1 15 15v34a15 15 0 0 1-15 15H32z" fill="#e9f2fb"/><path d="M32 0c-5 14-6 30-2 46" stroke="#1d4f86" stroke-width="2.5" fill="none"/><circle cx="20" cy="24" r="3" fill="#1d4f86"/><circle cx="44" cy="24" r="3" fill="#1d4f86"/><path d="M16 42q16 10 32 0" stroke="#1d4f86" stroke-width="2.5" fill="none" stroke-linecap="round"/>',
    notes: '<rect width="64" height="64" rx="15" fill="#fffdf6"/><path d="M0 15A15 15 0 0 1 15 0h34a15 15 0 0 1 15 15v5H0z" fill="#f6c843"/><g stroke="#d9d4c7" stroke-width="2"><path d="M10 32h44M10 41h44M10 50h44"/></g>',
    messages: "<defs><linearGradient id=\"msg\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#6df26d\"/><stop offset=\"1\" stop-color=\"#0fc32f\"/></linearGradient></defs><rect width=\"64\" height=\"64\" rx=\"15\" fill=\"url(#msg)\"/><path transform=\"translate(10.88 10.88) scale(1.7600)\" fill=\"#fff\" d=\"M5.285 0A5.273 5.273 0 0 0 0 5.285v13.43A5.273 5.273 0 0 0 5.285 24h13.43A5.273 5.273 0 0 0 24 18.715V5.285A5.273 5.273 0 0 0 18.715 0ZM12 4.154a8.809 7.337 0 0 1 8.809 7.338A8.809 7.337 0 0 1 12 18.828a8.809 7.337 0 0 1-2.492-.303A8.656 7.337 0 0 1 5.93 19.93a9.929 7.337 0 0 0 1.54-2.155 8.809 7.337 0 0 1-4.279-6.283A8.809 7.337 0 0 1 12 4.154\"/>",
    photos: '<rect width="64" height="64" rx="15" fill="#fff"/><g opacity=".85">' + ['#f5a623', '#f8d84a', '#8bd35a', '#47c3b8', '#4aa3ee', '#8b76e8', '#ee5f9b', '#f0603f'].map((c, i) => `<ellipse cx="32" cy="20" rx="7" ry="12" fill="${c}" transform="rotate(${i * 45} 32 32)"/>`).join('') + '</g>',
    music: "<rect width=\"64\" height=\"64\" rx=\"15\" fill=\"#121212\"/><path transform=\"translate(8.96 8.96) scale(1.9200)\" fill=\"#1ED760\" d=\"M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z\"/>",
    safari: "<rect width=\"64\" height=\"64\" rx=\"15\" fill=\"#fff\"/><path transform=\"translate(6.40 6.40) scale(2.1333)\" fill=\"#1a8cff\" d=\"M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm-.004.953h.006c.063 0 .113.05.113.113v1.842c0 .063-.05.113-.113.113h-.006a.112.112 0 0 1-.113-.113V1.066c0-.063.05-.113.113-.113zm-.941.041c.056.001.104.046.11.104l.077.918a.112.112 0 0 1-.101.12h-.01a.11.11 0 0 1-.12-.1l-.08-.919a.112.112 0 0 1 .102-.12h.01l.012-.003zm1.892 0H12.965a.113.113 0 0 1 .103.121l-.08.92a.111.111 0 0 1-.12.102h-.009a.111.111 0 0 1-.101-.121l.078-.92a.112.112 0 0 1 .111-.102zm-2.838.123a.11.11 0 0 1 .106.092l.32 1.818c.01.06-.03.119-.09.13l-.01.001a.111.111 0 0 1-.128-.09l-.32-1.818a.111.111 0 0 1 .09-.129l.01-.002a.103.103 0 0 1 .022-.002zm3.784.002h.021l.008.002c.061.01.102.07.092.131l-.32 1.814c-.011.062-.07.101-.132.09h-.005a.113.113 0 0 1-.092-.13l.32-1.815a.111.111 0 0 1 .108-.092zm-4.715.203c.048.002.09.035.103.084l.239.893a.112.112 0 0 1-.079.139l-.005.001a.114.114 0 0 1-.14-.08l-.237-.894a.11.11 0 0 1 .078-.137l.006-.002a.123.123 0 0 1 .035-.004zm5.644 0a.11.11 0 0 1 .033.004l.006.002c.06.016.097.079.08.139l-.24.892a.112.112 0 0 1-.137.08l-.005-.002a.114.114 0 0 1-.08-.138l.24-.893a.112.112 0 0 1 .103-.084zm-6.562.285a.11.11 0 0 1 .107.073L9 3.42a.107.107 0 0 1-.064.139l-.012.005a.11.11 0 0 1-.14-.066L8.15 1.76a.11.11 0 0 1 .065-.14l.014-.005a.106.106 0 0 1 .03-.008zm7.469.002c.014 0 .028.001.042.006l.012.006c.057.02.087.082.067.139l-.633 1.738a.11.11 0 0 1-.14.066l-.013-.003A.11.11 0 0 1 15 3.42l.633-1.738a.108.108 0 0 1 .096-.073zm-8.352.366a.112.112 0 0 1 .105.064l.393.838a.112.112 0 0 1-.055.148l-.008.004a.11.11 0 0 1-.146-.054l-.395-.838a.112.112 0 0 1 .055-.149l.008-.004a.11.11 0 0 1 .043-.01zm9.246 0a.11.11 0 0 1 .043.01l.006.003a.11.11 0 0 1 .053.149l-.391.838a.112.112 0 0 1-.148.054l-.006-.002a.112.112 0 0 1-.055-.148l.393-.84a.112.112 0 0 1 .105-.064zm-10.092.44c.04-.002.08.018.102.056l.922 1.597a.113.113 0 0 1-.041.155l-.006.002a.113.113 0 0 1-.154-.041l-.922-1.598a.113.113 0 0 1 .04-.154l.007-.002a.11.11 0 0 1 .052-.016zm10.94.001c.018 0 .035.004.052.014l.004.002a.114.114 0 0 1 .041.156l-.923 1.596a.114.114 0 0 1-.157.04l-.004-.001a.112.112 0 0 1-.04-.155l.925-1.595a.113.113 0 0 1 .102-.057zM5.729 2.93a.11.11 0 0 1 .093.047l.532.753a.114.114 0 0 1-.028.159l-.004.002a.114.114 0 0 1-.158-.028l-.531-.752a.114.114 0 0 1 .027-.158l.006-.002a.113.113 0 0 1 .063-.021zm12.542 0a.11.11 0 0 1 .063.02l.006.003a.112.112 0 0 1 .027.156l-.531.756a.112.112 0 0 1-.156.028l-.006-.004a.112.112 0 0 1-.028-.157l.532-.755a.11.11 0 0 1 .093-.047zm.747.578a.11.11 0 0 1 .08.027l.006.004c.047.04.053.111.013.158L17.932 5.11a.11.11 0 0 1-.157.016l-.005-.006a.11.11 0 0 1-.014-.156l1.185-1.414a.114.114 0 0 1 .077-.041zM4.984 3.51a.11.11 0 0 1 .077.039L6.244 4.96a.112.112 0 0 1-.014.158l-.003.004a.112.112 0 0 1-.159-.014L4.883 3.697a.112.112 0 0 1 .013-.158l.006-.004a.111.111 0 0 1 .082-.025zm-.714.64c.027 0 .055.01.076.032l.658.66a.107.107 0 0 1 0 .152l-.01.01a.107.107 0 0 1-.152 0l-.66-.658a.11.11 0 0 1 0-.155l.01-.01a.111.111 0 0 1 .078-.03zm15.462 0c.028 0 .055.01.077.032l.007.007a.109.109 0 0 1 0 .155l-.658.66a.109.109 0 0 1-.154 0l-.008-.008a.109.109 0 0 1 0-.154l.658-.66a.11.11 0 0 1 .078-.032zm.707.66c.038 0 .071.02.092.075a.112.112 0 0 1-.023.117l-7.606 8.08c-3.084 2.024-6.149 4.04-9.222 6.05-.078.051-.17.082-.211-.028a.112.112 0 0 1 .023-.118l7.594-8.08c3.084-2.023 6.161-4.039 9.234-6.049a.247.247 0 0 1 .12-.046zm-16.824.045a.109.109 0 0 1 .08.026l1.416 1.187a.11.11 0 0 1 .014.157l-.006.005a.11.11 0 0 1-.156.014L3.549 5.057a.109.109 0 0 1-.014-.155l.006-.007a.108.108 0 0 1 .074-.04zm17.336.756c.036 0 .072.017.094.05l.004.003a.114.114 0 0 1-.028.158l-.753.53a.112.112 0 0 1-.157-.028l-.004-.004a.114.114 0 0 1 .028-.158l.754-.53a.113.113 0 0 1 .062-.02zm-17.904.002c.02 0 .042.007.06.02l.76.531c.05.035.06.103.026.152l-.006.01a.109.109 0 0 1-.153.026l-.76-.532a.109.109 0 0 1-.025-.152l.006-.01a.108.108 0 0 1 .092-.045zm-.512.803c.018 0 .036.006.053.016l1.596.923a.111.111 0 0 1 .04.153l-.003.006a.111.111 0 0 1-.153.04L2.473 6.63a.111.111 0 0 1-.041-.152l.004-.006a.11.11 0 0 1 .1-.055zm18.932 0a.11.11 0 0 1 .1.055l.001.004a.113.113 0 0 1-.04.154l-1.596.926a.113.113 0 0 1-.155-.041l-.002-.004a.113.113 0 0 1 .041-.155l1.596-.925a.115.115 0 0 1 .055-.014zm-19.373.846c.014 0 .029.003.043.01l.838.392a.11.11 0 0 1 .052.147l-.004.01a.11.11 0 0 1-.146.052l-.838-.393a.11.11 0 0 1-.053-.146l.004-.01a.109.109 0 0 1 .104-.062zm19.81.002a.11.11 0 0 1 .106.062l.002.008a.11.11 0 0 1-.053.146l-.838.393a.11.11 0 0 1-.146-.053l-.004-.008a.11.11 0 0 1 .052-.146l.838-.393a.11.11 0 0 1 .043-.01zm-20.183.88c.014 0 .028.001.043.006l1.732.631a.112.112 0 0 1 .067.145l-.002.006a.11.11 0 0 1-.143.066l-1.732-.63a.113.113 0 0 1-.069-.145l.002-.004a.115.115 0 0 1 .102-.074zm20.549 0a.113.113 0 0 1 .11.075l.003.004a.115.115 0 0 1-.069.146l-1.732.629a.112.112 0 0 1-.145-.066l-.001-.006a.113.113 0 0 1 .068-.145l1.732-.63a.11.11 0 0 1 .034-.006zm-20.836.909a.11.11 0 0 1 .033.004l.892.24c.06.016.096.077.08.137l-.002.007a.11.11 0 0 1-.136.079l-.895-.239a.113.113 0 0 1-.078-.138l.002-.006a.113.113 0 0 1 .104-.084zm21.13.002a.115.115 0 0 1 .106.084v.004a.112.112 0 0 1-.078.138l-.893.239a.112.112 0 0 1-.138-.079v-.005a.112.112 0 0 1 .078-.14l.892-.237a.11.11 0 0 1 .033-.004zm-21.335.93.023.001 1.814.323c.062.01.101.069.09.13v.006a.111.111 0 0 1-.13.09l-1.815-.322a.113.113 0 0 1-.092-.131l.002-.006a.11.11 0 0 1 .108-.092zm21.519.001h.022c.052.002.1.038.109.092v.006c.01.062-.03.12-.092.13l-1.814.321a.113.113 0 0 1-.131-.092v-.005a.113.113 0 0 1 .092-.131l1.814-.32zm-21.644.944h.011l.922.084a.11.11 0 0 1 .102.119l-.002.01a.11.11 0 0 1-.121.1l-.922-.083a.11.11 0 0 1-.1-.12v-.009a.111.111 0 0 1 .11-.101zm21.779.002h.012c.056 0 .106.043.11.101v.008a.111.111 0 0 1-.1.121l-.923.08a.111.111 0 0 1-.12-.101v-.008a.111.111 0 0 1 .1-.121l.92-.08zm-11.82.73L6.091 16.95c2.02-1.324 4.039-2.646 6.066-3.976l-1.095-1.31zm11.87.219c.063 0 .114.05.114.113v.004c0 .063-.05.113-.113.113l-1.844.004a.113.113 0 0 1-.113-.113v-.004c0-.063.05-.113.113-.113l1.844-.004zm-21.869.002h1.844c.062 0 .112.05.112.111v.008c0 .062-.05.111-.112.111H1.064a.111.111 0 0 1-.11-.111v-.008c0-.061.049-.111.11-.111zm.952.875h.011a.11.11 0 0 1 .11.101v.006a.111.111 0 0 1-.102.121l-.922.08a.11.11 0 0 1-.119-.101l-.002-.006a.111.111 0 0 1 .102-.121l.922-.08zm19.955 0h.011l.922.08a.11.11 0 0 1 .102.119v.008a.112.112 0 0 1-.121.101l-.922-.08a.11.11 0 0 1-.102-.119v-.008a.111.111 0 0 1 .11-.101zm-18.924.705c.053.001.098.04.107.094l.002.004c.011.061-.03.12-.092.13l-1.812.32a.113.113 0 0 1-.13-.091v-.004a.115.115 0 0 1 .09-.133l1.811-.318a.117.117 0 0 1 .024-.002zm17.902 0c.008 0 .016 0 .024.002l1.816.32c.061.011.1.07.09.131v.004a.113.113 0 0 1-.131.092l-1.816-.32a.112.112 0 0 1-.09-.131v-.004a.113.113 0 0 1 .107-.094zM2.332 14.477a.11.11 0 0 1 .104.082l.002.005c.016.06-.02.121-.08.137l-.891.24a.112.112 0 0 1-.137-.08l-.002-.006a.112.112 0 0 1 .08-.136l.89-.239a.112.112 0 0 1 .034-.003zm19.332 0c.011 0 .024 0 .035.003l.893.239c.06.016.096.077.08.136l-.002.006a.111.111 0 0 1-.137.078l-.894-.238a.111.111 0 0 1-.078-.137l.002-.005a.109.109 0 0 1 .101-.082zm-18.213.517a.11.11 0 0 1 .11.074l.002.004a.112.112 0 0 1-.067.145l-1.732.63a.113.113 0 0 1-.145-.068l-.002-.004a.113.113 0 0 1 .069-.144L3.418 15a.11.11 0 0 1 .033-.006zm17.086 0c.015 0 .029 0 .043.006l1.734.63a.111.111 0 0 1 .067.143l-.002.008a.111.111 0 0 1-.143.067l-1.734-.631a.111.111 0 0 1-.066-.143l.002-.008a.111.111 0 0 1 .1-.072zM2.92 16.117a.109.109 0 0 1 .103.063l.004.01a.108.108 0 0 1-.052.144l-.838.393a.11.11 0 0 1-.147-.055l-.004-.008a.11.11 0 0 1 .053-.146l.838-.391a.112.112 0 0 1 .043-.01zm18.158 0a.11.11 0 0 1 .043.01l.838.39c.056.027.08.093.055.149l-.002.004a.112.112 0 0 1-.149.055l-.838-.391a.112.112 0 0 1-.054-.148l.002-.004a.112.112 0 0 1 .105-.065zm-16.957.315c.04-.001.078.02.1.056l.004.004a.11.11 0 0 1-.041.153l-1.596.921a.113.113 0 0 1-.154-.04l-.002-.005a.113.113 0 0 1 .04-.154l1.596-.922a.109.109 0 0 1 .053-.013zm15.756 0c.018 0 .036.004.053.013l1.597.924a.11.11 0 0 1 .041.152l-.002.004a.11.11 0 0 1-.152.041l-1.598-.921a.113.113 0 0 1-.04-.155l.001-.002a.111.111 0 0 1 .1-.056zm.328 1.193a.11.11 0 0 1 .06.021l.758.534c.05.035.061.102.026.152l-.004.008a.111.111 0 0 1-.154.027l-.756-.535a.109.109 0 0 1-.028-.152l.006-.008a.11.11 0 0 1 .092-.047zm-16.412.002c.035 0 .072.016.094.047l.004.008a.109.109 0 0 1-.028.152l-.756.531a.108.108 0 0 1-.152-.025l-.006-.008a.109.109 0 0 1 .028-.152l.755-.534a.107.107 0 0 1 .061-.019zm15.162.102a.112.112 0 0 1 .082.025l1.414 1.187a.11.11 0 0 1 .014.157l-.004.004a.113.113 0 0 1-.158.013L18.89 17.93a.11.11 0 0 1-.014-.157l.004-.005a.108.108 0 0 1 .074-.04zm-12.812 1.12a.11.11 0 0 1 .08.026l.007.008a.11.11 0 0 1 .014.154L5.06 20.451a.11.11 0 0 1-.155.012l-.008-.006a.11.11 0 0 1-.013-.154l1.185-1.414a.11.11 0 0 1 .075-.04zm11.703 0c.032 0 .065.015.088.042l1.181 1.41c.04.048.035.12-.013.16l-.002.002a.114.114 0 0 1-.16-.014l-1.182-1.41a.114.114 0 0 1 .013-.16l.002-.002a.115.115 0 0 1 .073-.027zm-12.928.114c.027 0 .054.01.074.031l.014.012a.107.107 0 0 1 0 .15l-.662.66a.105.105 0 0 1-.149 0l-.011-.011a.105.105 0 0 1 0-.149l.66-.662a.105.105 0 0 1 .074-.031zm14.164 0c.027 0 .053.01.074.031l.66.662a.106.106 0 0 1 0 .15l-.011.012a.106.106 0 0 1-.15-.002l-.66-.66a.106.106 0 0 1 .001-.15l.01-.012a.108.108 0 0 1 .076-.031zm-11.627.797c.018 0 .034.006.05.015l.007.004a.11.11 0 0 1 .04.15l-.921 1.598a.11.11 0 0 1-.15.041l-.008-.004a.111.111 0 0 1-.04-.152l.922-1.596a.113.113 0 0 1 .1-.056zm9.088.002a.11.11 0 0 1 .1.054l.925 1.596a.113.113 0 0 1-.04.154h-.005a.11.11 0 0 1-.152-.039l-.926-1.595a.113.113 0 0 1 .041-.155l.004-.002a.108.108 0 0 1 .053-.013zm-10.285.324c.021 0 .043.008.062.021l.004.002c.051.036.063.106.028.157l-.53.755a.112.112 0 0 1-.156.028l-.004-.002a.112.112 0 0 1-.027-.156l.53-.756a.113.113 0 0 1 .093-.05zm11.484.002c.036 0 .072.015.094.047l.53.756c.035.05.023.12-.028.156l-.004.002a.112.112 0 0 1-.156-.028l-.53-.755a.112.112 0 0 1 .028-.157l.004-.002a.112.112 0 0 1 .062-.02zm-8.863.342a.11.11 0 0 1 .043.006l.012.005c.056.02.084.081.064.137l-.633 1.74a.105.105 0 0 1-.136.063l-.014-.004a.106.106 0 0 1-.065-.137l.633-1.74a.107.107 0 0 1 .096-.07zm6.232 0a.107.107 0 0 1 .106.07l.633 1.738a.107.107 0 0 1-.065.137l-.015.006a.107.107 0 0 1-.137-.065L15 20.578a.107.107 0 0 1 .064-.137l.014-.005a.117.117 0 0 1 .033-.006zm-4.695.41c.008 0 .014 0 .021.002l.006.002c.062.01.101.067.09.129l-.318 1.812a.113.113 0 0 1-.131.092l-.004-.002a.111.111 0 0 1-.092-.129l.32-1.812a.113.113 0 0 1 .108-.094zm3.146.002c.008-.002.015 0 .022 0a.111.111 0 0 1 .107.092l.32 1.812c.012.061-.03.12-.091.131l-.004.002a.113.113 0 0 1-.13-.092l-.321-1.812a.113.113 0 0 1 .092-.131l.005-.002zm-5.79.119a.11.11 0 0 1 .042.01l.004.002a.114.114 0 0 1 .055.15l-.393.834a.112.112 0 0 1-.148.055l-.004-.002a.112.112 0 0 1-.055-.149l.393-.836a.112.112 0 0 1 .105-.064zm8.458 0a.108.108 0 0 1 .104.062l.39.84a.11.11 0 0 1-.052.147l-.008.004a.11.11 0 0 1-.146-.055l-.391-.838a.11.11 0 0 1 .053-.146l.008-.004a.11.11 0 0 1 .042-.01zm-4.236.018H12c.063 0 .115.05.115.113l.002 1.84c0 .063-.05.113-.113.113h-.006a.113.113 0 0 1-.113-.113l-.004-1.838c0-.063.05-.115.113-.115zm-2.592.578c.011 0 .022 0 .034.004l.005.002c.06.016.095.077.079.136l-.24.893a.111.111 0 0 1-.137.078l-.006-.002a.111.111 0 0 1-.078-.137l.24-.89a.113.113 0 0 1 .103-.084zm5.196.002a.11.11 0 0 1 .103.082l.24.89a.11.11 0 0 1-.078.137l-.006.002a.11.11 0 0 1-.136-.078l-.24-.89a.11.11 0 0 1 .078-.138l.005-.002a.112.112 0 0 1 .034-.003zm-3.475.302h.01l.008.002c.061.006.107.06.101.121l-.08.92a.112.112 0 0 1-.121.102h-.008a.11.11 0 0 1-.1-.121l.08-.922a.111.111 0 0 1 .11-.102zm1.736 0h.02a.11.11 0 0 1 .107.102l.08.924a.11.11 0 0 1-.101.119l-.008.002a.11.11 0 0 1-.12-.102l-.08-.924a.112.112 0 0 1 .102-.12z\"/>",
    calendar: '<rect width="64" height="64" rx="15" fill="#fff"/><text x="32" y="20" text-anchor="middle" font-family="Figtree, sans-serif" font-size="11" font-weight="600" fill="#f2473f">' + new Date().toLocaleDateString('en', { weekday: 'short' }).toUpperCase() + '</text><text x="32" y="50" text-anchor="middle" font-family="Figtree, sans-serif" font-size="30" font-weight="500" fill="#2b3036">' + new Date().getDate() + '</text>',
    library: '<rect width="64" height="64" rx="15" fill="#fbeee6"/><rect x="10" y="46" width="44" height="4" rx="1" fill="#8a5d3b"/><rect x="13" y="18" width="8" height="28" rx="1" fill="#d98068"/><rect x="22" y="22" width="6" height="24" rx="1" fill="#3b2d2a"/><rect x="29" y="16" width="9" height="30" rx="1" fill="#7f9be0"/><rect x="39" y="20" width="5" height="26" rx="1" fill="#e9b04a"/><rect x="45" y="19" width="7" height="27" rx="1" transform="rotate(8 48 46)" fill="#b3604a"/>',
    steam: "<defs><linearGradient id=\"stg\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#1b2838\"/><stop offset=\"1\" stop-color=\"#0e1a2b\"/></linearGradient></defs><rect width=\"64\" height=\"64\" rx=\"15\" fill=\"url(#stg)\"/><path transform=\"translate(9.60 9.60) scale(1.8667)\" fill=\"#fff\" d=\"M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658c.545-.371 1.203-.59 1.912-.59.063 0 .125.004.188.006l2.861-4.142V8.91c0-2.495 2.028-4.524 4.524-4.524 2.494 0 4.524 2.031 4.524 4.527s-2.03 4.525-4.524 4.525h-.105l-4.076 2.911c0 .052.004.105.004.159 0 1.875-1.515 3.396-3.39 3.396-1.635 0-3.016-1.173-3.331-2.727L.436 15.27C1.862 20.307 6.486 24 11.979 24c6.627 0 11.999-5.373 11.999-12S18.605 0 11.979 0zM7.54 18.21l-1.473-.61c.262.543.714.999 1.314 1.25 1.297.539 2.793-.076 3.332-1.375.263-.63.264-1.319.005-1.949s-.75-1.121-1.377-1.383c-.624-.26-1.29-.249-1.878-.03l1.523.63c.956.4 1.409 1.5 1.009 2.455-.397.957-1.497 1.41-2.454 1.012H7.54zm11.415-9.303c0-1.662-1.353-3.015-3.015-3.015-1.665 0-3.015 1.353-3.015 3.015 0 1.665 1.35 3.015 3.015 3.015 1.663 0 3.015-1.35 3.015-3.015zm-5.273-.005c0-1.252 1.013-2.266 2.265-2.266 1.249 0 2.266 1.014 2.266 2.266 0 1.251-1.017 2.265-2.266 2.265-1.253 0-2.265-1.014-2.265-2.265z\"/>",
    telegram: "<rect width=\"64\" height=\"64\" rx=\"15\" fill=\"#fff\"/><path transform=\"translate(6.40 6.40) scale(2.1333)\" fill=\"#26A5E4\" d=\"M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z\"/>",
  }
  for (const a of extra) ico[a.id] = a.icon
  const icon = (id, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 64 64" aria-hidden="true">${ico[id] || ''}</svg>`

  // ---------- Desktop chrome
  const memories = (sec('Photos').subs.find((s) => /memor/i.test(s.name)) || { list: [] }).list
  root.innerHTML = `
    <div class="os-wall"><canvas class="os-pf" aria-hidden="true"></canvas></div>
    <div class="os-menu">
      <svg class="os-apple" viewBox="0 0 24 24" aria-hidden="true"><use href="#apple"/></svg>
      <b id="os-active">Finder</b>
      <span class="sp"></span>
      <button class="os-sbtn" id="os-fbtn" aria-label="${esc(ui.full)}" title="${esc(ui.full)} (F)"><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>
      <button class="os-sbtn" id="os-sbtn" aria-label="${esc(ui['search placeholder'])}"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg></button>
      <span id="os-clock"></span>
    </div>
    <button class="os-widget" data-app="photos" aria-label="${esc(title('photos'))}"><div class="kb" id="os-kb"></div></button>
    <div class="os-sticky" id="os-sticky" contenteditable="true" spellcheck="false">${esc(sec('Sticky').kv.text)}</div>
    <div class="os-wins" id="os-wins"></div>
    <nav class="os-dock" id="os-dock" aria-label="Dock">${apps.map((a) => `<button data-app="${a.id}" aria-label="${esc(a.title)}"><span class="tip">${esc(a.title)}</span>${icon(a.id)}<i class="dot"></i></button>`).join('')}</nav>
    <div class="os-spot" id="os-spot" hidden><div class="box"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg><input id="os-q" placeholder="${esc(ui['search placeholder'])}" autocomplete="off" spellcheck="false"></div><ul id="os-res"></ul></div>`
  const $ = (s) => root.querySelector(s)
  // Wallpaper: ASCII flowers (pixelflower.js), drawn wide enough to cover the desktop in full screen too
  if (window.PixelFlowers) {
    const draw = () => window.Motif.draw($('.os-pf'), 1200, 720, window.AsciiWalls ? window.AsciiWalls.get(window.AsciiWalls.current()).opts : { flowers: [] })
    draw(); document.fonts?.ready.then(draw); addEventListener('motifchange', draw)
  }
  const tick = () => { $('#os-clock').textContent = new Date().toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) }
  tick(); setInterval(tick, 20000)

  // Ken Burns slideshow (desktop widget + Photos memories): photos drift and cross-fade like iPhone Memories
  const kenBurns = (el, list) => {
    if (!list.length) return
    el.innerHTML = list.map((p, i) => `<img src="${esc(pub(p))}" alt="" style="--d:${i % 4}" loading="lazy">`).join('')
    const imgs = [...el.children]; let i = 0
    imgs[0].classList.add('on')
    return setInterval(() => { imgs[i].classList.remove('on'); i = (i + 1) % imgs.length; imgs[i].classList.add('on') }, 3800)
  }
  kenBurns($('#os-kb'), memories)

  // Sticky note remembers edits
  const sticky = $('#os-sticky')
  try { const s = localStorage.getItem('mdv1-sticky'); if (s) sticky.textContent = s } catch (e) {}
  sticky.addEventListener('input', () => { try { localStorage.setItem('mdv1-sticky', sticky.textContent) } catch (e) {} })

  // ---------- Window manager (positions in design px; k = current screen scale)
  let k = 1, z = 10
  const wins = {}
  const sizes = { library: [760, 470], finder: [560, 360], notes: [620, 420], messages: [440, 440], photos: [680, 470], music: [560, 450], safari: [640, 450], calendar: [420, 500], steam: [680, 440], telegram: [460, 480] }
  const focus = (id) => {
    for (const [wid, w] of Object.entries(wins)) w.el.classList.toggle('front', wid === id)
    if (wins[id]) wins[id].el.style.zIndex = ++z
    $('#os-active').textContent = id ? title(id) : 'Finder'
    // A maximised window in front hides the dock (it slides up when you hover the bottom edge)
    root.classList.toggle('maxed', !!(id && wins[id] && !wins[id].min && wins[id].el.classList.contains('max')))
  }
  const closeWin = (id) => {
    const w = wins[id]; if (!w) return
    w.cleanup?.(); w.el.classList.add('out')
    setTimeout(() => w.el.remove(), 180)
    delete wins[id]
    root.querySelector(`.os-dock [data-app="${id}"]`)?.classList.remove('run')
    const rest = Object.keys(wins); focus(rest[rest.length - 1] || null)
  }
  // Minimise: the window shrinks into its dock icon (macOS 'scale' effect)
  const minimise = (id) => {
    const w = wins[id]; if (!w || w.min) return
    const d = root.querySelector(`.os-dock [data-app="${id}"]`)
    const wr = w.el.getBoundingClientRect(), dr = d ? d.getBoundingClientRect() : wr
    w.el.style.setProperty('--mx', ((dr.left + dr.width / 2) - (wr.left + wr.width / 2)) / k + 'px')
    w.el.style.setProperty('--my', ((dr.top + dr.height / 2) - (wr.top + wr.height / 2)) / k + 'px')
    w.min = true; w.el.classList.add('min')
    const rest = Object.keys(wins).filter((x) => !wins[x].min); focus(rest[rest.length - 1] || null)
    root.dispatchEvent(new CustomEvent('minimise', { detail: id }))
  }
  const restore = (id) => { const w = wins[id]; w.min = false; w.el.classList.remove('min') }
  const open = (id, arg) => {
    if (!bodies[id] && !extra.some((a) => a.id === id)) return
    if (wins[id]) { if (wins[id].min) restore(id); focus(id); wins[id].arg?.(arg); return }
    const ex = extra.find((a) => a.id === id)
    const [w, h] = ex?.size || sizes[id] || [560, 420]
    const n = Object.keys(wins).length
    const x = Math.round(Math.max(12, Math.min(1000 - w - 12, (1000 - w) / 2 + (n % 4) * 26 - 40)))
    const y = Math.round(Math.max(34, Math.min(688 - h - 80, (688 - h) / 2 - 30 + (n % 4) * 22)))
    const el = document.createElement('section')
    el.className = 'os-win os-' + id
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', title(id))
    el.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`
    el.innerHTML = `<div class="os-bar"><span class="lights"><button class="l r" data-x aria-label="Close"></button><button class="l y" data-min aria-label="Minimise"></button><button class="l g" data-zoom aria-label="Zoom"></button></span><span class="t">${esc(title(id))}</span></div><div class="os-body"></div>`
    $('#os-wins').appendChild(el)
    if (ex?.max) el.classList.add('max')
    const rec = wins[id] = { el }
    const b = (ex ? ex.body : bodies[id])(el.querySelector('.os-body'), rec, ui)
    if (b) Object.assign(rec, b)
    rec.arg?.(arg)
    el.addEventListener('pointerdown', () => focus(id))
    el.querySelectorAll('[data-x]').forEach((x) => x.onclick = (e) => { e.stopPropagation(); closeWin(id) })
    el.querySelector('[data-min]').onclick = (e) => { e.stopPropagation(); minimise(id) }
    el.querySelector('[data-zoom]').onclick = () => { el.classList.toggle('max'); focus(id) }
    // drag by the title bar
    const bar = el.querySelector('.os-bar')
    bar.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button') || el.classList.contains('max')) return
      const sx = e.clientX, sy = e.clientY, ox = el.offsetLeft, oy = el.offsetTop
      bar.setPointerCapture(e.pointerId)
      const mv = (ev) => {
        el.style.left = Math.max(-w + 80, Math.min(1000 - 80, ox + (ev.clientX - sx) / k)) + 'px'
        el.style.top = Math.max(26, Math.min(688 - 40, oy + (ev.clientY - sy) / k)) + 'px'
      }
      const up = () => { bar.removeEventListener('pointermove', mv); bar.removeEventListener('pointerup', up) }
      bar.addEventListener('pointermove', mv); bar.addEventListener('pointerup', up)
    })
    bar.addEventListener('dblclick', () => { el.classList.toggle('max'); focus(id) })
    root.querySelector(`.os-dock [data-app="${id}"]`)?.classList.add('run')
    focus(id)
  }

  // ---------- App bodies. Each gets its .os-body and may return { arg(x), cleanup() }
  const bodies = {}

  bodies.finder = (body) => {
    body.innerHTML = `<div class="fd">${folders.map((f, i) => `<button class="fd-side${i ? '' : ' on'}" data-f="${i}">${esc(f.name)}</button>`).join('')}</div><div class="fd-main" id="fd-main"></div>`
    const show = (i) => {
      body.querySelectorAll('.fd-side').forEach((b) => b.classList.toggle('on', +b.dataset.f === i))
      body.querySelector('.fd-main').innerHTML = folders[i].items.map(([id, year]) => `<button class="fd-file" data-case="${esc(id)}"><svg viewBox="0 0 48 40" aria-hidden="true"><path d="M2 6a4 4 0 0 1 4-4h12l4 5h20a4 4 0 0 1 4 4v23a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z" fill="#7cb7f2"/><path d="M2 12h44v22a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z" fill="#a5cdf7"/></svg><b>${esc(cards[id].title)}</b><small>${esc(year || '')}</small></button>`).join('')
    }
    body.querySelector('.fd').onclick = (e) => { const b = e.target.closest('[data-f]'); if (b) show(+b.dataset.f) }
    show(0)
  }

  bodies.notes = (body) => {
    const notes = sec('Notes').subs
    const key = (n) => 'mdv1-note-' + n
    body.innerHTML = `<div class="nt-side">${notes.map((n, i) => `<button data-n="${i}"><b>${esc(n.name)}</b><small>${esc(n.list[0] || '')}</small></button>`).join('')}</div><div class="nt-main"><h3 class="nt-h"></h3><div class="nt-ed" contenteditable="true" spellcheck="false"></div></div>`
    const ed = body.querySelector('.nt-ed'); let cur = 0
    const show = (i) => {
      cur = i
      body.querySelectorAll('.nt-side button').forEach((b) => b.classList.toggle('on', +b.dataset.n === i))
      body.querySelector('.nt-h').textContent = notes[i].name
      let saved = null; try { saved = localStorage.getItem(key(notes[i].name)) } catch (e) {}
      ed.innerHTML = saved ?? `<ul>${notes[i].list.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`
    }
    ed.addEventListener('input', () => { try { localStorage.setItem(key(notes[cur].name), ed.innerHTML) } catch (e) {} })
    body.querySelector('.nt-side').onclick = (e) => { const b = e.target.closest('[data-n]'); if (b) show(+b.dataset.n) }
    show(0)
    return { arg: (name) => { const i = notes.findIndex((n) => n.name === name); if (i >= 0) show(i) } }
  }

  // Chat threads appear one bubble at a time, with typing dots before the other side's lines
  const chat = (wrap, lines, img) => {
    let i = 0, alive = true
    const next = () => {
      if (!alive || i >= lines.length) return
      const [who, ...rest] = lines[i++].split(':'); const text = rest.join(':').trim()
      const mine = who.trim() === 'me'
      const add = () => {
        const b = document.createElement('div'); b.className = 'bub ' + (mine ? 'me' : 'them')
        if (text === '[image]' && img) { b.classList.add('pic'); b.innerHTML = `<img src="${esc(pub(img.src))}" alt="${esc(img.alt)}">` } else b.textContent = text
        wrap.appendChild(b); wrap.scrollTop = wrap.scrollHeight
        setTimeout(next, 700)
      }
      if (mine) add()
      else { const t = document.createElement('div'); t.className = 'bub them typing'; t.innerHTML = '<i></i><i></i><i></i>'; wrap.appendChild(t); wrap.scrollTop = wrap.scrollHeight; setTimeout(() => { t.remove(); add() }, 900) }
    }
    setTimeout(next, 350)
    return () => { alive = false }
  }
  bodies.messages = (body) => {
    const m = sec('Messages')
    body.innerHTML = `<div class="ms-head"><span class="av">${esc((m.kv.with || '?')[0])}</span><b>${esc(m.kv.with)}</b></div><div class="ms-thread"></div>`
    return { cleanup: chat(body.querySelector('.ms-thread'), m.list) }
  }
  bodies.telegram = (body) => {
    const t = sec('Telegram')
    body.innerHTML = `<div class="tg-head"><span class="av">${icon('telegram')}</span><div><b>${esc(t.kv.with)}</b><small>${esc(t.kv.line)}</small></div></div><div class="ms-thread tg-thread"></div>`
    return { cleanup: chat(body.querySelector('.ms-thread'), t.list, { src: t.kv.image, alt: t.kv['image alt'] }) }
  }

  bodies.photos = (body) => {
    const albums = sec('Photos').subs
    body.innerHTML = `<div class="ph-side">${albums.map((a, i) => `<button data-a="${i}">${esc(a.name)}</button>`).join('')}</div><div class="ph-main"></div><div class="ph-lb" hidden><img alt=""><button class="ph-x" aria-label="Close">×</button></div>`
    const main = body.querySelector('.ph-main'), lb = body.querySelector('.ph-lb')
    let timer = null
    const show = (i) => {
      clearInterval(timer)
      body.querySelectorAll('.ph-side button').forEach((b) => b.classList.toggle('on', +b.dataset.a === i))
      const a = albums[i]
      const memory = /memor/i.test(a.name)
      main.innerHTML = `<h3>${esc(a.name)}</h3>${memory ? '<div class="kb big"></div>' : ''}<div class="ph-grid">${a.list.map((p) => `<button data-p="${esc(p)}"><img src="${esc(pub(p))}" alt="" loading="lazy"></button>`).join('')}</div>`
      if (memory) timer = kenBurns(main.querySelector('.kb'), a.list)
    }
    body.querySelector('.ph-side').onclick = (e) => { const b = e.target.closest('[data-a]'); if (b) show(+b.dataset.a) }
    main.onclick = (e) => { const b = e.target.closest('[data-p]'); if (!b) return; lb.querySelector('img').src = pub(b.dataset.p); lb.hidden = false }
    lb.onclick = () => { lb.hidden = true }
    show(0)
    return { cleanup: () => clearInterval(timer) }
  }

  bodies.music = (body) => {
    const s = sec('Spotify')
    const songs = s.list.map((l) => l.split('·').map((x) => x.trim()))
    body.innerHTML = `<div class="sp-head"><div class="sp-cover">${icon('music')}</div><div><small><i class="live"></i>${esc(s.kv.status || ui.connected)}</small><h3>${esc(s.kv.title)}</h3></div></div>
      <ol class="sp-list">${songs.map(([t, a], i) => `<li><button data-s="${i}"><span class="n">${i + 1}</span><span class="eq"><i></i><i></i><i></i></span><b>${esc(t)}</b><small>${esc(a)}</small></button></li>`).join('')}</ol>
      <div class="sp-now"><button class="sp-play" aria-label="${esc(ui.play)}"></button><div><b class="sp-t"></b><small class="sp-a"></small></div><div class="sp-bar"><i></i></div></div>`
    let cur = 0, playing = false
    const set = (i) => {
      cur = i
      body.querySelectorAll('.sp-list button').forEach((b) => b.classList.toggle('on', +b.dataset.s === i))
      body.querySelector('.sp-t').textContent = songs[i]?.[0] || ''
      body.querySelector('.sp-a').textContent = songs[i]?.[1] || ''
      const bar = body.querySelector('.sp-bar i'); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''
    }
    const play = (on) => { playing = on; body.classList.toggle('playing', on); body.querySelector('.sp-play').setAttribute('aria-label', on ? ui.playing : ui.play) }
    body.querySelector('.sp-list').onclick = (e) => { const b = e.target.closest('[data-s]'); if (b) { set(+b.dataset.s); play(true) } }
    body.querySelector('.sp-play').onclick = () => play(!playing)
    body.querySelector('.sp-bar i').addEventListener('animationend', () => { set((cur + 1) % songs.length) })
    set(0); play(true)
  }

  bodies.safari = (body) => {
    const s = sec('Safari').kv
    const R = parse(readingMd)
    const r = Object.values(R)[0] || { kv: {}, list: [], subs: [] }
    const tabs = [[s['curius title'], 'curius'], [s['reads title'], 'reads']]
    body.innerHTML = `<div class="sf-tabs">${tabs.map(([t, id]) => `<button data-t="${id}">${esc(t)}</button>`).join('')}</div><div class="sf-url"></div><div class="sf-page"></div>`
    const show = (id) => {
      body.querySelectorAll('.sf-tabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === id))
      const page = body.querySelector('.sf-page')
      if (id === 'curius') {
        body.querySelector('.sf-url').textContent = (s['curius link'] || 'curius.app').replace(/^https?:\/\//, '')
        page.innerHTML = `<div class="cu"><h2>${esc(s['curius title'])}</h2><p>${esc(s['curius line'])}</p>${s['curius link'] ? `<a class="pill" href="${esc(s['curius link'])}" target="_blank" rel="noopener">${esc(ui['open app'])} ↗</a>` : ''}</div>`
      } else {
        body.querySelector('.sf-url').textContent = 'jasminegu.com/reading'
        page.innerHTML = `<div class="rd"><h2>${esc(s['reads title'])}</h2>${r.subs.map((g) => `<h4>${esc(g.name)}</h4><ul>${g.list.map((l) => `<li>${inline(l)}</li>`).join('')}</ul>`).join('')}</div>`
      }
    }
    body.querySelector('.sf-tabs').onclick = (e) => { const b = e.target.closest('[data-t]'); if (b) show(b.dataset.t) }
    show('reads')
    return { arg: (t) => t && show(t) }
  }

  // Library: the 3D bookshelf from the live /play page (components/portfolio/reading/BookShelf3D.tsx), ported to plain JS.
  // Books are thick, articles thin; the middle book faces you; click it to open it and read its page.
  bodies.library = (body, rec) => {
    const L = sec('Library').kv
    const items = []; let kind = ''
    for (const raw of strip(readingMd).split(/\r?\n/)) {
      const t = raw.trim(); let m
      if (t.startsWith('## ')) { kind = t.slice(3).trim(); continue }
      if (!t.startsWith('- ')) continue
      const x = t.slice(2)
      if ((m = x.match(/^\[([^\]]+)\]\(([^)]+)\)(?:,\s*(.+))?$/))) items.push({ kind, title: m[1], href: m[2], by: m[3] })
      else { const i = x.indexOf(', '); items.push(i > 0 ? { kind, title: x.slice(0, i), by: x.slice(i + 2) } : { kind, title: x }) }
    }
    const COVERS = [['#d98068', '#fffaf4'], ['#3b2d2a', '#fbeee6'], ['#fbeee6', '#b3604a'], ['#7f9be0', '#fffaf4'], ['#fff6ee', '#3b2d2a'], ['#e9b04a', '#3b2d2a']]
    const OPEN_W = 150, GAP = 40
    const spine = (it, i) => (it.kind === 'Books' ? 32 + ((i * 13) % 16) : 13 + ((i * 7) % 7))
    const height = (i) => 196 + ((i * 37) % 40)
    const ss = (t) => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)
    body.innerHTML = `<div class="bs"><p class="bs-caption"><span class="bs-kind"></span><span class="bs-now"></span></p>
      <button class="bs-close" aria-label="${esc(L.close)}">×</button><div class="bs-scene"><div class="bs-track">${items.map((b, i) => {
      const w = spine(b, i), [bg, fg] = COVERS[i % COVERS.length]
      return `<div class="bs-wrapper" data-i="${i}"><div class="bs-book" style="height:${height(i)}px;width:${OPEN_W}px">
        <div class="bs-face bs-hinge" style="width:${OPEN_W}px;transform:translateZ(${w / 2}px)">
          <div class="bs-face bs-front" style="width:${OPEN_W}px;background:${bg};color:${fg}"><div class="bs-overlay"></div><div class="bs-cover"><span class="bs-cover-kind">${esc(b.kind)}</span><span class="bs-cover-title">${esc(b.title)}</span>${b.by ? `<span class="bs-cover-by">${esc(b.by)}</span>` : ''}</div></div>
          <div class="bs-face bs-inside" style="width:${OPEN_W}px"></div></div>
        <div class="bs-face bs-page" style="width:${OPEN_W - 4}px;transform:translateZ(${w / 2 - 1}px)"><div class="bs-page-inner"><div class="bs-page-eyebrow">${esc(b.kind)}</div><h3 class="bs-page-title">${esc(b.title)}</h3>${b.by ? `<p class="bs-page-by">${esc(b.by)}</p>` : ''}<div class="bs-page-rule"></div>${b.href ? `<a class="bs-page-link" href="${esc(b.href)}" target="_blank" rel="noopener">${esc(L.open)} ↗</a>` : ''}</div></div>
        <div class="bs-face bs-back" style="width:${OPEN_W}px;background:${bg};transform:rotateY(180deg) translateZ(${w / 2}px)"></div>
        <div class="bs-face bs-spine" style="width:${w}px;left:${-w / 2}px;background:${bg}"><div class="bs-spine-text" style="color:${fg}">${esc(b.title)}</div></div>
        <div class="bs-face bs-pages bs-pages-right" style="width:${w}px;left:${OPEN_W - w / 2}px"></div>
        <div class="bs-face bs-pages bs-pages-top" style="width:${OPEN_W}px;height:${w}px;top:${-w / 2}px"></div>
      </div></div>`
    }).join('')}</div></div>
      <div class="bs-controls"><button class="bs-prev" aria-label="${esc(L.prev)}">←</button><div class="bs-progress"><div class="bs-progress-bar"></div></div><button class="bs-next" aria-label="${esc(L.next)}">→</button></div></div>`
    const root = body.querySelector('.bs'), wraps = [...root.querySelectorAll('.bs-wrapper')]
    const spines = items.map(spine), rotZ = items.map((_, i) => (i % 5 === 2 ? -2.5 : 0))
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const s = { target: Math.floor(items.length / 2), current: Math.floor(items.length / 2), opened: -1, open: items.map(() => 0), dragging: false, moved: false, x0: 0, t0: 0, shown: -1 }
    let raf = 0, alive = true
    const caption = () => { const it = items[s.shown] || {}; root.querySelector('.bs-kind').textContent = it.kind || ''; root.querySelector('.bs-now').textContent = it.title || '' }
    const step = () => {
      s.current += (s.target - s.current) * (reduce ? 1 : .08)
      const widthAt = (i) => spines[i] + ss(Math.max(0, 1 - Math.abs(i - s.current))) * (OPEN_W - spines[i])
      const pos = []; let left = 0
      for (let i = 0; i < items.length; i++) { pos[i] = left; left += widthAt(i) + GAP }
      const c = (i) => pos[i] + widthAt(i) / 2, p = Math.floor(s.current), f = s.current - p
      const cam = c(p) * (1 - f) + (p + 1 < items.length ? c(p + 1) : c(p)) * f
      const idx = Math.max(0, Math.min(items.length - 1, Math.round(s.current)))
      if (idx !== s.shown) { s.shown = idx; caption() }
      wraps.forEach((el, i) => {
        const d = i - s.current, eo = ss(Math.max(0, 1 - Math.abs(d)))
        s.open[i] += ((s.opened === i ? 1 : 0) - s.open[i]) * (reduce ? 1 : .06)
        const rise = ss(Math.min(1, s.open[i] * 2)), swing = ss(Math.max(0, (s.open[i] - .5) * 2))
        const x = pos[i] - cam + (1 - eo) * (spines[i] / 2) + swing * (OPEN_W / 2), z = eo * 40 + rise * 100, y = rise * -50
        el.style.zIndex = String(Math.round(100 - Math.abs(d) * 10))
        el.style.transform = `translateX(${x}px) translateY(${y}px) translateZ(${z}px) scale(${1 + eo * .05}) rotateZ(${rotZ[i] * (1 - eo)}deg)`
        el.firstElementChild.style.transform = `rotateY(${(1 - eo) * 90}deg)`
        el.querySelector('.bs-hinge').style.transform = `translateZ(${spines[i] / 2}px) rotateY(${swing * -140}deg)`
        el.querySelector('.bs-spine').style.filter = `brightness(${.7 + eo * .3})`
      })
      root.querySelector('.bs-progress-bar').style.width = (s.current / Math.max(1, items.length - 1)) * 100 + '%'
      root.querySelector('.bs-caption').classList.toggle('hidden', s.opened !== -1)
      root.querySelector('.bs-close').classList.toggle('visible', s.opened !== -1)
      if (alive) raf = requestAnimationFrame(step)
    }
    const clamp = (v) => Math.max(0, Math.min(v, items.length - 1))
    const go = (i) => { s.opened = -1; s.target = clamp(i) }
    root.querySelector('.bs-prev').onclick = () => go(Math.round(s.target) - 1)
    root.querySelector('.bs-next').onclick = () => go(Math.round(s.target) + 1)
    root.querySelector('.bs-close').onclick = () => go(Math.round(s.target))
    root.addEventListener('click', (e) => {
      const w = e.target.closest('.bs-wrapper'); if (!w || s.moved || e.target.closest('a')) return
      const i = +w.dataset.i
      if (Math.round(s.current) === i) s.opened = s.opened === i ? -1 : i; else go(i)
    })
    root.addEventListener('pointerdown', (e) => { if (s.opened !== -1 || e.target.closest('button, a')) return; Object.assign(s, { dragging: true, moved: false, x0: e.clientX, t0: s.target }) })
    addEventListener('pointermove', (e) => { if (!s.dragging) return; if (Math.abs(e.clientX - s.x0) > 5) s.moved = true; s.target = clamp(s.t0 + (e.clientX - s.x0) / k * -.012) })
    addEventListener('pointerup', () => { s.dragging = false; setTimeout(() => { s.moved = false }, 0) })
    root.addEventListener('wheel', (e) => { if (s.opened !== -1 || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); s.target = clamp(s.target + e.deltaX * .01) }, { passive: false })
    root.tabIndex = 0
    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') go(Math.round(s.target) + 1); else if (e.key === 'ArrowLeft') go(Math.round(s.target) - 1)
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const i = Math.round(s.current); s.opened = s.opened === i ? -1 : i }
    })
    step()
    return { cleanup: () => { alive = false; cancelAnimationFrame(raf) } }
  }

  bodies.calendar = (body) => {
    const c = sec('Calendar')
    const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0) }
    const ev = c.list.map((l) => l.split('·').map((x) => x.trim())).filter((x) => x.length >= 3).map(([a, b, t]) => ({ a: toMin(a), b: toMin(b), t, label: a }))
    const start = 7 * 60, end = 24 * 60, ph = 40
    const now = new Date(), nm = now.getHours() * 60 + now.getMinutes()
    body.innerHTML = `<div class="cal-head"><h3>${esc(c.kv.title)}</h3><small>${esc(now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }))}</small></div>
      <div class="cal-scroll"><div class="cal-day" style="height:${(end - start) / 60 * ph}px">
        ${Array.from({ length: (end - start) / 60 }, (_, i) => `<div class="hr" style="top:${i * ph}px"><span>${((7 + i) % 12) || 12} ${7 + i < 12 ? 'AM' : 'PM'}</span></div>`).join('')}
        ${ev.map((e, i) => `<div class="ev c${i % 4}" style="top:${(e.a - start) / 60 * ph}px;height:${Math.max(18, (e.b - e.a) / 60 * ph - 2)}px"><b>${esc(e.t)}</b><small>${esc(e.label)}</small></div>`).join('')}
        ${nm > start ? `<div class="now" style="top:${(nm - start) / 60 * ph}px"></div>` : ''}
      </div></div>`
    requestAnimationFrame(() => { const sc = body.querySelector('.cal-scroll'); sc.scrollTop = Math.max(0, (Math.min(nm, 20 * 60) - start) / 60 * ph - 120) })
  }

  bodies.steam = (body) => {
    const games = sec('Steam').subs
    body.innerHTML = `<div class="st-side"><small>${esc(sec('Steam').kv.title)}</small>${games.map((g, i) => `<button data-g="${i}"><i style="background:${esc(g.kv.color)}"></i>${esc(g.name)}</button>`).join('')}</div><div class="st-main"></div>`
    const show = (i) => {
      const g = games[i]
      body.querySelectorAll('.st-side button').forEach((b) => b.classList.toggle('on', +b.dataset.g === i))
      body.querySelector('.st-main').innerHTML = `<div class="st-hero" style="--c:${esc(g.kv.color)}"><h2>${esc(g.name)}</h2></div>
        <div class="st-row"><button class="st-play">${esc(ui.play)}</button><p>${g.kv.main ? `${esc(ui.main)} <b>${esc(g.kv.main)}</b>` : esc(ui['main empty'])}</p></div>`
      const p = body.querySelector('.st-play')
      p.onclick = () => { const on = p.classList.toggle('on'); p.textContent = on ? ui.playing : ui.play }
    }
    body.querySelector('.st-side').onclick = (e) => { const b = e.target.closest('[data-g]'); if (b) show(+b.dataset.g) }
    show(0)
  }

  // ---------- Dock + desktop clicks
  root.addEventListener('click', (e) => {
    const a = e.target.closest('[data-app]'); if (a) { const b = a.closest('.os-dock button'); if (b) { b.classList.remove('bounce'); void b.offsetWidth; b.classList.add('bounce') } open(a.dataset.app); return }
    const f = e.target.closest('[data-case]'); if (f) root.dispatchEvent(new CustomEvent('opencase', { bubbles: true, detail: f.dataset.case }))
    if (e.target.closest('#os-sbtn')) spot(true)
    if (e.target.closest('#os-fbtn')) root.dispatchEvent(new CustomEvent('togglefull'))
  })

  // ---------- Spotlight
  const index = [
    ...apps.map((a) => ({ k: 'app', t: a.title, go: () => open(a.id) })),
    ...sec('Notes').subs.flatMap((n) => [{ k: title('notes'), t: n.name, go: () => open('notes', n.name) }, ...n.list.map((l) => ({ k: n.name, t: l, go: () => open('notes', n.name) }))]),
    ...sec('Steam').subs.map((g) => ({ k: title('steam'), t: g.name, go: () => open('steam') })),
    ...folders.flatMap((f) => f.items.map(([id]) => ({ k: title('finder'), t: cards[id].title, go: () => root.dispatchEvent(new CustomEvent('opencase', { bubbles: true, detail: id })) }))),
    ...((Object.values(parse(readingMd))[0] || { subs: [] }).subs.flatMap((g) => g.list.map((l) => ({ k: sec('Safari').kv['reads title'], t: l.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'), go: () => open('safari', 'reads') })))),
  ]
  const sp = $('#os-spot'), q = $('#os-q'), res = $('#os-res')
  let hits = [], sel = 0
  const render = () => {
    const v = q.value.trim().toLowerCase()
    hits = v ? index.filter((x) => x.t.toLowerCase().includes(v)).slice(0, 7) : index.filter((x) => x.k === 'app')
    sel = Math.min(sel, Math.max(0, hits.length - 1))
    res.innerHTML = hits.length ? hits.map((h, i) => `<li class="${i === sel ? 'on' : ''}" data-i="${i}">${h.k === 'app' ? icon(apps.find((a) => a.title === h.t)?.id) : ''}<b>${esc(h.t)}</b><small>${h.k === 'app' ? '' : esc(h.k)}</small></li>`).join('') : `<li class="none">${esc(ui['no results'])}</li>`
  }
  const spot = (on) => { sp.hidden = !on; if (on) { q.value = ''; sel = 0; render(); q.focus({ preventScroll: true }) } }
  q.addEventListener('input', () => { sel = 0; render() })
  q.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, hits.length - 1); render(); e.preventDefault() }
    else if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); render(); e.preventDefault() }
    else if (e.key === 'Enter' && hits[sel]) { spot(false); hits[sel].go() }
    else if (e.key === 'Escape') { spot(false); e.stopPropagation() }
  })
  res.addEventListener('click', (e) => { const li = e.target.closest('[data-i]'); if (li) { spot(false); hits[+li.dataset.i].go() } })
  sp.addEventListener('click', (e) => { if (e.target === sp) spot(false) })

  return {
    open, spot, minimise,
    copy: ui, title,
    setScale: (x) => { k = x },
    // A still copy of the desktop for the 3D screen while the lid moves
    snapshot: () => { const c = root.cloneNode(true); { const a = root.querySelectorAll('canvas'), b = c.querySelectorAll('canvas'); a.forEach((x, i) => { b[i].width = x.width; b[i].height = x.height; b[i].getContext('2d').drawImage(x, 0, 0) }) } c.removeAttribute('id'); c.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id')); c.querySelectorAll('input,[contenteditable]').forEach((x) => x.removeAttribute('contenteditable')); c.querySelectorAll('iframe').forEach((f) => f.addEventListener('load', () => window.injectCss?.(f))); return c },
  }
}
