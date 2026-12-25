import {readFile,writeFile} from 'node:fs/promises';

const origin='https://relimb-open.vercel.app';
const routes=[
  {path:'/',title:'ReLimb Open | Limb Regeneration Research & Open Science',description:'Explore axolotl limb regeneration, human limb development, scientific papers and public datasets with ReLimb Open, an independent open-science initiative.',heading:'ReLimb Open: limb regeneration research'},
  {path:'/datasets',title:'Limb Regeneration Datasets | ReLimb Open',description:'Explore public axolotl regeneration and human developmental limb datasets, source records and research limitations.',heading:'Dataset explorer'},
  {path:'/evidence',title:'Limb Regeneration Scientific Evidence | ReLimb Open',description:'Read source-linked summaries of scientific literature about limb regeneration, developmental biology and study limitations.',heading:'Evidence library'},
  {path:'/library',title:'Research Library: Limb Regeneration & Development | ReLimb Open',description:'Discover open textbooks, scientific papers, public datasets and learning resources about limb development, axolotls and regeneration.',heading:'Research library'},
  {path:'/about',title:'About ReLimb Open | Founder & Open Science Vision',description:'Learn about Nilesh Gaikwad and the independent open-science initiative inspired by the axolotl and limb regeneration.',heading:'About ReLimb Open'},
  {path:'/contribute',title:'Contribute to Open Limb Regeneration Research | ReLimb Open',description:'Suggest publications, datasets, corrections and research resources for review, or contribute accessible open-source software.',heading:'Contribute to ReLimb Open'}
];
const escape=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const datasets=JSON.parse(await readFile('data/datasets.json','utf8'));
const evidence=JSON.parse(await readFile('data/evidence.json','utf8'));
const template=await readFile('dist/index.html','utf8');
const nav='<nav aria-label="Research sections"><ul>'+routes.map(r=>'<li><a href="'+r.path+'">'+escape(r.heading)+'</a></li>').join('')+'</ul></nav>';
function list(records) {
  return '<ul>'+records.map(item=>'<li><a href="'+escape(item.url)+'">'+escape(item.title||item.id)+'</a><p>'+escape(item.context||item.finding)+'</p><p>Limitation: '+escape(item.limitation)+'</p></li>').join('')+'</ul>';
}
for (const route of routes) {
  const url=origin+route.path;
  let body='<main class="shell inner-page"><h1>'+escape(route.heading)+'</h1><p>'+escape(route.description)+'</p>'+nav;
  if(route.path==='/datasets')body+=list(datasets);
  if(route.path==='/evidence')body+=list(evidence);
  if(route.path==='/library')body+='<p>Browse <a href="https://openstax.org/details/books/biology-2e">Biology 2e</a>, <a href="https://openstax.org/details/books/anatomy-and-physiology-2e">Anatomy and Physiology 2e</a>, <a href="https://www.ncbi.nlm.nih.gov/books/NBK9971/">Developmental Biology: Regeneration</a>, and the <a href="https://explore.data.humancellatlas.org/projects/b176d756-62d8-4933-83a4-8b026380262f">human embryonic limb atlas</a>. Use the interactive portal to search across all records.</p>';
  if(route.path==='/about')body+='<p>Founded by Nilesh Gaikwad, a software engineer from India, ReLimb Open began with curiosity about the axolotl and the ability of some animals to regenerate limbs. This is an early-stage independent research initiative.</p>';
  if(route.path==='/contribute')body+='<p>Propose a public research source for review or help correct links, improve accessibility and review dataset metadata. <a href="https://github.com/gaikwadn050/relimb-open-/issues">Open community issues</a>.</p>';
  body+='<p><strong>Research only:</strong> no treatment, clinical trial, or proven method to regrow a human limb is offered.</p><p><a href="https://github.com/gaikwadn050/relimb-open-">View project research documentation and source code</a>.</p><noscript><p>Enable JavaScript for interactive search and the contributor form.</p></noscript></main>';
  const result=template
    .replace(/<title>[\s\S]*?<\/title>/,'<title>'+escape(route.title)+'</title>')
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/,'<meta name="description" content="'+escape(route.description)+'" />')
    .replace(/<link rel="canonical" href="[^"]*"\s*\/?>/,'<link rel="canonical" href="'+url+'" />')
    .replace(/<meta property="og:title" content="[^"]*"\s*\/?>/,'<meta property="og:title" content="'+escape(route.title)+'" />')
    .replace(/<meta property="og:description" content="[^"]*"\s*\/?>/,'<meta property="og:description" content="'+escape(route.description)+'" />')
    .replace(/<meta property="og:url" content="[^"]*"\s*\/?>/,'<meta property="og:url" content="'+url+'" />')
    .replace(/<div id="root">[\s\S]*?<\/div>/,'<div id="root">'+body+'</div>');
  if(!result.includes('href="'+url+'"')||!result.includes(escape(route.heading)))throw Error('SEO output validation failed for '+route.path);
  await writeFile(route.path==='/'?'dist/index.html':'dist'+route.path+'.html',result);
}
await writeFile('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+routes.map(r=>'  <url><loc>'+origin+r.path+'</loc></url>').join('\n')+'\n</urlset>\n');
console.log('Generated six crawlable HTML pages with canonical URLs and sitemap.');
