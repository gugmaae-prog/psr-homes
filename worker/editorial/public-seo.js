export default (()=>{
const ROOT="https://psrhomes.ae", RELEASE="2026-12-12.4";
const h=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const decode=x=>String(x??"").replace(/&(?:amp|lt|gt|quot|apos|#39|#x27|nbsp|#160);/gi,m=>({"&amp;":"&","&lt;":"<","&gt;":">","&quot;":'"',"&apos;":"'","&#39;":"'","&#x27;":"'","&nbsp;":" ","&#160;":" "}[m.toLowerCase()]||m)).replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Math.min(1114111,Number(n))));
const clean=x=>decode(String(x||"").replace(/<[^>]*>/g," ")).replace(/\s+/g," ").trim();
const abs=x=>{if(!x||typeof x!=="string")return "";try{const u=new URL(x,ROOT);return u.protocol==="https:"?u.href:""}catch{return ""}};
const attr=(tag,key)=>{const match=tag.match(new RegExp("(?:^|\\s)"+key+"\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)')","i"));return decode(match?.[1]??match?.[2]??"")};
const pages={
"/":{title:"Dubai & UAE Real Estate Investment Advisory | PSR Homes",description:"Explore Dubai and UAE property investment, off-plan projects, developers, communities and evidence-led market research with PSR Homes Real Estate.",type:"WebPage",name:"PSR Homes"},
"/insights":{title:"UAE Real Estate Market Intelligence & Research | PSR Homes",description:"Explore UAE property research, infrastructure, economic development, market data and investment analysis. Read source-linked briefings from PSR Intelligence.",type:"CollectionPage",name:"Market insights"},
"/projects":{title:"Dubai & UAE Off-Plan Property Projects | PSR Homes",description:"Compare UAE off-plan apartments, villas and townhouses by developer, location, starting price, payment plan and handover. Confirm availability with PSR Homes.",type:"CollectionPage",name:"Property projects"},
"/developers":{title:"UAE Property Developers & Project Pipelines | PSR Homes",description:"Explore UAE real estate developers, their flagship projects, active development pipelines, locations and delivery context with PSR Homes.",type:"CollectionPage",name:"Property developers"},
"/communities":{title:"Dubai & UAE Property Community Guides | PSR Homes",description:"Compare UAE property communities by location, developer mix, residence types, price signals, amenities and investment context with PSR Homes.",type:"CollectionPage",name:"Property communities"},
"/emirate":{title:"UAE Market Atlas: Seven Emirates Property Research | PSR Homes",description:"Explore the seven UAE emirates, property market context, strategic development, infrastructure and economic initiatives in the PSR Market Atlas.",type:"CollectionPage",name:"UAE Market Atlas"},
"/properties":{title:"Dubai & UAE Property Listings | PSR Homes",description:"Browse property listings and speak to a PSR Homes advisor about current availability, pricing and the details of a selected property in the UAE.",type:"CollectionPage",name:"Property listings"},
"/about":{title:"About PSR Homes Real Estate | Dubai Property Advisory",description:"Learn about PSR Homes, its Dubai real estate advisory team and evidence-led approach to helping clients compare property opportunities.",type:"AboutPage",name:"About PSR Homes"},
"/services":{title:"Dubai & UAE Real Estate Advisory Services | PSR Homes",description:"Explore PSR Homes property advisory services for buying, selling, leasing and managing real estate across Dubai and the UAE.",type:"WebPage",name:"Property services"},
"/advisors":{title:"Meet the PSR Homes Real Estate Advisors in Dubai",description:"Meet the PSR Homes real estate advisory team and explore advisor profiles, languages, professional focus and property expertise.",type:"CollectionPage",name:"Real estate advisors"},
"/contact":{title:"Contact PSR Homes | Dubai Real Estate Advisory",description:"Contact PSR Homes in Dubai to discuss UAE property acquisition, investment, sale, leasing or a tailored property shortlist.",type:"ContactPage",name:"Contact PSR Homes"},
"/faq":{title:"Property Buyer Frequently Asked Questions | PSR Homes",description:"Read answers to frequently asked questions about PSR Homes and selected UAE property developments, and confirm current details with a property advisor.",type:"WebPage",name:"Frequently asked questions"},
"/terms":{type:"WebPage",name:"Terms and conditions"},"/privacy":{type:"WebPage",name:"Privacy policy"},
"/journal":{type:"CollectionPage",name:"PSR journal"},"/off-plan":{type:"CollectionPage",name:"Off-plan property"},
"/mortgage-calculator":{type:"WebPage",name:"Mortgage calculator"},"/list-your-property":{type:"WebPage",name:"List your property"}
};
const families={insights:{label:"Market insights",type:"WebPage"},projects:{label:"Property projects",type:"WebPage"},developers:{label:"Property developers",type:"WebPage"},communities:{label:"Property communities",type:"WebPage"},emirate:{label:"UAE Market Atlas",type:"WebPage"},properties:{label:"Property listings",type:"WebPage"},advisors:{label:"Real estate advisors",type:"ProfilePage"}};
const emirates=["United Arab Emirates","Ras Al Khaimah","Umm Al Quwain","Abu Dhabi","Dubai","Sharjah","Ajman","Fujairah"];
function infoPath(path){const p=path.replace(/\/+$/,"")||"/";if(pages[p])return {p,...pages[p]};const m=p.match(/^\/(insights|projects|developers|communities|emirate|properties|advisors)\/([a-z0-9-]{1,220})$/);if(!m){const q=p.match(/^\/projects\/latest\/([a-z0-9-]{1,220})$/);return q?{p,family:"projects",slug:q[1],type:"WebPage"}:null}return {p,family:m[1],slug:m[2],type:families[m[1]].type}}
function extractMeta(head,key){const tags=head.match(/<meta\b[^>]*>/gi)||[];return tags.filter(t=>attr(t,"name").toLowerCase()===key||attr(t,"property").toLowerCase()===key).at(-1);}
function readMeta(head,key){return attr(extractMeta(head,key)||"","content")}
function schemaNodes(html){const nodes=[];for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){if(!/application\/ld\+json/i.test(m[1]))continue;try{const v=JSON.parse(m[2]);const x=Array.isArray(v)?v:v["@graph"]||[v];nodes.push(...x.filter(a=>a&&typeof a==="object"))}catch{}}return nodes}
const types=(node,t)=>Array.isArray(node?.["@type"])?node["@type"].includes(t):node?.["@type"]===t;
const pickRegion=(manifest,info,text)=>{if(manifest?.region)return manifest.region;if(info.family==="emirate"){const x=emirates.find(e=>e.toLowerCase().replace(/ /g,"-")===info.slug);if(x)return x}return emirates.slice(1).find(e=>new RegExp("\\b"+e+"\\b","i").test(text))||"United Arab Emirates"};
async function lookupMedia(env,slug){return env.DB.prepare("SELECT * FROM initiative_media WHERE slug=?").bind(slug).first()}
async function media(request,env,path){const m=path.match(/^\/insights\/initiatives\/([a-z0-9-]+)-v1\.webp$/);if(!m)return env.PRESENTATION.fetch(request);const rec=await lookupMedia(env,m[1]);if(!rec)return env.PRESENTATION.fetch(request);
try{const original=await env.PRESENTATION.fetch(request);if(original.ok&&/^image\//i.test(original.headers.get("content-type")||""))return original;try{await original.body?.cancel()}catch{}}catch{}
const obj=await env.MEDIA.get(rec.object_key);if(!obj)return new Response("Editorial cover unavailable",{status:404,headers:{"Cache-Control":"no-store"}});
return new Response(request.method==="HEAD"?null:obj.body,{headers:{"Content-Type":rec.content_type,"Content-Length":String(obj.size),"ETag":obj.httpEtag,"Cache-Control":"public,max-age=86400,s-maxage=86400","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'","X-PSR-Image-Kind":rec.kind,"X-PSR-SEO-Release":RELEASE}})}
const fallbackRaster=ROOT+"/insights/daily/media/library/monthly-uae-market-tracking-dashboard.jpg";
async function optimize(request,response,env,info,preview){const ct=response.headers.get("content-type")||"";if(response.status!==200||!ct.includes("text/html")||request.method!=="GET"||!info)return response;
const html=await response.clone().text();if(html.length>4500000)return response;
const head=html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1]||"";
if(!head)return response;
const metadataHtml=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,"").replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi,"");
const robots=readMeta(metadataHtml,"robots"),noindex=(metadataHtml.match(/<meta\b[^>]*>/gi)||[]).some(t=>attr(t,"name").toLowerCase()==="robots"&&/noindex/i.test(attr(t,"content")))||/noindex/i.test(response.headers.get("x-robots-tag")||"");
if(noindex)return response;
const parsed=new URL(request.url);
if([...parsed.searchParams.keys()].some(k=>!/^utm_|^(gclid|fbclid|msclkid)$/i.test(k)))return response;
const originals=schemaNodes(html),article=originals.find(o=>types(o,"Article")||types(o,"NewsArticle")||types(o,"BlogPosting"));
const oldTitle=clean([...metadataHtml.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)].at(-1)?.[1]),h1=clean(metadataHtml.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]);
let latest=null;
if(info.p.startsWith("/projects/latest/")&&info.slug){
try{const feed=await env.PUBLISHER.fetch(ROOT+"/api/project-updates?slug="+encodeURIComponent(info.slug),{headers:{accept:"application/json"}});if(feed.ok){const data=await feed.json();const p=data?.project;if(p&&p.slug===info.slug&&typeof p.title==="string"&&p.title.trim()&&typeof p.summary==="string")latest=p}}catch(e){console.error("latest_project_metadata",info.slug,String(e))}
if(!latest)return response;
}
const name=latest?.title||info.name||article?.headline||h1||oldTitle.replace(/\s*\|\s*PSR(?: Homes)?$/i,"")||info.slug?.replace(/-/g," ");
const title=latest?`${latest.title}${latest.emirate?" in "+latest.emirate:""}${latest.developer?" by "+latest.developer:""} | PSR Homes`:info.title||(article?.headline?article.headline+" | PSR Homes":oldTitle)||name+" | PSR Homes";
const desc=latest?clean(latest.summary).slice(0,300):info.description||article?.description||readMeta(metadataHtml,"description")||clean(metadataHtml.match(/<main\b[^>]*>[\s\S]*?<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[1]).slice(0,160);
if(!name||!desc)return response;
const expected=ROOT+(info.p==="/" ? "/" : info.p);
const possible=(metadataHtml.match(/<link\b[^>]*>/gi)||[]).filter(t=>attr(t,"rel").toLowerCase()==="canonical").map(t=>abs(attr(t,"href"))).filter(Boolean);
const preferred=possible.find(x=>x.replace(/\/$/,"")===expected.replace(/\/$/,""));
const alternate=possible.filter(x=>x.replace(/\/$/,"")!==ROOT).at(-1);
const canonical=latest?expected:preferred||alternate||expected;
if(canonical.replace(/\/$/,"")!==expected.replace(/\/$/,""))return response;
const manifest=info.family==="insights"&&info.slug?await lookupMedia(env,info.slug):null;
const breadcrumb=originals.find(o=>types(o,"BreadcrumbList"));
const region=latest&&emirates.includes(latest.emirate)?latest.emirate:pickRegion(manifest,info, title+" "+desc);
const webpageId=canonical+"#webpage";
const articleImage=latest?abs(latest.image):manifest?ROOT+"/insights/initiatives/"+info.slug+"-v1.webp":abs(typeof article?.image==="string"?article.image:Array.isArray(article?.image)?article.image[0]:article?.image?.url)||abs(readMeta(metadataHtml,"og:image"));
const socialImage=manifest?.kind==="editorial-cover"?fallbackRaster:articleImage||fallbackRaster;
const graph=[];
const pageType=info.type||"WebPage";
const node={"@type":pageType,"@id":webpageId,url:canonical,name:title,description:desc,inLanguage:"en-AE",isPartOf:{"@id":ROOT+"/#website"},publisher:{"@id":ROOT+"/#organization"},about:{"@type":"Place",name:region,containedInPlace:region==="United Arab Emirates"?undefined:{"@type":"Country",name:"United Arab Emirates"}},spatialCoverage:{"@type":"Place",name:region},...(article?{mainEntity:{"@id":article["@id"]||canonical+"#article"}}:{}),...(articleImage?{primaryImageOfPage:{"@type":"ImageObject","@id":canonical+"#primaryimage",url:articleImage,caption:manifest?("PSR Intelligence editorial cover for "+manifest.name+". Not an official rendering."):name}}:{})};
if(info.p!=="/"){const bcId=breadcrumb?.["@id"]||canonical+"#breadcrumbs";node.breadcrumb={"@id":bcId};if(!breadcrumb){const list=[{"@type":"ListItem",position:1,name:"Home",item:ROOT+"/"}];if(info.family){list.push({"@type":"ListItem",position:2,name:families[info.family].label,item:ROOT+"/"+info.family})}list.push({"@type":"ListItem",position:list.length+1,name,item:canonical});graph.push({"@type":"BreadcrumbList","@id":bcId,itemListElement:list});}}
graph.unshift(node);
if(article){graph.push({"@type":"Article","@id":article["@id"]||canonical+"#article",headline:article.headline||h1||name,description:article.description||desc,mainEntityOfPage:{"@id":webpageId},inLanguage:"en-AE",spatialCoverage:{"@type":"Place",name:region},...(articleImage?{image:{"@type":"ImageObject",url:articleImage,caption:manifest?("PSR Intelligence editorial cover for "+manifest.name+". Not an official rendering."):name}}:{}),...(Array.isArray(article.citation)?{citation:article.citation}:{}),...(article.datePublished?{datePublished:article.datePublished}:{}),...(article.dateModified?{dateModified:article.dateModified}:{}),...(article.author?{author:article.author}:{}),...(article.publisher?{publisher:article.publisher}:{})})}
const rewriter=new HTMLRewriter();
const append=[];
const setOrAdd=(key,value,property=false)=>{if(!value)return;rewriter.on('meta[name="'+key+'"],meta[property="'+key+'"]',{element(el){el.remove()}});append.push('<meta '+(property?"property":"name")+'="'+h(key)+'" content="'+h(value)+'">')};
rewriter.on("head > title",{element(el){el.remove()}});append.push("<title>"+h(title)+"</title>");
setOrAdd("description",desc);
setOrAdd("og:title",title,true);setOrAdd("og:description",desc,true);setOrAdd("og:url",canonical,true);setOrAdd("og:type",article?"article":"website",true);setOrAdd("og:locale","en_AE",true);setOrAdd("og:site_name","PSR Homes",true);setOrAdd("og:image",socialImage,true);setOrAdd("og:image:alt",manifest?.kind==="editorial-cover"?"PSR UAE market research editorial photograph":manifest?("PSR editorial illustration of "+manifest.name+"; not an official rendering"):name,true);
setOrAdd("twitter:card","summary_large_image");setOrAdd("twitter:title",title);setOrAdd("twitter:description",desc);setOrAdd("twitter:image",socialImage);
setOrAdd("geo.region","AE");setOrAdd("geo.placename",region);
rewriter.on('link[rel="canonical"]',{element(el){el.remove()}});
append.push('<link rel="canonical" href="'+h(canonical)+'">');
setOrAdd("robots",preview?"noindex,nofollow":robots||"index,follow,max-image-preview:large");
append.push('<script type="application/ld+json">'+JSON.stringify({"@context":"https://schema.org","@graph":graph}).replace(/</g,"\\u003c")+"</script>");
rewriter.on("head",{element(el){el.append(append.join(""),{html:true})}});
rewriter.on('img[src^="/insights/initiatives/"]',{element(el){const alt=el.getAttribute("alt")||"";const name=alt.replace(/^PSR Homes editorial visualization of /,"");el.setAttribute("alt",name?"PSR Intelligence editorial cover: "+name+" (not an official project rendering)":"PSR Intelligence research cover");if(!el.hasAttribute("decoding"))el.setAttribute("decoding","async");}});
if(manifest){rewriter.on(".insight-article figure figcaption",{element(el){el.setInnerContent(manifest.kind==="existing-illustration"?"Existing PSR editorial illustration for "+manifest.name+". Not an official project rendering.":"PSR Intelligence research cover for "+manifest.name+". The original visualization is unavailable; this cover is not a photograph or official project rendering.")}})}
const headers=new Headers(response.headers);headers.delete("Content-Length");headers.delete("ETag");headers.set("X-PSR-SEO-Release",RELEASE);
if(preview){headers.set("X-Robots-Tag","noindex, nofollow");headers.set("Cache-Control","no-store")}
return rewriter.transform(new Response(response.body,{status:response.status,statusText:response.statusText,headers}));
}
return {async fetch(request,env){const u=new URL(request.url),preview=u.hostname!=="psrhomes.ae"&&u.hostname!=="www.psrhomes.ae",path=u.pathname;
if(u.hostname==="www.psrhomes.ae"){u.hostname="psrhomes.ae";return Response.redirect(u.href,301)}
const target=preview?new Request(ROOT+path+u.search,request):request;
if(path.startsWith("/insights/initiatives/")&&["GET","HEAD"].includes(request.method))return media(target,env,path);
const info=infoPath(path);
let service=path==="/services"||path==="/services/"?env.SERVICES:path==="/advisors"||path==="/advisors/"?env.ADVISORS:env.PUBLIC;
let response=await service.fetch(target);
if(!info||path.startsWith("/insights/daily"))return response;
try{return await optimize(target,response,env,info,preview)}catch(e){console.error("psr_seo_transform_failed",path,String(e));return response}
}};
})();
