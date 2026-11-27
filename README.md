[![make.fun · news-image-20261127](https://make.fun/badge/news-image-20261127.svg)](https://make.fun/bounty/news-image-20261127?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)
[![rank](https://make.fun/badge/news-image-20261127/irawanjong-commits/the-world-in-one-image-20261127/rank.svg)](https://make.fun/bounty/news-image-20261127/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)
[![reward](https://make.fun/badge/news-image-20261127/irawanjong-commits/the-world-in-one-image-20261127/reward.svg)](https://make.fun/bounty/news-image-20261127?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)

# The World in One Image — Friday 27 November 2026

![preview](preview.png)

## About

A Swiss / International Typographic Style front page summarising the
world news of Friday 27 November 2026, drawn entirely by an original
Node program (`main.ts`, Node 22, stdlib only — its own rasterizer,
hand-authored 5x7 bitmap font, drawn illustrations, and deterministic
PNG encoder). No packages, no network, no image assets.

Strict grid, black ink and a single red accent on off-white paper —
deliberately unlike the dark "WORLDWIRE" terminal of 26 November, the
red-top "Evening Extra" tabloid and navy-gold morning ledger of
25 November, and the warm-paper broadsheet of 24 November.

## The day's stories

- **Lead — Nvidia halts AI server shipments to Southeast Asia:** Nvidia
  told partners Dell and Super Micro to stop shipping AI servers to
  Malaysia, Singapore, Thailand and Indonesia (FT), as Washington
  closes the loophole that let Chinese firms rent advanced US chips
  abroad. A Commerce Department (BIS) rule in force since 19 November
  requires a licence for advanced computing exports to the four
  countries and Brazil; data centres serving China-based firms have
  90 days to licence. Megaspeed was put on the US Entity List.
- **Oil:** Brent settled $96.57 on Thursday (+8% in three sessions from
  Monday's $89.37 low; $96.19 Friday in Asia) after a projectile struck
  Aramco's Jazan refinery (400,000 b/d), killing a worker; the Houthis
  also claimed Ras Tanura, and Iran's Guards say two tankers hit mines
  in the Strait of Hormuz. OPEC+ meets Sunday on 2027 targets.
- **Markets:** US shut for Thanksgiving, short Black Friday session;
  S&P 500 futures +0.67%. Asia rebounded Thursday: Kospi +1.88%,
  Nikkei +1.85%, Taiex +3.05%. Nvidia $149.30 (−3.9% Wed), gold under
  $3,600/oz, WTI $84.84.
- **Macro:** ECB minutes showed rate-setters seeing need for another
  hike unless inflation improves markedly; the Bank of England warned
  the scale of AI financing threatens stability; the Bank of Korea
  resumed hikes. US Q3 GDP +4.3%, core PCE +3.3% y/y.
- **Briefs:** SpaceX cleared for 1M orbital data-centre satellites;
  an Iranian drone killed two Italians in Kuwait; Kioxia jumped on a
  Nvidia partnership; China warns it may retaliate over US tariffs.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
# writes out/entry.png (1024x1024, byte-identical on every run)
```
