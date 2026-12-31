# Leo and His Brain: episode pipeline

How one episode goes from idea to posted Reel/Short. Episode 1 (`src/episodes/Ep01_SheSaidOk`) is the reference build: copy its structure, never its story.

## 0. Setup (fresh machine)
```bash
git clone https://github.com/WahibEjaz/leoandbrain-media.git
cd leoandbrain-media/engine && npm ci --loglevel=error
# fonts for emoji in chat bubbles: apt-get install -y fonts-noto-color-emoji (if missing)
```
`remotion.config.ts` points at `/usr/bin/google-chrome` with the `angle` GL renderer. Keep `Config.setConcurrency(1)`: concurrency 2 on a 2-CPU box gave ~12% corrupted, tiled frames.

## 1. Story (the most important step)
1. Read the story ledger (`claude/story-ledger.md` in the LEO project, mirror in `episodes/LEDGER.md`). The new premise, the gags, the twist and the closing line must not repeat anything listed there.
2. Shape: cold-open hook in the first 1 to 2 s (the Brain's most extreme line), a tiny relatable trigger, the Brain escalating in 2 or 3 steps, a twist, and a final button that loops back to the first line.
3. Funny check before building: every beat must have a joke or a turn; cut anything that only explains. 25 to 40 s total.
4. Write `script.ts` like Ep01: `LINES` (start, dur, caption chunks, `*highlight*` words), `SCENES` and key moment times `T`.

## 2. Voices (ElevenLabs via Composio, pinned account `elevenlabs_atrous-vial`)
`ELEVENLABS_TEXT_TO_SPEECH`, model `eleven_multilingual_v2`, `mp3_44100_128`.
- Narrator: Daniel `onwK4e9ZLuTAKqWW03F9`
- Brain: Liam `TX3LPaxmHKxFdv7VOQHJ`, then pitch up: `ffmpeg -i in.mp3 -af "asetrate=44100*1.12,aresample=48000,atempo=0.945" out.wav`
- Leo: Will `bIHbv24MWmeRgasZH58o`
- Her brain / other female: Laura `FGY2WhTYpPnrIDTdsKH5`
The tool returns an `s3url`. Download it in the workbench, commit it to `episodes/epNN/voice/` in this repo, then `git pull` locally. Convert to 48 kHz mono WAV in `public/audio/voice/epNN/`. Measure each clip's duration and set `LINES[].dur` from the real lengths.

## 3. Build the episode
- New folder `src/episodes/EpNN_<Slug>/` with `script.ts`, `EpisodeNN.tsx`, `CoverNN.tsx`; register both in `src/Root.tsx`.
- Characters: `Leo`, `Brain` (tint + bow for other people's brains), props in `components/scenes/Props.tsx`, room in `RoomScene.tsx`. New props/places are welcome; keep the approved Bob-like low-poly look.
- Overlays: `TitleCard` (top 265), `TimedCaptions` (top ~1330), `ChatThread`, `Corkboard`. Safe zone: nothing important in the top 250 px or bottom 350 px.
- Check stills before the full render: `node stills.mjs EpNN 1.0 5.0 ...` and look at every scene.

## 4. Sound
Copy `audio/mix_ep01.py` to `mix_epNN.py`, set the SFX timeline to the new `T` moments, run it. Output must be about -14 LUFS, true peak -1.5 dBTP.

## 5. Render and QA
```bash
npx remotion render EpNN out/epNN_video.mp4 --muted --crf=16        # ~6 min for 31 s
python3 tools/find_broken.py out/epNN_video.mp4                      # must print "broken: 0"
ffmpeg -i out/epNN_video.mp4 -i out/epNN_mix.wav -map 0:v -map 1:a \
  -vf "scale=in_range=full:out_range=tv,format=yuv420p" -c:v libx264 -preset slow -crf 15 \
  -profile:v high -level 4.2 -g 60 -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart out/epNN_final.mp4
npx remotion still CoverNN out/coverNN.png
```
QA gate: 1080x1920, 30 fps, yuv420p, audio present, loudness about -14 LUFS, a 2 fps contact sheet looked at by eye, captions in sync, no broken frames, cover readable at thumbnail size.

## 6. Publish (pinned accounts only, see `claude/account-guard.md`)
1. Copy `epNN_final.mp4` and `coverNN.jpg` to `episodes/epNN/` with unique file names, commit and push. Raw URL: `https://raw.githubusercontent.com/WahibEjaz/leoandbrain-media/main/episodes/epNN/<file>`.
2. Instagram, account `instagram_croon-dasi`: `INSTAGRAM_POST_IG_USER_MEDIA` (media_type REELS, video_url, cover_url, caption), then `INSTAGRAM_POST_IG_USER_MEDIA_PUBLISH` with max_wait_seconds 180. Read the post back.
3. YouTube: ONLY through `tools/yt_upload.py` (owner's own Google Cloud app, connection `ca_TcLulyH2CfPE`, see "YouTube upload status"). Write meta.json (title ending `#shorts`, description, tags), run `python3 tools/yt_upload.py --check`, then `python3 tools/yt_upload.py <mp4> meta.json`, wait 5 minutes and run `--verify <id>`. Never use `YOUTUBE_UPLOAD_VIDEO` through the Composio MCP.
4. Update the ledger and the learnings doc.

## FORMAT TEST: share and loop (owner approved 22 Dec 2026, Ep08 onward for 2 weeks)
Baseline and diagnosis: reports/baseline-2026-12-22.md. Every Short stalled at 1,000 to 2,000 views: the opening is fine, but the middle (seconds 7 to 18) loses viewers faster than similar Shorts, nobody rewatches (average view under 100%), and shares, saves and comments are almost zero. Rules for every episode during the test:
1. LENGTH 20 to 28 seconds (hard cap 28). The Brain's escalation starts by second 5. No stretch longer than about 3 seconds without a new joke, visual gag or turn. Cut any line that only explains.
2. LOOP ENDING: the last line is a hard punchline in the final second, then cut straight to the opening frame (same framing, same pose) so the end flows into the start. No outro, no fade, no hold after the punchline.
3. SHARE MOMENT: one on-screen card, tied to the joke and inside the safe zone, in the form "send this to the friend who ..." (specific and funny, under 10 words), shown for about 1.5 seconds near the turn, never over the punchline. The caption keeps its share ask too.
4. FIRST COMMENT: right after posting, post one A-or-B question that fits the episode (for example "On three or after three? A or B") as the first comment: Instagram with INSTAGRAM_POST_IG_MEDIA_COMMENTS (account instagram_croon-dasi), YouTube with `tools/yt_upload.py --comment <id> "<text>"`. The APIs cannot pin comments; the owner may pin them by hand. If a comment fails, note it and carry on.
5. Record in the ledger entry: length, the share line, the loop line and the comment question.
6. Do NOT do a stats review during the test: the owner will start the 2-week review himself.

## CINEMATIC LOOK (owner, 27 Dec 2026: use the cinematic-blender skill for every video)
The skill names ten effects. Blender/Cycles is far too slow for full episodes on this 2-CPU machine (about 6 minutes for ONE still), so the same ten effects are rebuilt in three.js in `src/components/scenes/Cinematic.tsx`. Read the cinematic-blender SKILL.md for what each effect should look like, then use the three.js versions:
1. EVERY 3D canvas: `<SoftboxKey />` instead of the old `<Lights />` (effect 2: one big soft key from the left, soft shadows, warm bounce), and `<CinematicFX focus={cam.target} />` as the LAST child inside `<ThreeCanvas>` (effects 9 and 10: bloom on bright things, split-tone grade with cool shadows and warm highlights, light vignette). See Ep09 `Canvas3D` for the exact wiring.
2. Per scene, add the 3 to 5 effects that suit it (more fight each other): `noisy(color, {amount, rough, bump})` materials for walls, floors, wood, boxes and food (effects 1, 3, 5; never on faces, eyes or text); `<Practical>` for anything that glows (fairy lights, a lamp, a phone or laptop screen, an oven, a candle) (effect 7); `<Steam t={t}>` for hot drinks, cooking, cold breath or smoke (effect 8); `<Scatter>` for snow, crumbs, confetti or leaves (effect 4); transmission/physical material only for water or glass (effect 6).
3. Depth of field is OFF by default (`dof={0}`). Use `dof={0.6 to 1}` only on a close-up with real depth behind the subject. Leo, the Brain and any text on set must stay sharp.
4. Check: `node tools/stills_ab.mjs EpNN <t1> <t2> ...` renders each time with the layer off and on (out/ab/). Look at both. Keep an effect only if it shows. Whites must stay clean and faces bright: the approved Bob-like look comes first, the effects only add depth and glow.
5. Cost: about 0.7 s per frame instead of 0.45 s, so a 25 s episode renders in about 9 minutes. Still concurrency 1, still run tools/find_broken.py.
6. Technical note: the @react-three/postprocessing wrapper draws nothing inside Remotion's ThreeCanvas; `Cinematic.tsx` uses a hand-built postprocessing EffectComposer that works. Draft renders can switch the layer off with inputProps `{"fx": false}`.

## VIDEO QA WITH REA-VIDEO (owner, 27 Dec 2026: use the rea-video skill when making videos)
`rea-video` (pip install --break-system-packages "rea-video[ocr] @ git+https://github.com/JuneYaooo/rea-video") breaks a video into shots, rhythm, packaging (captions, text pops) and sound. Use it on our OWN final MP4 before posting, as a second pair of eyes:
1. `rea-video decompose out/epNN_final.mp4 -o out/rea_epNN --lang en --ocr-lang en` (about 2 to 3 minutes; no VLM, no paid calls). Read `out/rea_epNN/VIDEO.md`, then `video/timeline.md`, `video/rhythm.md`, `video/sound.md`, `video/packaging.md`, and look at `storyboard.jpg` and `audio.png`. Do not read breakdown.json.
2. Check and fix before posting: the first change on screen within 1 second (hook); no stretch longer than about 3 seconds without a cut, a camera move or a new gag (rhythm key frames); every caption pop, title and share card lands with a sound effect or a beat (sound + packaging); captions inside the safe zone and on screen long enough to read; the last frame flows into the first (loop).
3. Ignore its "AI or not" verdict and its remake plan for our own videos. NEVER run `rea-video remake-run`, `remake`, Capsule Cinema or any paid generation.
4. When the owner shares a reference reel (for example a Bob episode), run the same breakdown on it and borrow structure and pacing only, never its jokes, drawings or characters.
5. Note in the ledger entry what rea-video flagged and what was fixed.

## TIMELY EPISODES (owner, 22 Dec 2026, after Ep07 "Mom said on three")
The owner liked the Christmas family-photo episode and wants more episodes tied to what is happening right now. For every run:
1. Look at the post date and the next 3 days. If a widely shared moment is on (holiday, season, new year, exams, payday, a big shared day), build the story around a small overthinking moment INSIDE it (Leo's tiny awkward problem, not the event itself). If nothing fits, write an evergreen story.
2. Name the moment in the title card, caption and title, so it is searchable (for example "New Year's Eve countdown").
3. Never politics, religion debates, tragedies, wars, disasters or news about real people. Greeting days only as warm, inclusive, light jokes.
4. The no-repeat rule still wins: a new premise every time, even inside the same holiday.
Upcoming moments in the test window (check the date on each run):
- 24 Dec, Christmas Eve: gift wrapping, last-minute gift shopping, "Secret Santa" gift reveal.
- 25 Dec, Christmas Day. Also Quaid-e-Azam Day in Pakistan; avoid political angles.
- 26 to 30 Dec: the week between the holidays (what day is it, leftovers, returning gifts).
- 31 Dec, New Year's Eve: the countdown, the midnight hug or kiss, the "Happy New Year" text to everyone.
- 1 to 3 Jan: New Year resolutions, the first gym day, writing the wrong year on things.
- 5 Jan: back to work or school after the holidays ("how was your break?").
Already used, do not repeat: the family Christmas photo "on three" (Ep07), the Christmas Eve surprise gift (Ep08), Mom's leftovers box (Ep09), Merry Christmas or Happy New Year in the lift (Ep10), nobody to hug at the New Year's Eve countdown (Ep11).

## YouTube upload status
WORKING (10 Dec 2026) through the owner's own Google Cloud app. The owner connected @leoandbrain to his custom Composio auth config `youtube-ukvfsf` (ac_UfF40RWbV3Dk); the Leo connection is `ca_TcLulyH2CfPE`. Uploads go through the Composio proxy with the owner's Composio API key, using `engine/tools/yt_upload.py` (env COMPOSIO_KEY and YT_CONNECTION). The key lives only in the scheduled task prompt, never in this repo. First upload this way: Ep02 ShOdUJ9YHtY, processed and still public after 6 minutes.
- Always run `--check` first: it must print channel UCOwSzv2D5yWG_q3EEEvpWww (@leoandbrain), otherwise upload nothing.
- The same auth config also holds The Thinking Box's connections (`ca_l_csuHA76sZQ`, user thinkingbox-owner). Never use them, never change or delete them, never change the auth config or the Google Cloud app.
- Composio's shared YouTube app (MCP account `youtube_sigma-zany`, tool YOUTUBE_UPLOAD_VIDEO) is BROKEN for uploads: 5 uploads were deleted by YouTube within minutes. It may still be used to list videos.

## Learnings
- 8 Dec 2026: concurrency 2 corrupted ~12% of frames (tiled title cards, no 3D). Concurrency 1 is clean; always run `tools/find_broken.py`.
- 8 Dec 2026: Remotion's raw output is yuvj420p; the final ffmpeg step converts to standard yuv420p bt709.
- 8 Dec 2026: `YOUTUBE_LIST_CHANNELS` can fail with quotaExceeded while `YOUTUBE_UPLOAD_VIDEO` still works. Use the connection list's user_info as the identity check and confirm `channelId` in the upload response.
- 8 Dec 2026: raw.githubusercontent.com serves the MP4 as application/octet-stream; Instagram accepted it fine (container FINISHED in ~50 s).
- Instagram allows at most 5 hashtags per post.
- 9 Dec 2026: both Composio YouTube uploads of Ep01 became "Deleted video" within minutes (uploads playlist shows title "Deleted video"). Always verify with YOUTUBE_LIST_CHANNEL_VIDEOS (part snippet,status) a few minutes after uploading.
- 10 Dec 2026: the shell can download the ElevenLabs `s3url` directly with curl; no workbench or GitHub round trip is needed for voice files.
- 10 Dec 2026: Leo takes optional `look`, `handTargets`, `stride` and `snow` props. Side characters reuse his rig with their own look (Ep02 stranger: bun hair, mustard top); Leo's defaults are unchanged.
- 10 Dec 2026: a 9:16 frame is narrow. Two characters side by side need the camera about 25 units back at fov 30; keep the hero shots at about 14 to 17 units. A time-lapse reads best as a wide front shot with a sky band above the roofline, with the sun and moon as 2D divs behind the transparent canvas.
- 10 Dec 2026: put `<fog>` far enough out (about 95 to 340) or a figure 110 units away disappears. Use `farSide` or keep cameras out of the far-side buildings.
- 10 Dec 2026: 3D props on the far side of a character from the camera hide gestures (the Brain's salute only read once it used its camera-side arm). Check gestures in a still.
- 10 Dec 2026: loudnorm at TP -1.5 measured -1.3 dBTP after AAC. Normalise the WAV to TP -2.2 to land near -1.8 dBTP in the final MP4.
- 10 Dec 2026: Composio YouTube uploads are deleted within minutes even after the owner's first manual upload in Studio (Ep02 7fSne7Z0Vac). Check with YOUTUBE_GET_VIDEO_DETAILS_BATCH about 4 minutes after uploading: a deleted upload returns no items, and the uploads playlist shows "Deleted video".
- 14 Dec 2026: split-screen phone calls (Ep03): two ThreeCanvas panels 620 px wide (left at x 0, right at x 460), clipped by a diagonal from (610, 0) to (470, 1920) with a white stripe on top. A seated character reads well with the panel camera about 11.5 units back at fov 30, target y about 2.48. Two canvases roughly double render time (36.8 s took about 16 min).
- 14 Dec 2026: the Leo rig now takes side-character extras in `look` (outfit "shirt", tie, apron, glasses, cap, headset; hairStyle "bald" and "slick"), plus `blush`, `tears`, `headChildren` and the "sad" expression; `handFrame()` gives the palm position for a hand target. Sets for desk, office, pizza place, call centre, kitchen and front door are in `components/scenes/CallSets.tsx`. Leo's own defaults are unchanged.
- 14 Dec 2026: a big incoming-call card in the middle of the frame covers the faces; a slim banner under the title card (top about 395) keeps the reaction visible.
- 14 Dec 2026: a flat prop (pizza dough) seen from a level camera is edge-on and disappears; tilt it about 0.75 rad toward the camera.
- 14 Dec 2026: ElevenLabs clips that start with "..." carry about 1 s of breathy near-silence that silenceremove at -45 dB keeps; trim it by hand. Long pauses inside a line can be shortened with a small envelope script; a line that should be interrupted can be cut in the mix with a `cut` value in `audio/epNN_lines.json` (see mix_ep03.py).
- 14 Dec 2026: two-pass loudnorm (I -14, TP -2.2) landed at -14.6 LUFS and -1.9 dBTP in the final MP4.
- 15 Dec 2026: coffee shop set and props are in `components/scenes/CafeSet.tsx` (CafeSet with `party`, Cup with a handwritten name, NameSticker for the Brain, Cake, PartyHat). Canvas text in a webfont (Permanent Marker) must wait for `document.fonts.load` under `delayRender`, or the texture bakes a fallback font for good.
- 15 Dec 2026: Leo's rig has hairStyle "pony" (fringe, side locks, ponytail, lashes) for side characters. A cap over a bun or ponytail hides the hair and a female side character reads as male; show the hair.
- 15 Dec 2026: wall signs high up sit behind the title card, and the floating Brain covers wall text behind it (it projects about 1.25x higher onto the back wall). Keep wall text between the title card's bottom (about 345 px) and the Brain, and check it in a still. Time tags work best left-aligned at top about 515.
- 15 Dec 2026: summing voices, music and SFX clipped the raw mix at 0 dBTP. Scale the raw mix to a 0.89 peak before the two-pass loudnorm (I -14, TP -2.2); the final MP4 measured -14.5 LUFS and -2.1 dBTP.
- 15 Dec 2026: a 33 s single-canvas cafe episode took about 17 minutes to render at concurrency 1 (990 frames), and the whole run took about 35 minutes, so the posts went live at about 17:25 PKT.
- 17 Dec 2026: supermarket set, self-checkout kiosk (screen states, alarm light with a point light, bagging scale), banana, carrier bag, basket and handheld scanner are in `components/scenes/ShopSet.tsx`. A kiosk in a 9:16 frame works best facing the camera with Leo beside it at 3/4 (rotY about 0.55, hips about 1.2 units left of the scanner); straight in front of it he shows his back, and anything more than about 1.15 units from his shoulder is out of reach for the arm rig.
- 17 Dec 2026: a 3/4 close-up of Leo leaning to a screen on his right needs the camera on the right side (Ep05 confession: camera x 1.35, z 11.8, target x 0.55); a frontal camera showed the back of his head.
- 17 Dec 2026: StreetScene puts trees at fixed x (24, 46...) and tall buildings behind the pavement, so a "calm outdoors with sky" shot came out as a tree or a wall. A small inline set (grass plane, pavement strip, a few trees, the 2D sun div behind the transparent canvas) gave clean sky in a minute.
- 17 Dec 2026: one voice clip can be reused for a repeating line: `audio/epNN_lines.json` takes `file` (the clip to play) and `cut` (seconds to keep) per entry, so the kiosk line cost 36 characters once instead of three times. `audio/cutpause.py` shortens long pauses inside a clip.
- 17 Dec 2026: a 36.8 s single-canvas episode (1104 frames) rendered in about 11 minutes at concurrency 1; the whole run took about 38 minutes, so both posts went live at about 17:30 PKT.
- 19 Dec 2026: walk-and-talk shots (Ep06): keep the walkers at the origin and slide the StreetScene group by -sx (a treadmill), so the shadow camera (centred on the origin) still covers them. Two walkers plus the Brain need the camera about 18 units back at fov 30; at 11 units the Brain sat under the title card. `StreetScene furniture={false}` hides the trees and lamp posts so nothing crosses the lens, and sx of 40 or more keeps Ep02's cafe out of frame.
- 19 Dec 2026: a female side character with hairStyle "pony" read as male from the front at walk-shot size. Shoulder-length hair as headChildren (two side locks and a back volume, `LongHair` in Episode06.tsx) fixed it.
- 19 Dec 2026: a camera inside a shop looking out (WigShopInside in `components/scenes/WalkSets.tsx`): build only the front wall around a window and put the camera at -z; light the people outside from inside the shop (a directional light from -z) or their faces are dark. Mannequin heads read best turned to face the camera.
- 19 Dec 2026: TitleCard at size 54 wrapped a 41-character title with one orphan word; size 45 keeps it on one line.
- 19 Dec 2026: a 37.9 s single-canvas episode (1137 frames) rendered in about 13 minutes at concurrency 1; the whole run took about 35 minutes, so both posts went live at about 17:28 PKT.
- 22 Dec 2026: family group photo on a couch (Ep07, `components/scenes/XmasSets.tsx`): seated heads in front hide the standing row's faces. Seat the front row wide apart (x +-0.95), stand the back person centred between them on a small step (hips y 1.98), and put the hero standing beside the couch arm (x 2.5, z 0.35) so he is seen head to toe. The whole family fits with the camera about 18 units back at fov 30.
- 22 Dec 2026: a "photo taken" beat: flash, then the same GroupShot with frozen poses inside a cropped 4:5 print (`PhotoPrint` in Episode07.tsx, scale 0.64, top 372). Keep the print's bottom edge above about 1300 px, or the white captions land on the white border and vanish. A red marker circle drawn on the print makes Leo's face read at phone size.
- 22 Dec 2026: a Leo close-up with the Brain above him needs the camera about 10 units back (at 8 the captions covered his mouth).
- 22 Dec 2026: the Leo rig has an outfit "sweater" (Christmas jumper, `knit` colour for band, snowflake, hem and cuffs) and the expressions "blink", "shout", "silly" (tongue-out wink) and "deadpan". Leo's defaults are unchanged.
- 22 Dec 2026: a counted line ("One... two... three!") was one ElevenLabs clip split at the silences into three words, so each number can sit on its own beat.
- 22 Dec 2026: render the cover as a still and look at it on its own: the first Ep07 cover cut Leo off and the Brain hid behind the title. A title box at top 1190 stays inside the 3:4 grid crop and leaves the Brain and faces clear.
- 22 Dec 2026: this sandbox's ffmpeg swaps `-preset slow -crf 15` for `-preset veryfast -crf 12` (34 s came to 30 MB); Instagram and YouTube took it fine. A 34.2 s single-canvas episode (1026 frames) rendered in about 12 minutes at concurrency 1; the whole run took about 45 minutes.
- 24 Dec 2026 (Ep08, first format-test episode, 22.3 s): between the title card (265 to 350 px) and the captions (1330 px) there are about 980 px for the Brain, a face and the share card. Frame faces so the chin sits above about 1050 px and put the share card at top 1085 (on the chest); in a close-up put the Brain beside the head (Ep08 "Great minds?" shot) instead of above it, or it lands under the title card.
- 24 Dec 2026: doorstep two-shot with the Brain above Leo (Ep08 porch, `components/scenes/GiftSets.tsx`): camera about 13.2 units back at fov 30, target y 3.55, Leo in the doorway at x -0.8, the guest at x 0.95 z 0.95, the Brain at y 5.1. At 14.6 units with target 3.15 the Brain sat under the title card. A pet at the guest's feet ends up in the bottom 350 px, so give it its own low close-up when it matters.
- 24 Dec 2026: a face peeking through a letterbox (`DoorInside`): build the door in pieces around a 1.0 by 0.44 slot with cast={false} (or the door shadows the face), open the inner flap to about -1.5 rad (at -1.15 it covers the eyes from a level camera), put the head about 0.78 units behind the door with hips at slot height minus 1.93, and add a small warm point light between the door and the face. Use the "frozen" face: "calm" brows read as grumpy through a slot.
- 24 Dec 2026: white captions vanish on a white patch (the cat's chest). Check what sits behind 1330 px in every close-up and reframe so the words land on a coloured area.
- 24 Dec 2026: `FrontPorch` children such as the door need the doorway offset group; a missing offset put the open door behind Leo's head as a red stripe. `PaperScraps` takes `lift` (0.45 for an unwrap at chest height so the scraps don't cover faces).
- 24 Dec 2026: YOUTUBE_LIST_CHANNEL_VIDEOS on youtube_sigma-zany returned 403 for both the channel id and mine=true. The uploads playlist read through the Leo connection (`yt_upload.proxy` on playlistItems, playlist UUOwSzv2D5yWG_q3EEEvpWww) worked for the duplicate check.
- 24 Dec 2026: a 22.3 s single-canvas episode (669 frames) rendered in about 11 minutes at concurrency 1; the whole run took about 33 minutes, so both posts went live at about 17:25 PKT.
- 26 Dec 2026 (Ep09): a standing Leo holding a prop at chest height with the Brain beside his head reads best with the camera about 13 units back at fov 30, target y 3.3 (box near 1160 px, captions below it). At 10 units the Brain was cut off at the edge and pushed under the title card.
- 26 Dec 2026: a box lid hinged at the back stands up between the box and the face from a front camera. For "look inside" shots drop the lid (`GlassBox noLid`), and for a pop-open gag make the lid fly up out of frame.
- 26 Dec 2026: flames on a hob are hidden behind Leo's back. Stand him beside the hob at 3/4 (rotY about 2.3) and spin him to camera on the FWOOSH, so the flames and his panic face read together. Wall props for a kitchen (smoke alarm) go between the upper cabinets and the hood at about y 4.8; higher they sit under the title card.
- 26 Dec 2026: `GlassBox` (half see-through walls, depthWrite off) reads "empty", "one nugget" and "full" at phone size; a stack of five in Leo's arms covers his face, which made a clear loop punchline in the cold-open framing. `SmokePuffs` takes `life`: use about 0.65 s near faces, or a puff hides a face for a whole line.
- 26 Dec 2026: a 21.15 s single-canvas episode (635 frames) rendered in about 11 minutes at concurrency 1; the whole run took about 32 minutes, so both posts went live at about 17:25 PKT.
- 29 Dec 2026 (Ep10, first episode with the cinematic layer): a lift interior (`components/scenes/LiftSets.tsx`) works with the camera standing where the doors are: run the floor and ceiling on toward the camera and skip the side walls (at 13 units and fov 30 the 9:16 frame never reaches walls 2.4 units out). Ceiling at 5.9 leaves room for the Brain at y 5.05. Two-shot: camera [0, 3.75, 13.2], target y 3.55, Leo at x -0.85, guest at 0.85, Brain at [-0.55, 5.05]; at x -1.3 the Brain was cut by the frame edge.
- 29 Dec 2026: a 2D corner display (the lift floor and date panel) fights the Brain in close-ups where it sits beside the head. Show such panels only on the wide shots.
- 29 Dec 2026: make noisy() set materials once at module level (`const M = { ... }`), not inside JSX, so each frame reuses them.
- 29 Dec 2026: a long prop held between two points (the dead tree from a man's hands to Leo's face) is easiest as a group with a quaternion from (0, 1, 0) to the tip-minus-base direction (`TreeAlong` in Episode10.tsx). For a side character facing -x (rotY about -1.15), a positive headTurn turns his face toward the camera.
- 29 Dec 2026: `tools/stills_quick.mjs EpNN fx <times>` renders half-size stills with the layer on from one bundle (about 5 s each): good for framing passes before the A/B check with stills_ab.mjs.
- 29 Dec 2026: a cut-off caption ("AND A-") had slipped in with a long dash and cost a render restart. Scan script.ts and the overlays for U+2014 and U+2013 before the full render.
- 29 Dec 2026: rea-video's first run downloads about 220 MB of models and took about 4 minutes. It heard the lift muzak only faintly at about 12 dB under the voice; norm_peak 0.23 for a music bed keeps it audible under the dialogue.
- 29 Dec 2026: a 23.35 s single-canvas episode with the cinematic layer (701 frames) rendered in about 11 minutes at concurrency 1; the whole run took about 43 minutes, so both posts went live at about 17:36 PKT.
- 31 Dec 2026 (Ep11): two characters facing each other closer than about 1.3 units touch heads (radius 0.62) and read as a kiss. Couples meant to kiss: 1.2 apart. A handshake two-shot: 1.5 apart at rotY +-1.3, with the meeting hands at body [+-0.09, 0.9, 0.8] (Leo's `right`, her `left`); at 0.9 apart the faces merged.
- 31 Dec 2026: a crowd countdown is two ElevenLabs voices saying "Ten!... Nine!... ... Happy New Year!" (about 100 characters each), split by loudness (-32 dB, 80 ms gaps) into one clip per number, plus a copy pitched up 6% and 25 ms late (`crowd` in audio/ep11_lines.json). Start each number after the Brain's previous line has finished, or the two talk over each other.
- 31 Dec 2026: a prop the hero hugs in front of the camera hides his face. A chest-high prop (the cactus dome at about 2.7) with Leo behind it facing the camera keeps the face and the pain readable.
- 31 Dec 2026: with a close, low camera (under about 10 units), a Brain above y 4.2 lands under the title card or off the edge. Put it beside the head (y about 3.9 to 4.2) and check that it is inside the frame edge at its depth.
- 31 Dec 2026: an on-screen count badge (gold circle, top right at 880, 500) pops on each number; move it to the left (x 200) in shots where the Brain sits top right.
- 31 Dec 2026: `components/scenes/PartySets.tsx` has the party room (window with skyline, banner, string lights, balloons, TV clock, floor lamp, snack table), Cactus, Dog (stand, run, held), FallingConfetti (animated, settles on the floor), LongHair and Tiara2027. Hide the cactus or couples per shot with the `cactus` and `couples` flags in Episode11's Party wrapper when they block a face.
- 31 Dec 2026: rea-video only heard the party loop under the crowd and the Brain once it sat about 7 dB under the voices (norm_peak 0.34, ducking 0.3). Its signal-only sound-effect list misses most small pops; check pops in the mix script instead and make them loud enough to hear (pop gain about 0.75 plus a clap).
- 31 Dec 2026: a 21.15 s single-canvas episode with seven characters, a dog and confetti (635 frames) took about 14 minutes to render at concurrency 1; the whole run took about 62 minutes, so both posts went live at about 17:55 PKT.
