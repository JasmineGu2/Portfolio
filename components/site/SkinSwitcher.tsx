'use client'

import { useEffect, useState } from 'react'

// Tool for trying grey type and colour combinations on the homepage (styles in app/(site)/skins.css).
// Shown in dev, or in production only with ?skins in the URL. Visitors see nothing; with no skin chosen the site is unchanged.
// Each combination sets four font roles: heading, body, labels (Most recently, years, tabs, meta) and names (companies, projects).
// Labels here are tool UI, not site copy.

const KEYS = ['pal', 'bg', 'sig', 'sigslant', 'shade', 'depth', 'motif', 'cstitle', 'csmix', 'head', 'body', 'label', 'name', 'hs', 'bs', 'rules'] as const
type Key = (typeof KEYS)[number]
type Skin = Partial<Record<Key, string>>
const DEFAULT: Record<Key, string> = { pal: 'stone', bg: 'none', shade: 'keywords', depth: 'medium', motif: 'none', cstitle: 'array', csmix: 'on', sig: 'pixelify', sigslant: 'italic', head: 'system', body: 'system', label: 'same', name: 'same', hs: 'm', bs: '15', rules: 'off' }
const full = (s: Skin): Record<Key, string> => ({ ...DEFAULT, ...s })
const STORE = 'sk-skin'

