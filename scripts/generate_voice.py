import asyncio,json,os,subprocess,hashlib
from pathlib import Path
import edge_tts
root=Path(__file__).resolve().parents[1]/'assets'/'narration'
texts=json.loads((root/'scripts.json').read_text())
async def main():
 manifest={'provider':'Microsoft Edge online TTS','voice':'zh-CN-XiaoxiaoNeural','language':'zh-CN','gender':'female','rate':'+0%','pitch':'+0Hz','clips':{}}
 previous=json.loads((root/'manifest.json').read_text()) if (root/'manifest.json').exists() else {'clips':{}}
 for key,text in texts.items():
  out=root/(key+'.mp3')
  cached=previous.get('clips',{}).get(key,{})
  if out.exists() and cached.get('text')==text and cached.get('sha256')==hashlib.sha256(out.read_bytes()).hexdigest():
   manifest['clips'][key]=cached
   print(key,'cached',flush=True)
   continue
  await edge_tts.Communicate(text,'zh-CN-XiaoxiaoNeural',connect_timeout=20,receive_timeout=45).save(str(out),str(root/(key+'.timing.jsonl')))
  probe=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration:stream=sample_rate,channels','-of','json',str(out)]))
  manifest['clips'][key]={'file':out.name,'text':text,'duration':float(probe['format']['duration']),'sha256':hashlib.sha256(out.read_bytes()).hexdigest()}
  print(key,manifest['clips'][key]['duration'],flush=True)
  checkpoint={**manifest,'clips':{**previous.get('clips',{}),**manifest['clips']}}
  (root/'manifest.json').write_text(json.dumps(checkpoint,ensure_ascii=False,indent=2))
 (root/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
asyncio.run(main())
