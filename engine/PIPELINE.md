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
3. YouTube, account `youtube_sigma-zany`: in the workbench download the raw MP4, `upload_local_file` it to get an `s3key`, then `YOUTUBE_UPLOAD_VIDEO` (categoryId 23, privacyStatus public, title ending `#shorts`). Read it back.
4. Update the ledger and the learnings doc.

## YouTube upload status
BROKEN for Composio (updated 10 Dec 2026). The owner uploaded Ep01 by hand in YouTube Studio on 9 Dec (X767YWdHVeM, public, processed), and that works. A fresh Composio upload of a new video (Ep02, 7fSne7Z0Vac, 10 Dec) was still deleted within 4 minutes, so the manual upload did not fix the API route. Five Composio uploads have now been deleted. Until the owner confirms a working API route (for example the channel connected through his own Google Cloud app), runs post to Instagram only, mark the episode YOUTUBE PENDING, write the ready-to-paste YouTube title, description and tags into the ledger entry, and do not upload through Composio.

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
