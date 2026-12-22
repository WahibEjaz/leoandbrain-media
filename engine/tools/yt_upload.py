#!/usr/bin/env python3
"""Upload a Short to the Leo and His Brain YouTube channel through the owner's own Google Cloud app.

Route: Composio proxy (owner's API key) + the Leo connection made with the custom auth config
youtube-ukvfsf. Composio's shared YouTube app gets uploads deleted within minutes, so never use it.

Usage:
  COMPOSIO_KEY=... YT_CONNECTION=ca_TcLulyH2CfPE python3 yt_upload.py video.mp4 meta.json
  COMPOSIO_KEY=... YT_CONNECTION=ca_TcLulyH2CfPE python3 yt_upload.py --check
  COMPOSIO_KEY=... YT_CONNECTION=ca_TcLulyH2CfPE python3 yt_upload.py --verify VIDEO_ID
  COMPOSIO_KEY=... YT_CONNECTION=ca_TcLulyH2CfPE python3 yt_upload.py --comment VIDEO_ID "first comment text"

meta.json: {"title": ..., "description": ..., "tags": [...]}  (category 23, public, not made for kids)
Never write the key into this repo.
"""
import json
import os
import subprocess
import sys
import urllib.request

LEO_CHANNEL = "UCOwSzv2D5yWG_q3EEEvpWww"
PROXY = "https://backend.composio.dev/api/v3/tools/execute/proxy"


def proxy(endpoint, method="GET", body=None, headers=None):
    payload = {"endpoint": endpoint, "method": method, "connected_account_id": os.environ["YT_CONNECTION"]}
    if body is not None:
        payload["body"] = body
    if headers:
        payload["parameters"] = [{"name": k, "value": v, "type": "header"} for k, v in headers.items()]
    req = urllib.request.Request(PROXY, data=json.dumps(payload).encode(), method="POST",
                                 headers={"x-api-key": os.environ["COMPOSIO_KEY"], "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=120) as r:
        out = json.load(r)
    if "error" in out:
        raise SystemExit(f"proxy error: {out['error']}")
    return out


def check_channel():
    items = proxy("https://www.googleapis.com/youtube/v3/channels?part=id,snippet&mine=true")["data"].get("items", [])
    ids = [i["id"] for i in items]
    if ids != [LEO_CHANNEL]:
        raise SystemExit(f"WRONG CHANNEL {ids}: stop, upload nothing")
    print("channel ok:", LEO_CHANNEL, items[0]["snippet"].get("customUrl"))


def verify(video_id):
    items = proxy(f"https://www.googleapis.com/youtube/v3/videos?part=status,snippet,processingDetails&id={video_id}")["data"].get("items", [])
    if not items:
        print("MISSING: video not found (deleted or rejected)")
        return False
    it = items[0]
    print(it["snippet"]["title"], "|", it["status"].get("uploadStatus"), "|", it["status"].get("privacyStatus"))
    return it["status"].get("uploadStatus") in ("uploaded", "processed")


def comment(video_id, text):
    check_channel()
    out = proxy("https://www.googleapis.com/youtube/v3/commentThreads?part=snippet", "POST",
                {"snippet": {"videoId": video_id, "topLevelComment": {"snippet": {"textOriginal": text}}}})
    data = out.get("data") or {}
    if not data.get("id"):
        raise SystemExit(f"comment failed: {json.dumps(out)[:500]}")
    print("comment posted:", data["id"])


def upload(path, meta):
    check_channel()
    size = os.path.getsize(path)
    body = {"snippet": {"title": meta["title"], "description": meta["description"], "tags": meta.get("tags", []), "categoryId": "23"},
            "status": {"privacyStatus": "public", "selfDeclaredMadeForKids": False}}
    init = proxy("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status", "POST", body,
                 {"X-Upload-Content-Type": "video/mp4", "X-Upload-Content-Length": str(size)})
    loc = next((v for k, v in (init.get("headers") or {}).items() if k.lower() == "location"), None)
    if not loc:
        raise SystemExit(f"no upload session: {init}")
    res = subprocess.run(["curl", "-s", "-m", "600", "-X", "PUT", loc, "-H", "Content-Type: video/mp4", "--data-binary", f"@{path}"],
                         capture_output=True, text=True)
    out = json.loads(res.stdout)
    if out.get("snippet", {}).get("channelId") != LEO_CHANNEL:
        raise SystemExit(f"upload answer not from the Leo channel: {res.stdout[:500]}")
    print("uploaded:", out["id"], "https://youtube.com/shorts/" + out["id"])
    return out["id"]


if __name__ == "__main__":
    if sys.argv[1] == "--check":
        check_channel()
    elif sys.argv[1] == "--comment":
        comment(sys.argv[2], sys.argv[3])
    elif sys.argv[1] == "--verify":
        sys.exit(0 if verify(sys.argv[2]) else 1)
    else:
        upload(sys.argv[1], json.load(open(sys.argv[2])))