type Combo = { name: string; note: string; s: Skin }
const GROUPS: { title: string; combos: Combo[] }[] = [
  { title: "Rachel's colours, a touch darker", combos: [
    { name: 'Rachel · Baskerville + Switzer', note: 'her Libre Baskerville · Switzer (closest free Lausanne)', s: { pal: 'rachel', shade: 'roles', depth: 'medium', head: 'baskerville', body: 'switzer', label: 'same', name: 'same', hs: 's', bs: '15', motif: 'none', cstitle: 'heading', csmix: 'off' } },
    { name: 'Rachel · Baskerville + Geist', note: 'her serif · Geist', s: { pal: 'rachel', shade: 'roles', depth: 'medium', head: 'baskerville', body: 'geist', label: 'same', name: 'same', hs: 's', bs: '15', motif: 'none', cstitle: 'heading', csmix: 'off' } },
    { name: 'Rachel · Baskervville + Inter Tight', note: 'older-style Baskerville · tight grotesk', s: { pal: 'rachel', shade: 'roles', depth: 'medium', head: 'baskervville', body: 'intertight', label: 'same', name: 'same', hs: 's', bs: '15', motif: 'none', cstitle: 'heading', csmix: 'off' } },
    { name: 'Rachel · Caslon + Hanken', note: 'Libre Caslon · Hanken Grotesk', s: { pal: 'rachel', shade: 'roles', depth: 'medium', head: 'caslon', body: 'hanken', label: 'same', name: 'same', hs: 's', bs: '15', motif: 'none', cstitle: 'heading', csmix: 'off' } },
    { name: 'Rachel · Crimson + Instrument Sans', note: 'Crimson Pro · Instrument Sans', s: { pal: 'rachel', shade: 'roles', depth: 'medium', head: 'crimson', body: 'instrsans', label: 'same', name: 'same', hs: 's', bs: '15', motif: 'none', cstitle: 'heading', csmix: 'off' } },
    { name: 'Rachel · Lora + Albert', note: 'Lora · Albert Sans', s: { pal: 'rachel', shade: 'roles', depth: 'medium', head: 'lora', body: 'albert', label: 'same', name: 'same', hs: 's', bs: '15', motif: 'none', cstitle: 'heading', csmix: 'off' } },
    { name: 'Rachel · Spectral + Public Sans', note: 'Spectral · Public Sans', s: { pal: 'rachel', shade: 'roles', depth: 'medium', head: 'spectral', body: 'public', label: 'same', name: 'same', hs: 's', bs: '15', motif: 'none', cstitle: 'heading', csmix: 'off' } },
    { name: 'Rachel · Literata + Schibsted', note: 'Literata · Schibsted Grotesk', s: { pal: 'rachel', shade: 'roles', depth: 'medium', head: 'literata', body: 'schibsted', label: 'same', name: 'same', hs: 's', bs: '15', motif: 'none', cstitle: 'heading', csmix: 'off' } },
    { name: 'Rachel · PT Serif + Helvetica', note: 'PT Serif · Helvetica Neue', s: { pal: 'rachel', shade: 'roles', depth: 'medium', head: 'ptserif', body: 'helvetica', label: 'same', name: 'same', hs: 's', bs: '15', motif: 'none', cstitle: 'heading', csmix: 'off' } },
    { name: 'Rachel · Gelasio + Inter', note: 'Gelasio · Inter', s: { pal: 'rachel', shade: 'roles', depth: 'medium', head: 'gelasio', body: 'inter', label: 'same', name: 'same', hs: 's', bs: '15', motif: 'none', cstitle: 'heading', csmix: 'off' } },
    { name: 'Rachel · Source Serif + General', note: 'Source Serif · General Sans', s: { pal: 'rachel', shade: 'roles', depth: 'medium', head: 'source', body: 'general', label: 'same', name: 'same', hs: 's', bs: '15', motif: 'none', cstitle: 'heading', csmix: 'off' } },
    { name: 'Rachel · Newsreader + Satoshi', note: 'Newsreader · Satoshi', s: { pal: 'rachel', shade: 'roles', depth: 'medium', head: 'newsreader', body: 'satoshi', label: 'same', name: 'same', hs: 's', bs: '15', motif: 'none', cstitle: 'heading', csmix: 'off' } },
  ] },
  { title: 'Jerry Di', combos: [
    { name: 'Jerry Di', note: 'his site, copied: Helvetica Neue 13 everywhere · black on #fcfcfc · warm grey', s: { pal: 'jerry', shade: 'flat', sig: 'helvetica', name: 'medium', label: 'jerry', head: 'helvetica', body: 'helvetica', hs: 'xs', bs: '13', depth: 'soft', motif: 'none', csmix: 'off', cstitle: 'heading', sigslant: 'upright' } },
    { name: 'Jerry Di · pixel name', note: 'same, with your name in Pixelify', s: { pal: 'jerry', shade: 'flat', sig: 'pixelify', name: 'medium', label: 'jerry', head: 'helvetica', body: 'helvetica', hs: 'xs', bs: '13', depth: 'soft', motif: 'none', csmix: 'off', cstitle: 'heading', sigslant: 'upright' } },
    { name: 'Jerry Di · two greys', note: 'same, sentence in grey with black keywords', s: { pal: 'jerry', shade: 'keywords', sig: 'helvetica', name: 'medium', label: 'jerry', head: 'helvetica', body: 'helvetica', hs: 'xs', bs: '13', depth: 'soft', motif: 'none', csmix: 'off', cstitle: 'heading', sigslant: 'upright' } },
  ] },
  { title: 'Lab notes · charcoal, in colour', combos: [
    { name: 'Lab notes · Charcoal', note: 'charcoal, as before · Array on labels + years', s: { pal: 'charcoal', bg: '#151515', motif: 'labels-years', head: 'system', body: 'system', label: 'geistmono', name: 'newsreader-i', hs: 's', bs: '16', depth: 'strong', shade: 'keywords' } },
    { name: 'Lab notes · Forest', note: 'deep green · Array on years', s: { pal: 'charcoal', bg: '#18211b', motif: 'years', head: 'system', body: 'system', label: 'geistmono', name: 'newsreader-i', hs: 's', bs: '16', depth: 'strong', shade: 'keywords' } },
    { name: 'Lab notes · Ink', note: 'midnight blue · Array on labels + years', s: { pal: 'charcoal', bg: '#141b2b', motif: 'labels-years', head: 'system', body: 'system', label: 'geistmono', name: 'newsreader-i', hs: 's', bs: '16', depth: 'strong', shade: 'keywords' } },
    { name: 'Lab notes · Plum', note: 'dark plum · Array on labels + tabs', s: { pal: 'charcoal', bg: '#231b27', motif: 'labels', head: 'system', body: 'system', label: 'geistmono', name: 'newsreader-i', hs: 's', bs: '16', depth: 'strong', shade: 'keywords' } },
    { name: 'Lab notes · Oxblood', note: 'dark red-brown · Array on years', s: { pal: 'charcoal', bg: '#261a19', motif: 'years', head: 'system', body: 'system', label: 'geistmono', name: 'newsreader-i', hs: 's', bs: '16', depth: 'strong', shade: 'keywords' } },
    { name: 'Lab notes · Teal', note: 'deep teal · Array on intro keywords', s: { pal: 'charcoal', bg: '#122326', motif: 'keywords', head: 'system', body: 'system', label: 'geistmono', name: 'newsreader-i', hs: 's', bs: '16', depth: 'strong', shade: 'keywords' } },
    { name: 'Lab notes · Moss', note: 'light sage · Array on labels + tabs', s: { pal: 'charcoal', bg: '#e6eae0', motif: 'labels', head: 'system', body: 'system', label: 'geistmono', name: 'newsreader-i', hs: 's', bs: '16', depth: 'strong', shade: 'keywords' } },
    { name: 'Lab notes · Lilac', note: 'light lilac grey · Array on intro keywords', s: { pal: 'charcoal', bg: '#ebe7f0', motif: 'keywords', head: 'system', body: 'system', label: 'geistmono', name: 'newsreader-i', hs: 's', bs: '16', depth: 'strong', shade: 'keywords' } },
    { name: 'Lab notes · Clay', note: 'light warm clay · Array on years', s: { pal: 'charcoal', bg: '#efe5dd', motif: 'years', head: 'system', body: 'system', label: 'geistmono', name: 'newsreader-i', hs: 's', bs: '16', depth: 'strong', shade: 'keywords' } },
    { name: 'Lab notes · Fog blue', note: 'light blue-grey · Array on labels + years', s: { pal: 'charcoal', bg: '#e4e9ee', motif: 'labels-years', head: 'system', body: 'system', label: 'geistmono', name: 'newsreader-i', hs: 's', bs: '16', depth: 'strong', shade: 'keywords' } },
  ] },
  { title: 'Your favourites, more text shades', combos: [
    { name: 'Field guide · linen', note: 'Sentient · General Sans · Plex Mono · Garamond italic · grey sentence, dark keywords', s: { pal: 'linen', shade: 'keywords', head: 'sentient', body: 'general', label: 'plex', name: 'garamond-i', hs: 'm', bs: '16' } },
    { name: 'Field guide · smoke', note: 'same fonts · grey page · dark keywords, older items fade', s: { depth: 'strong', pal: 'smoke', shade: 'fade', head: 'sentient', body: 'general', label: 'plex', name: 'garamond-i', hs: 'm', bs: '16' } },
    { name: 'Lab notes · pebble', note: 'SF · SF · Geist Mono · Newsreader italic · 5 greys by role', s: { depth: 'soft', pal: 'pebble', shade: 'roles', head: 'system', body: 'system', label: 'geistmono', name: 'newsreader-i', hs: 's', bs: '16' } },
    { name: 'Lab notes · charcoal', note: 'same fonts · charcoal · grey sentence, dark keywords', s: { depth: 'strong', pal: 'charcoal', shade: 'keywords', head: 'system', body: 'system', label: 'geistmono', name: 'newsreader-i', hs: 's', bs: '16' } },
    { name: 'Agentiquette · linen', note: 'SF · SF 16 airy · grey sentence, dark keywords', s: { depth: 'soft', pal: 'linen', shade: 'keywords', head: 'system', body: 'system', hs: 's', bs: '16' } },
    { name: 'Agentiquette · pebble', note: 'SF · SF 16 airy · mid-grey page · keywords, older items fade', s: { pal: 'pebble', shade: 'fade', head: 'system', body: 'system', hs: 's', bs: '16' } },
    { name: 'Archive · stone', note: 'EB Garamond · Switzer · small caps · medium names · 5 greys by role', s: { pal: 'stone', shade: 'roles', head: 'garamond', body: 'switzer', label: 'smallcaps', name: 'medium', hs: 'm', bs: '16' } },
    { name: 'Archive · smoke', note: 'same fonts · grey page · grey sentence, dark keywords', s: { depth: 'strong', pal: 'smoke', shade: 'keywords', head: 'garamond', body: 'switzer', label: 'smallcaps', name: 'medium', hs: 'm', bs: '16' } },
    { name: 'Archive · small', note: 'EB Garamond small · Switzer · small caps · medium names · stone', s: { pal: 'stone', shade: 'keywords', head: 'garamond', body: 'switzer', label: 'smallcaps', name: 'medium', hs: 's', bs: '15' } },
  ] },
  { title: 'Array as a dotted motif', combos: [
    { name: 'Khand + Array', note: 'Khand · Khand · Array labels and years · cream on near-black', s: { pal: 'cream', head: 'khand', body: 'khand', label: 'khand', name: 'khand', motif: 'labels-years', hs: 'l', bs: '15' } },
    { name: 'Dotted lab notes', note: 'SF · SF · Geist Mono · Newsreader italic · Array labels and years', s: { pal: 'stone', head: 'system', body: 'system', label: 'geistmono', name: 'newsreader-i', motif: 'labels-years', hs: 's', bs: '16', depth: 'soft' } },
    { name: 'Dotted field guide', note: 'Sentient · General Sans · Plex Mono · Garamond italic · Array labels', s: { pal: 'linen', head: 'sentient', body: 'general', label: 'plex', name: 'garamond-i', motif: 'labels', hs: 'm', bs: '16' } },
    { name: 'Dotted agentiquette', note: 'SF · SF 16 · Array years only', s: { pal: 'stone', head: 'system', body: 'system', motif: 'years', hs: 's', bs: '16', depth: 'soft' } },
    { name: 'Dotted archive', note: 'EB Garamond · Switzer · small caps · Array keywords in the intro', s: { pal: 'stone', head: 'garamond', body: 'switzer', label: 'smallcaps', name: 'medium', motif: 'keywords', hs: 'm', bs: '16' } },
    { name: 'Dotted night', note: 'Baskerville · Geist · JetBrains · Baskerville italic · Array keywords and years', s: { pal: 'navy', head: 'baskerville', body: 'geist', label: 'jetbrains', name: 'baskerville-i', motif: 'all', hs: 'l', bs: '15', depth: 'strong' } },
  ] },
  { title: 'Like Agentiquette', combos: [
    { name: 'Agentiquette', note: 'SF · SF 16 airy · stone', s: { pal: 'stone', head: 'system', body: 'system', hs: 's', bs: '16' } },
    { name: 'Notebook', note: 'SF · SF · Caveat labels · Instrument italic names', s: { pal: 'stone', head: 'system', body: 'system', label: 'caveat', name: 'instrument-i', hs: 's', bs: '16' } },
    { name: 'Lab notes', note: 'SF · SF · Geist Mono labels · Newsreader italic names', s: { pal: 'stone', head: 'system', body: 'system', label: 'geistmono', name: 'newsreader-i', hs: 's', bs: '16' } },
    { name: 'Margins', note: 'Instrument Serif · SF · Caveat labels · Instrument italic names', s: { pal: 'stone', head: 'instrument', body: 'system', label: 'caveat', name: 'instrument-i', hs: 'l', bs: '16' } },
    { name: 'Field guide', note: 'Sentient · General Sans · Plex Mono labels · Garamond italic names', s: { pal: 'stone', head: 'sentient', body: 'general', label: 'plex', name: 'garamond-i', hs: 'm', bs: '16' } },
    { name: 'Workshop', note: 'Helvetica Neue · SF · JetBrains labels · Baskerville italic names', s: { pal: 'stone', head: 'helvetica', body: 'system', label: 'jetbrains', name: 'baskerville-i', hs: 's', bs: '16' } },
    { name: 'Archive', note: 'EB Garamond · Switzer · small caps labels · medium names', s: { pal: 'stone', head: 'garamond', body: 'switzer', label: 'smallcaps', name: 'medium', hs: 'm', bs: '16' } },
  ] },
  { title: 'Like Night', combos: [
    { name: 'Night', note: 'Baskerville 44 · Geist · navy', s: { pal: 'navy', head: 'baskerville', body: 'geist', hs: 'l', bs: '15' } },
    { name: 'Night library', note: 'Baskerville · Geist · Geist Mono labels · Baskerville italic names', s: { pal: 'navy', head: 'baskerville', body: 'geist', label: 'geistmono', name: 'baskerville-i', hs: 'l', bs: '15' } },
    { name: 'Night journal', note: 'Newsreader · Satoshi · Plex Mono labels · Instrument italic names', s: { pal: 'navy', head: 'newsreader', body: 'satoshi', label: 'plex', name: 'instrument-i', hs: 'l', bs: '15' } },
    { name: 'Night garden', note: 'Fraunces · Inter · Caveat labels · Garamond italic names', s: { pal: 'navy', head: 'fraunces', body: 'inter', label: 'caveat', name: 'garamond-i', hs: 'm', bs: '15' } },
    { name: 'Night opera', note: 'Cormorant · General Sans · small caps labels · Cormorant italic names', s: { pal: 'navy', head: 'cormorant', body: 'general', label: 'smallcaps', name: 'cormorant-i', hs: 'l', bs: '15' } },
    { name: 'Night press', note: 'Zodiak · Switzer · JetBrains labels · Fraunces italic names', s: { pal: 'navy', head: 'zodiak', body: 'switzer', label: 'jetbrains', name: 'fraunces-i', hs: 'm', bs: '15' } },
    { name: 'Night letters', note: 'Instrument Serif · Geist · serif italic labels · medium names', s: { pal: 'navy', head: 'instrument', body: 'geist', label: 'italic', name: 'medium', hs: 'l', bs: '15' } },
  ] },
  { title: 'Others', combos: [
    { name: 'Sartini', note: 'Gambarino · Satoshi · 4 colours, 3 sizes, no borders', s: { pal: 'four', head: 'gambarino', body: 'satoshi', hs: 'm', bs: '15', rules: 'on' } },
    { name: 'Rachel', note: 'Baskerville · Inter 15 · slate', s: { pal: 'slate', head: 'baskerville', body: 'inter', hs: 'm', bs: '15' } },
    { name: 'Jerry', note: 'Helvetica Neue · Helvetica 14 · warm ash', s: { pal: 'ash', head: 'helvetica', body: 'helvetica', hs: 's', bs: '14' } },
    { name: 'Gallery', note: 'Instrument Serif · Geist · Geist Mono labels · graphite', s: { pal: 'graphite', head: 'instrument', body: 'geist', label: 'geistmono', hs: 'l', bs: '15' } },
    { name: 'Journal', note: 'Newsreader · Inter · Newsreader italic names · fog', s: { pal: 'fog', head: 'newsreader', body: 'inter', name: 'newsreader-i', hs: 'm', bs: '16' } },
    { name: 'Erode', note: 'Erode · Switzer · Plex Mono labels · Erode names · graphite', s: { pal: 'graphite', head: 'erode', body: 'switzer', label: 'plex', name: 'heading', hs: 'm', bs: '15' } },
  ] },
]
const COMBOS = GROUPS.flatMap((g) => g.combos)

