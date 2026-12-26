"""Records the ready texts of Mirodil in the "older brother" voice, free, on this computer.

1. VOICE_LINES=<work folder> npx vitest run tests/voice.test.ts   writes lines-{ru,en,uz}.json
2. Put the two voice samples in the work folder: q_c_ru.wav, q_c_en.wav
   (a synthetic voice designed with Qwen3-TTS VoiceDesign, Apache-2.0; no real person).
3. pip install qwen-tts librosa soundfile; python record.py <work folder> [seconds]
   Every clip is checked by speech recognition and tried again up to 3 times. Done ones are skipped.
4. python pack.py <work folder>   writes public/voice
"""
import torch, soundfile as sf, time, glob, sys, json, os, re, difflib, librosa, numpy as np, subprocess
from qwen_tts import Qwen3TTSModel
from transformers import pipeline
torch.set_num_threads(4)
os.chdir(sys.argv[1]); limit=float(sys.argv[2]) if len(sys.argv)>2 else 1e9; t0=time.time()
m=Qwen3TTSModel.from_pretrained(glob.glob('/root/.cache/huggingface/hub/*0.6B-Base/snapshots/*')[0],device_map="cpu",dtype=torch.bfloat16)
asr=pipeline("automatic-speech-recognition","openai/whisper-small",torch_dtype=torch.bfloat16)
REF={"ru":("q_c_ru.wav","Привет! Я Миродил. Я знаю ответ, но не скажу. Попробуй сам, а я буду рядом!","Russian"),
"en":("q_c_en.wav","Hi! I am Mirodil. I know the answer, but I won't tell. Try it yourself, and I will stay close!","English")}
N=6  # sentences at once: more is faster but needs over 16 GB of memory
norm=lambda s:re.sub(r'[^\w]+','',s.lower().replace('ё','е'))
for l in ("ru","en"):
  f,t,L=REF[l]; p=m.create_voice_clone_prompt(ref_audio=f,ref_text=t); os.makedirs(f"out/{l}",exist_ok=True)
  try: rep=json.load(open(f"out/{l}.json"))
  except Exception: rep={}
  todo=[x for x in json.load(open(f"lines-{l}.json")) if rep.get(x["name"],{}).get("score",0)<.85 and rep.get(x["name"],{}).get("tries",0)<3]
  todo.sort(key=lambda x:(rep.get(x["name"],{}).get("tries",0),len(x["text"]))); print(l,"left",len(todo),flush=True)
  for i in range(0,len(todo),N):
    if time.time()-t0>limit: sys.exit()
    B=todo[i:i+N]; k=max(rep.get(x["name"],{}).get("tries",0) for x in B); torch.manual_seed(100+i+k*1000)
    w,sr=m.generate_voice_clone(text=[x["text"] if x["text"][-1] in ".!?" else x["text"]+"." for x in B],language=[L]*len(B),voice_clone_prompt=p,max_new_tokens=30+max(len(x["text"]) for x in B)*2)
    w=[librosa.effects.trim(np.asarray(a,dtype=np.float32),top_db=38)[0] for a in w]
    H=asr([{"raw":librosa.resample(a,orig_sr=sr,target_sr=16000),"sampling_rate":16000} for a in w],batch_size=10,generate_kwargs={"language":l})
    for x,a,h in zip(B,w,H):
      h=h["text"]
      s=difflib.SequenceMatcher(None,norm(x["text"]),norm(h)).ratio(); r=rep.get(x["name"],{"score":-1,"tries":0}); r["tries"]+=1
      if s>r["score"]:
        r.update(score=round(s,3),heard=h,text=x["text"],sec=round(len(a)/sr,2)); sf.write(f"out/{l}/{x['name']}.wav",a,sr)
      rep[x["name"]]=r
    json.dump(rep,open(f"out/{l}.json","w"),ensure_ascii=False); print(l,i+len(B),"/",len(todo),round(time.time()-t0),flush=True)
print("ALL DONE",flush=True)
