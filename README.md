# Who is your godly parent?

An unofficial Percy Jackson fan quiz that works out which god is most likely your godly parent, which Camp Half-Blood cabin you'd sleep in, and which camp you'd fit best.

## How it works

- **20 everyday questions.** Each one is an indirect scenario with no obvious "right" answer, so you can't just pick the god you want.
- **Weighted scoring across 18 traits**, such as courage, strategy, loyalty, mischief, justice and discipline. Each answer nudges several traits at once.
- **19 gods, profiled from how Rick Riordan writes them and their kids.** That's the 18 Camp Half-Blood cabins, numbered as in the books, plus Bellona, a Roman-only goddess who only shows up for strongly Roman takers.
- **Traits are marked core, typical or varies a lot** for each god, so a kid who differs from their parent in the "varies a lot" areas isn't penalized for it.

## Your result

- Your top match and a runner-up
- Why you fit and where you differ from that god's kids
- An overall card with your strongest traits and your best camp fit: Camp Half-Blood, Camp Jupiter or both, with your parent's Roman form where the books give one
- **Save** makes a phone-sized (1080 × 1920) summary card to download
- **Share** opens your device's share menu with that card and a message linking to the quiz. Where there's no share menu, it copies the message instead

The shared link is whatever address the quiz is served from. To always send people somewhere specific, set `SHARE_URL` at the top of `share.js`.

Cohorts at Camp Jupiter are left out.

## Running it

It's plain HTML, CSS and JavaScript with no build step. Open `index.html` in a browser, or turn on GitHub Pages for this repo and serve it from the root of the default branch.

## Files

| File | What's in it |
| --- | --- |
| `index.html` | Page layout |
| `style.css` | Styles (Greek black-figure pottery look, with a dark mode) |
| `data.js` | Traits, god profiles, camp-fit weights and the questions |
| `score.js` | Scoring and matching |
| `share.js` | The result card image and the share menu |
| `app.js` | Quiz flow and the result screen |

Based on Rick Riordan's books. Not affiliated with Rick Riordan or his publishers.