const AXES: { key: Key; label: string; opts: [string, string][] }[] = [
  { key: 'pal', label: 'Colours', opts: [['linen', 'Linen'], ['pebble', 'Pebble'], ['smoke', 'Smoke'], ['charcoal', 'Charcoal'], ['stone', 'Stone'], ['navy', 'Navy'], ['slate', 'Slate'], ['ash', 'Ash'], ['graphite', 'Graphite'], ['fog', 'Fog'], ['four', '4 colours'], ['cream', 'Cream'], ['jerry', 'Jerry Di'], ['rachel', 'Rachel']] },
  { key: 'depth', label: 'Shade strength (how far apart the greys are)', opts: [['soft', 'Soft'], ['medium', 'Medium'], ['strong', 'Strong']] },
  { key: 'shade', label: 'Text shades', opts: [['flat', 'Flat'], ['roles', '5 greys by role'], ['keywords', 'Grey sentence, dark keywords'], ['fade', 'Keywords + older items fade']] },
  { key: 'head', label: 'Heading font', opts: [['system', 'SF / system'], ['helvetica', 'Helvetica Neue'], ['geist', 'Geist'], ['baskerville', 'Libre Baskerville'], ['baskervville', 'Baskervville'], ['caslon', 'Libre Caslon Text'], ['crimson', 'Crimson Pro'], ['lora', 'Lora'], ['spectral', 'Spectral'], ['literata', 'Literata'], ['ptserif', 'PT Serif'], ['gelasio', 'Gelasio'], ['instrument', 'Instrument Serif'], ['newsreader', 'Newsreader'], ['source', 'Source Serif'], ['garamond', 'EB Garamond'], ['cormorant', 'Cormorant'], ['fraunces', 'Fraunces'], ['zodiak', 'Zodiak'], ['erode', 'Erode'], ['sentient', 'Sentient'], ['gambarino', 'Gambarino'], ['khand', 'Khand']] },
  { key: 'hs', label: 'Heading size', opts: [['xs', 'Tiny (Jerry)'], ['s', 'Small'], ['m', 'Medium'], ['l', 'Large']] },
  { key: 'body', label: 'Body font', opts: [['intertight', 'Inter Tight'], ['hanken', 'Hanken Grotesk'], ['instrsans', 'Instrument Sans'], ['albert', 'Albert Sans'], ['schibsted', 'Schibsted Grotesk'], ['public', 'Public Sans'], ['system', 'SF / system'], ['helvetica', 'Helvetica Neue'], ['inter', 'Inter'], ['geist', 'Geist'], ['satoshi', 'Satoshi'], ['khand', 'Khand'], ['general', 'General Sans'], ['switzer', 'Switzer'], ['figtree', 'Figtree']] },
  { key: 'bs', label: 'Body size', opts: [['13', '13px (Jerry)'], ['14', '14px'], ['15', '15px'], ['16', '16px']] },
  { key: 'label', label: 'Label font (Most recently, years, tabs)', opts: [['same', 'Same as body'], ['jerry', 'Helvetica 500 (Jerry)'], ['smallcaps', 'Small caps'], ['geistmono', 'Geist Mono'], ['plex', 'Plex Mono'], ['jetbrains', 'JetBrains Mono'], ['italic', 'Serif italic'], ['caveat', 'Caveat (hand)'], ['khand', 'Khand caps']] },
  { key: 'name', label: 'Name font (companies, projects)', opts: [['same', 'Same as body'], ['medium', 'Body, medium'], ['heading', 'Heading font'], ['baskerville-i', 'Baskerville italic'], ['instrument-i', 'Instrument italic'], ['newsreader-i', 'Newsreader italic'], ['garamond-i', 'Garamond italic'], ['cormorant-i', 'Cormorant italic'], ['fraunces-i', 'Fraunces italic'], ['khand', 'Khand']] },
  { key: 'motif', label: 'Array dotted motif (where it appears)', opts: [['none', 'Nowhere'], ['labels', 'Section labels + tabs'], ['years', 'Years + clock'], ['labels-years', 'Labels + years'], ['keywords', 'Intro keywords'], ['all', 'All of these']] },
  { key: 'sig', label: 'Your name', opts: [['pixelify', 'Pixelify Sans (the Play font)'], ['helvetica', 'Helvetica, small (Jerry)'], ['array', 'Array (dotted)'], ['array-small', 'Array, smaller'], ['silkscreen', 'Silkscreen'], ['pressstart', 'Press Start 2P'], ['jersey', 'Jersey 10'], ['tiny5', 'Tiny5'], ['micro5', 'Micro 5'], ['vt323', 'VT323'], ['jacquard', 'Jacquard 12 (blackletter)'], ['doto', 'Doto (dotted)'], ['dotgothic', 'DotGothic16'], ['sixtyfour', 'Sixtyfour'], ['jersey15', 'Jersey 15'], ['jersey20', 'Jersey 20'], ['jersey25', 'Jersey 25'], ['jersey10c', 'Jersey 10 Charted (grid)'], ['jersey15c', 'Jersey 15 Charted (grid)'], ['micro5c', 'Micro 5 Charted (grid)'], ['jacquard24', 'Jacquard 24 (blackletter)'], ['bastarda', 'Jacquarda Bastarda 9'], ['workbench', 'Workbench (round dots)'], ['bytesized', 'Bytesized (tiny grid)'], ['handjet', 'Handjet'], ['rubikpx', 'Rubik Pixels'], ['bitgrid', 'Bitcount Grid Double'], ['bitprop', 'Bitcount Prop Single'], ['bitsingle', 'Bitcount Single'], ['silkbold', 'Silkscreen Bold'], ['coral', 'Coral Pixels (colour)'], ['nabla', 'Nabla (3D colour)'], ['sixtyconv', 'Sixtyfour Convergence (colour)'], ['script', 'Script (Mrs Saint Delafield)']] },
  { key: 'sigslant', label: 'Your name: slant', opts: [['upright', 'Upright'], ['italic', 'Italic'], ['strong', 'More slanted']] },
  { key: 'cstitle', label: 'Case-study titles (inside the popups)', opts: [['array', 'Array'], ['array-big', 'Array, large'], ['heading', 'Heading font']] },
  { key: 'csmix', label: 'Case-study text: mixed fonts and greys', opts: [['on', 'On'], ['off', 'Off']] },
  { key: 'rules', label: 'Sartini rules (3 sizes, no borders or shadows)', opts: [['off', 'Off'], ['on', 'On']] },
]
const SWATCH: Record<string, [string, string]> = { rachel: ['#14181d', '#ffffff'], jerry: ['#fcfcfc', '#0f0f0f'],
  slate: ['#13161b', '#ffffff'], ash: ['#111111', '#ffffff'], stone: ['#1a1817', '#fbfbfa'], graphite: ['#161616', '#fafafa'],
  fog: ['#202124', '#ececea'], linen: ['#1d1b19', '#f4f2ee'], pebble: ['#262422', '#e8e6e1'], smoke: ['#2f2e2c', '#d9d7d3'], charcoal: ['#121212', '#f0efed'], navy: ['#1c2331', '#f6f5f3'], four: ['#0f0f0f', '#ffffff'], cream: ['#121212', '#f3efdf'],
}
const FONTS = [
  'https://fonts.googleapis.com/css2?family=Baskervville&family=Libre+Caslon+Text&family=Crimson+Pro:wght@400&family=Lora:wght@400&family=Spectral:wght@400&family=Literata:opsz,wght@7..72,400&family=PT+Serif&family=Gelasio&family=Inter+Tight:wght@400;500&family=Hanken+Grotesk:wght@400;500&family=Instrument+Sans:wght@400;500&family=Albert+Sans:wght@400;500&family=Schibsted+Grotesk:wght@400;500&family=Public+Sans:wght@400;500&display=swap',
  'https://fonts.googleapis.com/css2?family=Caveat:wght@500&family=Cormorant+Garamond:ital,wght@0,500;1,500&family=EB+Garamond:ital@0;1&family=Fraunces:ital,opsz,wght@0,9..144,400;1,9..144,400&family=Geist+Mono:wght@400;500&family=Geist:wght@400;500&family=IBM+Plex+Mono:wght@400&family=Khand:wght@400;500&family=Instrument+Serif:ital@0;1&family=Newsreader:ital,opsz,wght@0,6..72,400;1,6..72,400&family=Source+Serif+4:opsz,wght@8..60,400&display=swap',
  'https://fonts.googleapis.com/css2?family=Silkscreen:wght@400;700&family=Press+Start+2P&family=Jersey+10&family=Tiny5&family=Micro+5&family=VT323&family=Jacquard+12&family=Doto:wght@700&family=DotGothic16&family=Sixtyfour&display=swap',
  'https://fonts.googleapis.com/css2?family=Jersey+15&family=Jersey+20&family=Jersey+25&family=Jersey+10+Charted&family=Jersey+15+Charted&family=Micro+5+Charted&family=Jacquard+24&family=Jacquarda+Bastarda+9&family=Workbench&family=Bytesized&family=Sixtyfour+Convergence&family=Handjet:wght@600&family=Rubik+Pixels&family=Coral+Pixels&family=Bitcount+Grid+Double:wght@500&family=Bitcount+Prop+Single:wght@500&family=Bitcount+Single:wght@500&family=Nabla&display=swap',
  // Fontshare only answers the first family when several are combined, so one request per family
  'https://api.fontshare.com/v2/css?f[]=gambarino@400&display=swap',
  'https://api.fontshare.com/v2/css?f[]=satoshi@400,500&display=swap',
  'https://api.fontshare.com/v2/css?f[]=general-sans@400,500&display=swap',
  'https://api.fontshare.com/v2/css?f[]=switzer@400,500&display=swap',
  'https://api.fontshare.com/v2/css?f[]=zodiak@400&display=swap',
  'https://api.fontshare.com/v2/css?f[]=erode@400&display=swap',
  'https://api.fontshare.com/v2/css?f[]=sentient@400&display=swap',
  'https://api.fontshare.com/v2/css?f[]=array@400&display=swap',
]

