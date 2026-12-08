import subprocess, sys, numpy as np
src = sys.argv[1]
W, H = 270, 480
p = subprocess.run(["ffmpeg","-v","error","-i",src,"-vf",f"scale={W}:{H}","-f","rawvideo","-pix_fmt","gray","-"],capture_output=True)
buf = np.frombuffer(p.stdout, np.uint8)
n = buf.size // (W*H)
fr = buf[:n*W*H].reshape(n,H,W).astype(np.float32)
bad = []
for i,f in enumerate(fr):
    # broken frames repeat the top title band every ~96 px (quarter scale)
    best = 999
    for shift in range(80, 112):
        a = f[30:70]; b = f[30+shift:70+shift]
        d = np.abs(a-b).mean()
        if a.std() > 8: best = min(best, d)
    if best < 3.0: bad.append(i)
print(n, "frames; broken:", len(bad))
print(bad)
