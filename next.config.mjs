import {PHASE_DEVELOPMENT_SERVER,PHASE_PRODUCTION_BUILD} from 'next/constants.js'

/** @type {import('next').NextConfig} */
const config={
  poweredByHeader:false,
  devIndicators:false,
  async redirects(){
    return [
      {source:'/index.html',destination:'/',permanent:true},
      {source:'/:slug([a-z0-9-]+).html',destination:'/:slug',permanent:true}
    ]
  },
  async headers(){
    return [
      {source:'/:path*',headers:[
        {key:'X-Content-Type-Options',value:'nosniff'},
        {key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},
        {key:'Content-Security-Policy',value:"frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'"}
      ]},
      {source:'/assets/:path*',headers:[{key:'Cache-Control',value:'public, max-age=86400, stale-while-revalidate=604800'}]},
      {source:'/assets/photos/:path*',headers:[{key:'Cache-Control',value:'public, max-age=31536000, immutable'}]},
      {source:'/assets/fonts/:path*',headers:[{key:'Cache-Control',value:'public, max-age=2592000, stale-while-revalidate=604800'}]}
    ]
  }
}
export default async function configure(phase){
  if(phase===PHASE_PRODUCTION_BUILD||phase===PHASE_DEVELOPMENT_SERVER){
    const {prepareImages}=await import('./scripts/prepare-images.mjs')
    await prepareImages()
  }
  return config
}
