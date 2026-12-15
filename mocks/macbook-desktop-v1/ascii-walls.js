// ASCII flower wallpapers for the laptop screen (drawn by PixelFlowers in pixelflower.js). Design size 1200 x 720.
// window.AsciiWalls = { list: [{ id, opts }], get(id), current(), set(id) }. Names: content/macbook-desktop.md # Wallpapers.
window.AsciiWalls = (() => {
  const stem = (x) => [x, 780]
  const list = [
    { id: 'bloom', opts: { cell: 13, seed: 11, sprinkle: .8, flowers: [
      { x: 820, y: 300, r: 300, petals: 6, rot: .35, stem: [700, 760] }, { x: 250, y: 610, r: 170, petals: 5, rot: 1.1, stem: [300, 780] }, { x: 1130, y: 640, r: 120, petals: 5, rot: .2, stem: null }] } },
    { id: 'bouquet', opts: { cell: 12, seed: 4, sprinkle: .6, flowers: [
      { x: 470, y: 380, r: 150, petals: 5, rot: .9, stem: [600, 780] }, { x: 760, y: 360, r: 160, petals: 6, rot: .1, stem: [620, 780] }, { x: 610, y: 250, r: 190, petals: 6, rot: .5, stem: [610, 780] }] } },
    { id: 'field', opts: { cell: 11, seed: 21, sprinkle: .5, flowers: Array.from({ length: 8 }, (_, i) => ({ x: 90 + i * 150, y: 470 + (i % 3) * 45, r: 70 + (i * 23) % 40, petals: 5 + (i % 2), rot: i * .7, stem: stem(80 + i * 150) })) } },
    { id: 'giant', opts: { cell: 14, seed: 8, sprinkle: .5, flowers: [{ x: 700, y: 430, r: 520, petals: 7, rot: .25, stem: null }] } },
    { id: 'ink', opts: { cell: 12, seed: 11, sprinkle: .6, colors: { lav: '#2b2b2b', lavLt: '#8a8a8a', org: '#555555', lime: '#b0b0b0', ink: '#111111' }, flowers: [
      { x: 820, y: 300, r: 300, petals: 6, rot: .35, stem: [700, 760] }, { x: 250, y: 610, r: 170, petals: 5, rot: 1.1, stem: [300, 780] }] } },
    { id: 'sorbet', opts: { cell: 13, seed: 15, sprinkle: .7, paper: '#fbeee6', colors: { lav: '#f2a6b8', lavLt: '#f8cdd6', org: '#f3a072', ink: '#5a3a3f', lime: '#f6c86b' }, flowers: [
      { x: 780, y: 320, r: 290, petals: 6, rot: .6, stem: [680, 780] }, { x: 260, y: 560, r: 180, petals: 5, rot: .2, stem: [320, 780] }] } },
    { id: 'night', opts: { cell: 13, seed: 33, sprinkle: .7, paper: '#141a2e', colors: { lav: '#9b8cff', lavLt: '#c9b9f8', org: '#ff9d6b', ink: '#e8e6ff', lime: '#b5f05a' }, flowers: [
      { x: 820, y: 300, r: 290, petals: 6, rot: .35, stem: [700, 760] }, { x: 250, y: 600, r: 160, petals: 5, rot: 1.1, stem: [300, 780] }] } },
    { id: 'typewriter', opts: { cell: 11, seed: 5, sprinkle: 0, mode: 'ramp', mono: true, flowers: [
      { x: 760, y: 330, r: 290, petals: 6, rot: .35, stem: [660, 780] }, { x: 260, y: 560, r: 160, petals: 5, rot: 1.1, stem: [320, 780] }] } },
    { id: 'typewriter-colour', opts: { cell: 11, seed: 9, sprinkle: 0, mode: 'ramp', flowers: [
      { x: 760, y: 330, r: 290, petals: 6, rot: .8, stem: [660, 780] }, { x: 260, y: 560, r: 160, petals: 5, rot: .3, stem: [320, 780] }] } },
    { id: 'tiles', opts: { cell: 9, seed: 2, sprinkle: .2, flowers: (() => { const f = []; for (let y = 90; y < 760; y += 200) for (let x = 90 + ((y / 200) % 2) * 100; x < 1260; x += 200) f.push({ x, y, r: 56, petals: 5 + ((x + y) / 100) % 2, rot: (x * y) % 7, stem: null }); return f })() } },
  ]
  const get = (id) => list.find((w) => w.id === id) || list[0]
  const current = () => { try { return new URLSearchParams(location.search).get('wall') || localStorage.getItem('mdv1-wall') || 'bloom' } catch (e) { return 'bloom' } }
  const set = (id) => { try { localStorage.setItem('mdv1-wall', id) } catch (e) {} window.dispatchEvent(new CustomEvent('motifchange')) }
  return { list, get, current, set }
})()
