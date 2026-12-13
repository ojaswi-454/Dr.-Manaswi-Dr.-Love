# Dr. Manaswi & Dr. Love wedding website

Static HTML/CSS/JS wedding invitation with a dancing welcome video, animated door-opening video, full-frame namaste invitation, event programme and music controls.

The music player's lock-screen artwork and link-sharing preview use the supplied couple photo in `assets/couple-new.jpeg`.

The Ganesh Nimantran event uses `assets/Ganesh-Nimantran-Background.mp4`; its date, ceremony and venue text are in the Ganesh event section of `index.html`.

The Mehendi and Vinayak Sthapna sections use `assets/Mehandi-Forward-6.5s.mp4` and `assets/Ganesh-Sthapna-Background.mp4`, respectively. Edit their event text in the corresponding sections of `index.html`.

The Sagai and Sangeet section uses `assets/Sagai-and-Sangeet-Background.mp4` and lists Sagai & Lagun at 4:00 PM and Sangeet & Dinner at 6:30 PM.

The Haldi section follows Sagai and Sangeet and uses `assets/Haldi-Background.mp4`.

After Haldi, the Baraat and Varmala section uses `assets/Baraat-and-Varmala-Background.mp4` and lists the welcome, reception and dinner details. The Phere and Vidaai sections use `assets/Phere-Background.mp4` and `assets/Vidaai-Background.mp4`; Phere is scheduled at midnight and Vidaai is dated 28 January 2027.

The programme index follows the event videos and uses `assets/Wedding-Programme-Board.mp4` to group all events by date from 23 to 28 January 2027. The RSVP section uses `assets/Wedding-RSVP-Board.mp4` behind the family details.

The opening, event, and RSVP pages use native scroll snapping in both directions. With reduced motion enabled, the invitation uses regular scrolling and instant anchor navigation.

Background videos load as each section approaches the viewport, regardless of the browser's Data Saver or network-type setting. Lightweight poster images appear while videos load, and each event has a themed color fallback if its media is unavailable. The door-opening video is attempted when the invitation is opened; reduced-motion settings, playback errors, or an eight-second timeout reveal the invitation as a fallback.

The invitation and event sections use a phone-first portrait frame, capped at 9:16 on wide screens. Wider screens show a solid warm-ivory background around the centered portrait content.

## Add Madhanya

The invitation uses `assets/madhanya.mp3`, a stereo MP3 encoded at 128 kbps to reduce its download size while remaining compatible across browsers. To replace it, provide an MP3 file that you own or have permission to use with that name. The page attempts muted playback as soon as it opens, then unmutes on the visitor's first interaction. Browsers may block even muted autoplay, and a website cannot override that policy; if playback is blocked, the first interaction starts the song. The music control remains available to pause, resume, or enable sound. Do not upload or redistribute copyrighted recordings without permission.

## Cloudflare Pages deployment

Edit the shared invitation in `main`. The wedding-day comments around ceremony
sections and programme entries tell the build which dates to include.

| Production branch | January dates | Pages project |
| --- | --- | --- |
| `main` | 23–28 | `dr-manaswi-dr-love-wedding` |
| `wedding-27th` | 23, 25, 27, 28 | `wedding-27th` |
| `wedding-25-27th` | 23, 24, 25, 27 | `wedding-25-27th` |

In each Pages project, set its production branch as listed above, use no
framework preset, and set the build command to `python3 scripts/build_invitation.py`
and the output directory to `dist`. Leave the root directory blank and disable
preview deployments if all builds should come from the production branches.
If a project name differs from the table, set `INVITATION_URL` to its public URL
in the production environment for correct link previews.

Release an updated `main` commit to all three projects with one push:

```bash
git push --atomic origin main main:refs/heads/wedding-27th main:refs/heads/wedding-25-27th
```

If you merge on GitHub, update local `main` first with `git pull --ff-only origin main`
while on `main`. Keep the deployment branches in sync by publishing from
`main` and making shared edits there.

To preview a specific variant locally, build it and serve the generated folder:

```bash
CF_PAGES_BRANCH=wedding-27th python3 scripts/build_invitation.py
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

## Details to confirm

- The Haldi venue is marked as to be confirmed.
- Confirm the residence address formatting `4/90 SIS, Mansarovar`.
- Confirm exact wording/spelling of the kids' request.
- The Instagram reference post could not be loaded, so the visual treatment remains an initial interpretation. A screen recording or screenshots would help refine it.
