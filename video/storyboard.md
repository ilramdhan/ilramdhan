# github.com/ilramdhan — Showcase Video · Storyboard v1

**Formats:** 16:9 1920×1080 @60 (with a 3840×2160 master if render time allows) · 9:16 1080×1920 @60
**Length:** 16:9 ≈ **58 s** · 9:16 ≈ **40 s** (the brief asked for 35–45 s / 25–35 s; the hook, tips and CTA add about 15 s, see decision D1)
**Voice:** none. The story is told in on-screen text, at most 2 lines at a time.
**Type:** Bricolage Grotesque 800 for titles, Inter 400/600 for body text, JetBrains Mono 500 for code and URLs (all from `profile/assets/fonts`).
**Stage:** `#0b0b0c` (dark) and `#e8e8ed` (light, for the light beats). One browser frame with GitHub chrome stays on screen; it changes content only through pushes and zooms, never through a cross-fade between pages.
**Easing:** `cubic-bezier(.22,1,.36,1)`. Slide 0.75 s, push 1.0 s, maximum zoom 1.8× on 2× sources.
**Arc:** *Hook (the problem) → Reveal → Proof (5 hero cards) → How (tips & tricks) → CTA.*

## Footage sources
| Type | Source | Method |
|---|---|---|
| **B-roll A**: real GitHub | the live github.com/ilramdhan page, logged out, dark, DPR 2 | Playwright live recording (authentic slow scroll, slight realtime motion is OK) |
| **B-roll B**: "ugly / generic" profiles | **local mock** README pages at `github.com/dev-sample` (fictional user): (1) an empty profile with a default avatar and "No README"; (2) a generic template: wall of shields badges, typing-SVG, the standard stats card, a wall of tech icons, everything centred and stacked | Playwright on a local replica (the same GitHub shell as the hero), so it looks real without shaming a real person |
| **B-roll C**: generator websites | screen-record 2–3 common README generator sites (one of them paid), **with logos and names blurred**, cursor clicking through a form | Playwright live, then blurred in Remotion (decision D2) |
| **B-roll D**: Actions | the real `Actions → profile.yml` run list on github.com (green checks, daily) and the `github-actions[bot]` "chore: refresh profile" commit | Playwright live, logged out (public repo) |
| **Motion**: all ilramdhan cards | local replica of the rendered README (GitHub markdown CSS, 830 px column, real GitHub header), each SVG inlined in its own shadow root | deterministic frame-by-frame capture: `getAnimations()` paused, then `currentTime` seeked per frame; DPR 2 |

## 16:9 shot list (≈58 s)

