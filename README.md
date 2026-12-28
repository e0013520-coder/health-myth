# Spot the Health Myth

Play: https://e0013520-coder.github.io/health-myth/

Russian version: https://e0013520-coder.github.io/health-myth/ru/ (texts in `ru.mjs`)

Free health practice for students. The home screen is an open first aid kit with seven short lessons on self-care and warning signs: teeth, cuts, sleep, mood, cold or flu, dehydration and emergencies.

1. **Do it.** Put steps in order, sort warning signs, plan a night of sleep.
2. **Defend it.** Each lesson ends with a friend's post on the same topic. Find the false line, then choose a reply your friend will listen to.
3. **Class chat.** Six mixed posts. Every mistake lets the myth reach more of your 24 classmates. Some posts are completely true, so calling everything fake does not work.

4. **How sure are you?** You say it before every answer. A lucky guess does not count as learned.
5. **Friends write again.** Posts you guess or get wrong come back after 1, 3 or 7 days. You explain the fact in your own words, then compare it with the facts. This is [teach-back](https://www.ahrq.gov/health-literacy/improve/precautions/tool5.html), a method health workers use to check that they explained something clearly. What you write is not saved or sent.
6. **Send it home.** Any post can be sent as a link in English or Russian. The link holds only the post, nothing about you.

Every lesson and all 17 posts link to the official page they were checked against (NHS, CDC, FDA, NIH) on 27 December 2026. No account and no AI while you play. Progress stays in your browser.

## Limits

- It teaches warning signs. It does not diagnose.
- A nurse checked the health information and said it's correct. No doctor has reviewed it yet.
- The NHS anaphylaxis page was past its own review date (June 2026) when we read it.
- Which replies work best, and the 1, 3 and 7 day gaps, are our own design choices, not an official guideline.
- You check your own explanation. The site cannot tell whether it was right.
- Friends wait inside the site. It does not send notifications.

The posts, names and classmates are made up. How far a myth spreads is a game rule, not a scientific model.

## Run

```
python -m http.server 8130
```

Open http://localhost:8130. Tests: `node --test`.

## AI use

Built with help from Claude Code (code, post texts and source search).

## Credits

Font: Overpass, SIL Open Font License 1.1. All drawings are SVG code in `items.mjs`.
