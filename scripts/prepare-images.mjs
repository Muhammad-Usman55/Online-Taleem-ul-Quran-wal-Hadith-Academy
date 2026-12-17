import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import sharp from 'sharp'

const widths={
  'online-quran-lesson-1536':[480,640,828,960,1080,1280,1536],
  'subjects-1152':[240,360,480,640,900,1152],
  'academy':[180,340,540,680],
  'reading-1200':[360,480,640,750,960,1200],
  'reading-page':[360,480,640,750,840],
  'study-copy':[360,480,640,750,960,1080]
}

// Encode once at build time so a new screen size never needs a server-side resize.
export async function prepareImages(){
  const folder='/assets/photos'
  const manifest={}
  await mkdir('public'+folder,{recursive:true})
  for(const [name,sizes] of Object.entries(widths)){
    const source=await readFile('public/assets/'+name+'.jpg')
    const options={quality:76,effort:5}
    const hash=createHash('sha256').update(source).update(JSON.stringify([options,sharp.versions.webp])).digest('hex').slice(0,12)
    const variants=await Promise.all(sizes.map(async width=>{
      const url=folder+'/'+name+'-'+hash+'-'+width+'.webp'
      if(!existsSync('public'+url)){
        await sharp(source).resize({width}).webp(options).toFile('public'+url)
      }
      return url
    }))
    const tiny=await sharp(source).resize(32).blur(1).webp({quality:40}).toBuffer()
    manifest[name]={
      src:variants.at(-1),
      srcSet:variants.map((url,i)=>url+' '+sizes[i]+'w').join(', '),
      preview:'data:image/webp;base64,'+tiny.toString('base64')
    }
  }
  const path='lib/photos.generated.json'
  const json=JSON.stringify(manifest)
  if(!existsSync(path)||await readFile(path,'utf8')!==json)await writeFile(path,json)
}