| # | Time | Visual & camera | On-screen text (≤2 lines) | SFX |
|---|---|---|---|---|
| 1 · Hook | 0:00–0:04 | **B-roll B1**: the empty `dev-sample` profile in the browser frame. A slow push-in toward the blank area. | **"Your GitHub profile still looks like this?"** | — (music starts at −∞ → fades in over 1.5 s) |
| 2 · Hook cont. | 0:04–0:08 | Horizontal push to **B-roll B2** (generic template: badge wall, typing SVG). Quick vertical scroll through it, then a horizontal push to **B-roll C** (generator site with blur: form, "Generate", then the same template output; a "PRO $" badge is visible). | "Or this — the same template as everyone else." / "Some people even pay for it." | whoosh #1 (soft) |
| 3 · Turn | 0:08–0:11 | A hard pause: the frame pulls back to 0.8, the title appears word by word above it, then the frame pushes back in. | **"Here's a README that builds itself."** | — |
| 4 · Reveal (B-roll A) | 0:11–0:17 | **Real github.com/ilramdhan**, dark: the page loads, then a slow live scroll across the hero, pinned repos and the top of the README. Authenticity beat. | "github.com/ilramdhan" (mono, lower-left) | whoosh #2 |
| 5 · Hero card | 0:17–0:20 | Vertical push into the **replica in light theme** (beats 5–7 stay light, so the switch in beat 8 has somewhere to go). The hero SVG plays: rise, pop, pulse dot, shine sweep. | — | — |
| 6 · Stats | 0:20–0:25 | Camera eases, zooming 1.6× onto **stats.svg**. The digit roll lands on **10,097**, the month bars grow, then hold 2.5 s. | "10,097 contributions" / "every number rolls in, live" | **tick-roll** under the counter |
| 7 · Streak / activity | 0:25–0:29 | Pan right to **activity.svg**: the heatmap cascade of 367 cells, the ring fills to 84%, and "42-day streak" rolls in. Hold. | "308 of 365 days active" | — |
| 8 · Theme switch | 0:29–0:32 | Vertical push down to **now + experience/education**. These cards have real `-light`/`-dark` variants; hero, stats and activity are single theme-neutral SVGs, so the switch is shown here. A **left-to-right wipe light→dark** (a clean vertical edge) across the whole frame; the cards swap via `<picture>` and the GitHub chrome changes too. From here to the end, everything stays dark. | "Light or dark —" / "it follows your GitHub theme." | **click** at the wipe start |
| 9 · Languages + WakaTime | 0:32–0:38 | Vertical push back up (dark now) to **languages.svg**; it replays its animation as the camera arrives. Zoom onto it (bars sweep: TS 42%, Go 29%…), then pan to **wakatime.svg**: the hours roll to **2,109**. Hold. | "2,109 hours in the editor" / "pulled from WakaTime, nightly" | whoosh #3 |
| 10 · Projects + links | 0:38–0:43 | Vertical push to **featured projects** (a 3×3 grid). The fake cursor hovers one card, the status bar shows `dompetku.ilramdhan.dev`, then a click opens a horizontal push to that live site (one frame, 1 s), then back. A quick pass over the socials row with the cursor showing each link. | "Every card is a link —" / "projects, posts, socials." | soft tick on the click |
| 11 · How (tips) | 0:43–0:48 | Three fast beats (1.6 s each) in the same frame, as a horizontal push between them: **(a)** B-roll D, Actions runs with green checks, "cron 47 1 * * *"; **(b)** a close-up of `<picture><source media="(prefers-color-scheme: dark)">`; **(c)** a close-up of an SVG `<style>` with `@keyframes roll`. | (a) "Auto-updated daily by GitHub Actions" (b) "Light/dark via <picture>" (c) "Pure CSS in SVG — no JS, no paid tools" | whoosh #4 (very soft) |
| 12 · CTA: star + follow | 0:48–0:52 | Back in the frame on the real github.com/ilramdhan (B-roll A): the fake cursor clicks **Follow**, then a horizontal push to the `ilramdhan/ilramdhan` repo, where it clicks **★ Star** and the counter ticks +1. This is a mock overlay, so no real click is sent. | "Like it? Star the repo ★" / "and follow on GitHub" | soft tick ×2 (counts as 1 SFX cue) |
| 13 · CTA: socials | 0:52–0:55 | Vertical push to the README's **Connect** row (the real social cards). The camera zooms to 1.4×, and the LinkedIn, X, Instagram and Website cards lift in turn (stagger 0.15 s). | "More tech & AI tips —" / "follow @ilramadhan_ · ilramdhan.dev" | — |
| 14 · End card | 0:55–0:58 | The frame pulls back to 0.8 and slides down; the end card rises (vertical push): the hero avatar, then **"github.com/ilramdhan"** large, with a row of social icons (GitHub, LinkedIn, X, Instagram) below it. Music resolves and fades out. | "Auto-updated daily · github.com/ilramdhan" / "★ Star · Follow · Stay tuned for tech & AI" | **chime** |

**SFX total: 8** (whoosh ×4, tick-roll ×1, link/follow tick ×1 reused, theme click ×1, chime ×1).

## 9:16 shot list (≈40 s). Recomposed, not cropped
The browser frame is about 1000 px wide in the upper-middle of the canvas, text sits in the lower third, and cards are **stacked and zoomed** (1.8×) so each card fills the width.

