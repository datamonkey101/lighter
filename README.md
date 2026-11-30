# Lighter

A calm to-do app for when everything feels like too much. Put everything down, pick just three, shrink the hard ones, and let things go without guilt. Installable web app (PWA), works offline, keeps all data on the device (localStorage). No accounts, servers, ads, streaks or tracking.

## What it does
- **Everything tab:** brain dump (one thing per line). The list stays hidden behind a count until she chooses to look.
- **+ button (every screen):** one-tap quick capture, optional "low energy" / "needs focus" tag.
- **Today:** at most three things. "What should I do next?" picks one for her (matches her energy, prefers tasks with a tiny first step, gently surfaces older ones). Unfinished picks carry over quietly, with no overdue colours.
- **Shrink it:** turn a task into one two-minute first step.
- **Not today / Let it go:** both one tap, both undoable, both framed as choices.
- **A minute:** 60-second paced breathing (4 in, 6 out), then optional 5-4-3-2-1 grounding.
- **Done tab:** what she finished and what she let go, by day. No streaks.
- **Too much button (top of Today):** one tiny step with everything else hidden, "rest is allowed", 1-minute breathing, 3-minute body scan, soothing sound (rain or waves, generated on the device), 3-minute walk, park a worry, kind words, early signs.
- **Worry parking:** worries wait until her chosen worry time (default 6 pm). Then a card on Today asks her to look: make it a task, park till tomorrow, or let it go. Reminders: a daily calendar event (.ics, the reliable one), plus a notification if Lighter is open or running in the background.
- **Daily check-in:** "How full is your cup?" (0-10) plus energy, and her own early signs as chips. A full cup or a ticked sign suggests keeping just one thing today.
- **Capacity meter:** today's load against her usual pace (learned after 3 days of finished tasks; "needs focus" tasks count double). Offers to move one to tomorrow when it's over.
- **Breathing room:** plan two things instead of three, with the empty slot left on purpose.
- **Evening wind-down (from 8:30 pm):** see what she did, empty her head, pick tomorrow's things, then a kind word.

## Family life
- Task tags are "Quick one" and "Needs quiet time". Examples, first-step ideas and early signs are written for a parent's day.
- **Someone else?** on any task puts it on an ask list for a person (names editable in Settings). **Share the load** turns the list into a friendly message to copy or send, optionally with "what else I'm keeping track of". "They've got these" moves them to Done as handed off.
- **Me time:** a daily slot on Today that doesn't use up one of the three, with ideas, a "Feeling guilty?" reframe screen and permission-giving kind words.

## Calendar
"Put it in my calendar" (on any task), "Add to calendar" (on me time) and the worry-time and wind-down buttons in Settings add an event with a reminder. Google Calendar opens a pre-filled event; iPhone, Outlook and others get an .ics file. Nothing is synced or sent anywhere else.

## Personal note
Set `GIFT_NOTE` at the top of `app.js` to show a short note on the welcome screen. It also becomes the first of her kind words.

## Run locally
    python3 -m http.server 8000

## Deploy
Any static host. GitHub Pages: push these files to a public repo, then Settings > Pages > Deploy from branch > main / root. Bump `VERSION` in `sw.js` whenever files change.
