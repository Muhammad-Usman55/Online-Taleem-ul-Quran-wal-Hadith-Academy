import files from './photos.generated.json' with {type:'json'}

function image(file,sizes){
 const {src,srcSet,preview}=files[file]
 return {src,srcSet,sizes,style:{backgroundImage:'url('+preview+')'}}
}

const courseSizes='(max-width:740px) 90vw, (min-width:1550px) 545px, 36vw'
const quran=image('study-copy',courseSizes)
const reading=image('reading-1200',courseSizes)
const pages=image('reading-page',courseSizes)
export const leadPhotos={
 index:image('online-quran-lesson-1536','(max-width:740px) 123vw, (max-width:980px) 65vw, (max-width:1180px) 66vw, (min-width:1800px) calc(50vw + 340px), 69vw'),
 about:image('academy','(max-width:740px) 180px, 340px'),
 teachers:quran,'female-teachers':quran,kids:reading,'free-resources':pages,
 'noorani-qaida':pages,'quran-tajweed':quran,'quran-memorization':reading
}
export const courseArt=image('subjects-1152','(max-width:740px) min(55vw, 300px), (max-width:1180px) 370px, 450px')
export const storyPhoto=image('study-copy','(max-width:740px) 90vw, (min-width:1550px) 620px, 40vw')

// Pass only the responsive request information to the navigation component.
export const imageHints=Object.fromEntries(Object.entries(leadPhotos).map(([slug,{src,srcSet,sizes}])=>
 [slug==='index'?'/':'/'+slug,{src,srcSet,sizes}]
))
