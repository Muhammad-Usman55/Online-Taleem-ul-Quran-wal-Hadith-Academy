/** @type {import('next').NextConfig} */
const config={
  poweredByHeader:false,
  devIndicators:false,
  images:{formats:['image/webp'],deviceSizes:[360,480,640,750,828,960,1080,1200,1536]},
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
      {source:'/assets/fonts/:path*',headers:[{key:'Cache-Control',value:'public, max-age=2592000, stale-while-revalidate=604800'}]}
    ]
  }
}
export default config
