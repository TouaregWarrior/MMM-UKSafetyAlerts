const FSA='https://data.food.gov.uk/food-alerts/id';
const OPSS='https://www.gov.uk/product-safety-alerts-reports-recalls.atom';
const arr=v=>v==null?[]:Array.isArray(v)?v:[v];
const str=v=>typeof v==='string'?v:typeof v==='number'?String(v):v&&typeof v==='object'?str(v.label||v['@value']||v.name||v['#text']||v.en):'';
const plain=v=>str(v).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
function food(data){if(!Array.isArray(data.items))throw Error('Unexpected FSA response');return data.items.map(x=>{const code=str(x.notation||x.alertType||x['@id']);const kind=/AA[-/]|allergy/i.test(code)?'allergy':/FAFA/i.test(code)?'foodAction':'food';return {id:str(x['@id'])||code,title:plain(x.title),kind,date:str(x.modified||x.created),source:'FSA',allergens:[...new Set(arr(x.problem).flatMap(p=>arr(p.allergen).map(plain)).filter(Boolean))],risk:arr(x.problem).map(p=>plain(p.riskStatement)).filter(Boolean).join('; '),advice:arr(x.consumerAdvice).map(plain).join(' '),url:str(x.alertURL||x['@id']),tags:JSON.stringify(x)};}).filter(x=>x.title&&x.id);}
function products(data){const feed=data.feed;if(!feed)throw Error('Unexpected OPSS feed');return arr(feed.entry).map(x=>{const title=plain(x.title);const kind=/product safety report/i.test(title)?'report':/recall/i.test(title)?'product':'safety';return {id:str(x.id),title,kind,date:str(x.updated||x.published),source:'OPSS',risk:'',advice:'',url:arr(x.link).find(l=>l['@_rel']==='alternate')?.['@_href']||arr(x.link)[0]?.['@_href']||'',tags:plain(x.summary||x.content)};}).filter(x=>x.id&&x.title);}
function cleanTitle(title){return title.replace(/^(?:product recall|product safety (?:alert|report)|allergy alert|food recall)\s*:\s*/i,'').replace(/\s*\(\d{4}-\d{4,}\)\s*$/,'').trim();}
function contentUrl(url){try{const u=new URL(url);return u.origin==='https://www.gov.uk'&&u.pathname.startsWith('/product-safety-alerts-reports-recalls/')?'https://www.gov.uk/api/content'+u.pathname:null;}catch{return null;}}
function details(data){const html=data?.details?.body||'';const sections={};const re=/<h[2-4]\b[^>]*>([\s\S]*?)<\/h[2-4]>([\s\S]*?)(?=<h[2-4]\b|$)/gi;for(const m of html.matchAll(re)){const key=plain(m[1]).toLowerCase();const value=plain(m[2].replace(/&amp;/g,'&').replace(/&nbsp;/g,' ').replace(/&#39;|&apos;/g,"'").replace(/&quot;/g,'"'));sections[key]=value;}return {risk:sections['hazard']||sections['risk']||sections['risk description']||'',advice:sections['corrective action']||sections['action']||sections['advice to consumers']||sections['consumer advice']||''};}
function eligible(items,c,now=Date.now()){const flags={food:'showFoodRecalls',foodAction:'showFoodRecalls',allergy:'showAllergyAlerts',product:'showProductRecalls',safety:'showSafetyAlerts',report:'showSafetyReports'};const matches=(values,text)=>!Array.isArray(values)||!values.length||values.some(v=>text.includes(String(v).toLowerCase()));return [...new Map(items.map(x=>[x.id,x])).values()].filter(x=>{const t=Date.parse(x.date),text=[x.title,x.risk,x.tags].join(' ').toLowerCase();return c[flags[x.kind]]!==false&&Number.isFinite(t)&&t>=now-c.maxAgeDays*86400000&&matches(c.retailers,text)&&matches(c.brands,text)&&matches(c.categories,text)&&(x.kind!=='allergy'||matches(c.allergens,text));}).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));}
function select(items,c,now=Date.now()){
 const sorted=eligible(items,c,now); const limit=(v,d)=>Number.isFinite(Number(v))&&v!=null?Math.max(0,Math.floor(Number(v))):d;
 const total=limit(c.maxAlerts,10), f=limit(c.maxFoodAlerts,5), p=limit(c.maxProductAlerts,5);
 const isFood=x=>['food','foodAction','allergy'].includes(x.kind);
 const food=sorted.filter(isFood), product=sorted.filter(x=>!isFood(x));
 const a=food.slice(0,f), b=product.slice(0,p); const chosen=[];
 while(chosen.length<total&&(a.length||b.length)){if(a.length)chosen.push(a.shift());if(b.length&&chosen.length<total)chosen.push(b.shift());}
 const ids=new Set(chosen.map(x=>x.id));
 for(const x of sorted){if(chosen.length>=total)break;if(!ids.has(x.id)&& (isFood(x)?f>0:p>0)){chosen.push(x);ids.add(x.id);}}
 if(c.alternateSources===false)return chosen.sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
 const fa=chosen.filter(isFood), pb=chosen.filter(x=>!isFood(x)), out=[];
 while(fa.length||pb.length){if(fa.length)out.push(fa.shift());if(pb.length)out.push(pb.shift());}return out;
}
module.exports={eligible,FSA,OPSS,food,products,select,cleanTitle,contentUrl,details};