| # | Time | Visual | Text |
|---|---|---|---|
| 1 | 0:00–0:03 | B-roll B1, the empty profile filling the frame | "Your GitHub profile still looks like this?" |
| 2 | 0:03–0:06 | B-roll B2 then C (blur), as fast vertical pushes | "Same template as everyone. Some even pay." |
| 3 | 0:06–0:08 | Title on the stage | "Here's a README that builds itself." |
| 4 | 0:08–0:12 | B-roll A, a mobile-width live scroll of the real profile | "github.com/ilramdhan" |
| 5 | 0:12–0:16 | Stats card at full width, digits roll to 10,097 | "10,097 contributions" — tick-roll |
| 6 | 0:16–0:19 | Activity card stacked under it: heatmap and ring | "308 of 365 days active" |
| 7 | 0:19–0:22 | Experience + education stacked; light→dark wipe (these have real light/dark variants) | "Follows your GitHub theme" — click |
| 8 | 0:22–0:26 | Languages, then WakaTime stacked | "2,109 hours, synced nightly" |
| 9 | 0:26–0:29 | Projects grid, cursor tap, then the link | "Every card is a link" |
| 10 | 0:29–0:32 | Actions green checks | "Auto-updated daily by GitHub Actions" |
| 11 | 0:32–0:35 | Cursor taps Follow, then ★ Star on the repo (mock overlay) | "Star the repo ★ · follow on GitHub" — tick |
| 12 | 0:35–0:37 | Connect social cards stacked 2×2, zoomed | "Tech & AI tips: @ilramadhan_ · ilramdhan.dev" |
| 13 | 0:37–0:40 | End card with social icons | "github.com/ilramdhan" / "★ Star · Follow" — chime |

SFX in 9:16: 6 (whoosh ×2, tick-roll, click, tick, chime).

## Audio
- **Music prompt (ElevenLabs Music):** *"Minimal warm electronic lo-fi instrumental, 104 BPM, soft Rhodes chords, mellow sub bass, light brushed hi-hats, gentle vinyl texture, optimistic and calm, no vocals, clean ending."* Two renders, 58 s and 40 s, each with a 1.5 s fade-in and a 2 s fade-out.
- **SFX prompts:** "soft airy whoosh, short, subtle"; "mechanical counter digits rolling, tiny soft ticks, 1.2 s"; "soft UI toggle click"; "light UI tap"; "gentle bright chime, single note, soft tail".
- **Mix:** SFX sit 10–14 dB under the music peak; the music ducks about 4 dB under each SFX (sidechaincompress); then a two-pass loudnorm to −14 LUFS integrated and −1 dBTP. The music licence depends on your ElevenLabs plan.

## Thumbnails
- **16:9:** a split image. On the left, the empty/generic profile, desaturated, with one thin strike-through line; on the right, the ilramdhan stats card + heatmap glowing. Headline: **"Your GitHub README, but alive."** (Bricolage 800), with "github.com/ilramdhan" in mono.
- **9:16:** the same idea stacked top/bottom, with the headline in the middle.

## Decisions needed from you
- **D1 · Length.** With the hook, tips and the star/follow/socials CTA it comes to ≈58 s / 40 s. **(a) Keep it (recommended; still under 60 s for Shorts/Reels)** · (b) trim to ≈50 s / 35 s by dropping beat 10's live-site push and tip 11c.
- **D5 · Social handles in the CTA.** X `@ilramadhan_` and `ilramdhan.dev` are taken from the README. Should Instagram or LinkedIn be named instead?
- **D2 · Generator sites (B-roll C).** Showing real third-party generator sites can read as calling out a specific product. **(a) Blur names and logos (recommended)** · (b) build a fictional generator-site mock instead · (c) show them unblurred.
- **D3 · On-screen language.** **(a) English (recommended; the profile is in English)** · (b) Bahasa Indonesia, e.g. *"Profil GitHub kamu masih kayak gini?"*
- **D4 · Hook avatar.** The fictional `dev-sample` user with GitHub's default identicon. OK?

Once you approve (with D1–D4), I'll run capture → audio → Remotion → render → QA.
