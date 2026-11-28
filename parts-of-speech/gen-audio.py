import wave, math, random, struct
R=44100
def save(name, s):
    m=max(1e-9,max(abs(x) for x in s)); 
    with wave.open(f'public/{name}.wav','w') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(R)
        w.writeframes(b''.join(struct.pack('<h',int(32000*x/m)) for x in s))
def env(i,n,a=0.005,p=3): return min(1,i/(R*a))*(1-i/n)**p
def tone(f0,f1,d,p=3):
    n=int(R*d); ph=0; o=[]
    for i in range(n):
        f=f0+(f1-f0)*i/n; ph+=2*math.pi*f/R; o.append(math.sin(ph)*env(i,n,0.003,p))
    return o
random.seed(1)
save('pop',tone(900,250,0.12))
save('tick',tone(1500,1500,0.05,4))
d=[a+b for a,b in zip(tone(1318,1318,0.5,2),tone(1760,1760,0.5,2))]; save('ding',[x for x in d])
# whoosh: filtered noise sweep
n=int(R*0.35); lp=0; o=[]
for i in range(n):
    k=0.02+0.5*(i/n); lp+=k*(random.uniform(-1,1)-lp)
    o.append(lp*math.sin(math.pi*i/n))
save('whoosh',o)
# bg loop: 120bpm, 8 bars of 4/4 = 16s; bass + hat + soft pad
bpm=120; beat=60/bpm; bars=8; n=int(R*beat*4*bars); o=[0.0]*n
bass=[55,55,65.4,49]  # A1 A1 C2 G1
for b in range(bars*4):
    s=int(R*beat*b); f=bass[(b//4)%4]
    for i in range(int(R*beat*0.9)):
        if s+i<n: o[s+i]+=0.6*math.sin(2*math.pi*f*i/R)*math.exp(-i/(R*0.5))
    # kick
    for i in range(int(R*0.15)):
        if s+i<n: o[s+i]+=0.7*math.sin(2*math.pi*(110*math.exp(-i/(R*0.04))+40)*i/R)*(1-i/(R*0.15))
    # offbeat hat
    s2=s+int(R*beat/2)
    for i in range(int(R*0.04)):
        if s2+i<n: o[s2+i]+=0.12*random.uniform(-1,1)*(1-i/(R*0.04))
save('bg',o)