// Custom background: derive the whole text ramp from one colour, so the greys carry a hint of it and stay readable.
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const hex = (c: number[]) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')
const mix = (a: string, b: string, t: number) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)) }
const lum = (h: string) => { const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }); return .2126 * r + .7152 * g + .0722 * b }
const BG_VARS = ['--paper', '--pg', '--ink', '--body', '--soft', '--faint', '--line', '--teal', '--thumb']
let bgDark: boolean | null = null // the dark/light state a custom colour set; the moon button is any other change
let themeDark = true
function applyBg(bg: string) {
  const st = document.documentElement.style
  const r = document.documentElement
  if (!/^#[0-9a-f]{6}$/i.test(bg)) {
    BG_VARS.forEach((v) => st.removeProperty(v)); st.removeProperty('color-scheme')
    if (r.hasAttribute('data-sk-bg')) { r.removeAttribute('data-sk-bg'); bgDark = null; r.classList.toggle('dark', themeDark) }
    return
  }
  const light = lum(bg) > .32
  if (!r.hasAttribute('data-sk-bg')) themeDark = r.classList.contains('dark')
  r.setAttribute('data-sk-bg', '')
  bgDark = !light; r.classList.toggle('dark', !light)
  const ink = mix(bg, light ? '#111111' : '#f5f5f5', .9)
  const vals: Record<string, string> = {
    '--paper': bg, '--pg': mix(bg, '#ffffff', light ? .45 : .06), '--ink': ink, '--teal': ink,
    '--body': mix(bg, ink, .7), '--soft': mix(bg, ink, .56), '--faint': mix(bg, ink, .4), '--line': mix(bg, ink, .13), '--thumb': mix(bg, ink, .07),
  }
  for (const [k, v] of Object.entries(vals)) st.setProperty(k, v)
  st.setProperty('color-scheme', light ? 'light' : 'dark')
}

function apply(s: Skin | null) {
  const r = document.documentElement
  const f = s && full(s)
  for (const k of KEYS) { if (k === 'bg') continue; if (f) r.setAttribute(`data-sk-${k}`, f[k]); else r.removeAttribute(`data-sk-${k}`) }
  applyBg(f ? f.bg : 'none')
}
const paperHex = () => { if (typeof window === 'undefined') return '#f4f2ee'; const v = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim(); return /^#[0-9a-f]{6}$/i.test(v) ? v : '#f4f2ee' }
const BG_SWATCHES = ['#ffffff', '#f4f2ee', '#e8e6e1', '#d9d7d3', '#eef0f2', '#e9ecef', '#f3efe7', '#ece6f0', '#e7efe9', '#f6e9e4', '#1c2331', '#121212', '#1d1b19', '#26282c', '#1e2620', '#2a2230']

let saveT: ReturnType<typeof setTimeout>
export function SkinSwitcher() {
  const [show, setShow] = useState(false)
  const [open, setOpen] = useState(false)
  const [skin, setSkin] = useState<Skin | null>(null)

  useEffect(() => {
    const q = new URLSearchParams(location.search)
    if (!q.has('skins')) return
    setShow(true)
    for (const href of FONTS) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l) }
    let s: Skin | null = null
    try { s = JSON.parse(localStorage.getItem(STORE) || 'null') } catch {}
    const slug = (n: string) => n.toLowerCase().replace(/\s*·\s*/g, '-').replace(/\s+/g, '-')
    const c = COMBOS.find((x) => slug(x.name) === (q.get('skins') || '').toLowerCase())
    if (c) s = c.s
    const bg = q.get('bg')
    if (bg && /^[0-9a-f]{6}$/i.test(bg)) s = { ...(s || DEFAULT), bg: '#' + bg }
    setSkin(s); apply(s)
  }, [])

  useEffect(() => {
    const r = document.documentElement
    const mo = new MutationObserver(() => {
      if (!r.hasAttribute('data-sk-bg') || r.classList.contains('dark') === bgDark) return
      themeDark = r.classList.contains('dark')
      setSkin((s) => { const n = s && { ...s, bg: 'none' }; apply(n); try { if (n) localStorage.setItem(STORE, JSON.stringify(n)) } catch {}; return n })
    })
    mo.observe(r, { attributes: true, attributeFilter: ['class'] })
    return () => mo.disconnect()
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    addEventListener('keydown', onKey); return () => removeEventListener('keydown', onKey)
  }, [])

  const set = (s: Skin | null) => {
    setSkin(s); apply(s)
    try { if (s) localStorage.setItem(STORE, JSON.stringify(s)); else localStorage.removeItem(STORE) } catch {}
  }

  // while dragging in the colour dialog: repaint without saving on every tick
  const preview = (bg: string) => { const s = { ...(cur || DEFAULT), bg }; setSkin(s); apply(s); clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(STORE, JSON.stringify(s)) } catch {} }, 300) }

  if (!show) return null
  const cur = skin && full(skin)
  const shown = cur && cur.bg !== 'none' ? cur.bg : paperHex()
  const same = (b: Skin) => !!cur && KEYS.every((k) => cur[k] === full(b)[k])
  const active = COMBOS.find((c) => same(c.s))
  return (
    <div className="sk">
      {open && (
        <div className="pn" role="dialog" aria-label="Try type and colour combinations">
          {GROUPS.map((g) => (
            <div key={g.title}>
              <p className="grp">{g.title}</p>
              <div className="row">
                {g.combos.map((c) => (
                  <button key={c.name} type="button" className="chip combo" aria-pressed={same(c.s)} onClick={() => set(c.s.bg || !cur || cur.bg === 'none' ? c.s : { ...c.s, bg: cur.bg })}>
                    {c.name}<small>{c.note}</small>
                  </button>
                ))}
              </div>
            </div>
          ))}
          <p className="grp">Mix your own</p>
          <p className="k">Background (any colour; text greys follow it)</p>
          <div className="row">
            <label className="chip"><input type="color" value={shown} onChange={(e) => set({ ...(cur || DEFAULT), bg: e.target.value })} style={{ width: 22, height: 18, border: 0, padding: 0, background: 'none' }} />Pick</label>
            {BG_SWATCHES.map((c) => (
              <button key={c} type="button" className="chip" aria-label={`Background ${c}`} aria-pressed={!!cur && cur.bg === c} onClick={() => set({ ...(cur || DEFAULT), bg: c })} style={{ padding: 4 }}>
                <span className="dot" style={{ background: c, width: 16, height: 16 }} />
              </button>
            ))}
            <button type="button" className="chip" aria-pressed={!cur || cur.bg === 'none'} onClick={() => set({ ...(cur || DEFAULT), bg: 'none' })}>Palette's own</button>
          </div>
          {AXES.map((a) => (
            <div key={a.key}>
              <p className="k">{a.label}</p>
              <div className="row">
                {a.opts.map(([v, n]) => (
                  <button key={v} type="button" className="chip" aria-pressed={!!cur && cur[a.key] === v} onClick={() => set({ ...(cur || DEFAULT), [a.key]: v, ...(a.key === 'pal' ? { bg: 'none' } : {}) })}>
                    {a.key === 'pal' && <span className="dot" style={{ background: `linear-gradient(90deg, ${(SWATCH[v] || ['#ddd', '#222'])[0]} 50%, ${(SWATCH[v] || ['#ddd', '#222'])[1]} 50%)` }} />}
                    {n}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <p className="k">The moon / sun button switches light and dark, and clears a custom background.</p>
          <button type="button" className="reset" onClick={() => set(null)}>Back to the site's own look</button>
        </div>
      )}
      <div className="bar">
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Hide styles' : active ? `Styles · ${active.name}` : skin ? 'Styles · custom' : 'Styles'}
        </button>
        <label className="bgbtn" title="Background colour">
          <span style={{ background: cur && cur.bg !== 'none' ? cur.bg : 'conic-gradient(#f4f2ee, #d9d7d3, #1c2331, #e7efe9, #f6e9e4, #f4f2ee)' }} />
          <input type="color" aria-label="Background colour" value={shown}
            onChange={(e) => preview(e.target.value)} />
        </label>
        {cur && cur.bg !== 'none' && <button type="button" className="bgx" onClick={() => set({ ...cur, bg: 'none' })}>Reset background</button>}
      </div>
    </div>
  )
}
