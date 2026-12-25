import { useEffect, useMemo, useState } from 'react';
import type { Dataset, Evidence, Research } from './types';
import { ResearchLibrary } from './ResearchLibrary';
import { SubmitResearch } from './SubmitResearch';
import { alternativeSourceFor } from './sourceLinks';
import bundledDatasets from '../data/datasets.json';
import bundledEvidence from '../data/evidence.json';
import bundledProject from '../data/project.json';

const snapshot: Research = {project: bundledProject, datasets: bundledDatasets, evidence: bundledEvidence};
const repo = bundledProject.repository;
const tabs = ['Overview', 'Datasets', 'Evidence', 'Library', 'About', 'Contribute'] as const;
type Page = typeof tabs[number];
const pathFor = (tab: Page) => tab==='Overview'?'/':'/'+tab.toLowerCase();
const hashFor = (tab: Page) => '#' + tab.toLowerCase();
const origin='https://relimb-open.vercel.app';
const metadata: Record<Page,{title:string;description:string}> = {
  Overview:{title:'ReLimb Open | Limb Regeneration Research & Open Science',description:'Explore axolotl limb regeneration, human limb development, scientific papers and public datasets with ReLimb Open, an independent open-science initiative.'},
  Datasets:{title:'Limb Regeneration Datasets | ReLimb Open',description:'Explore public axolotl regeneration and human developmental limb datasets, source records and research limitations.'},
  Evidence:{title:'Limb Regeneration Scientific Evidence | ReLimb Open',description:'Read source-linked summaries of scientific literature about limb regeneration, developmental biology and study limitations.'},
  Library:{title:'Research Library: Limb Regeneration & Development | ReLimb Open',description:'Discover open textbooks, scientific papers, public datasets and learning resources about limb development, axolotls and regeneration.'},
  About:{title:'About ReLimb Open | Founder & Open Science Vision',description:'Learn about Nilesh Gaikwad and the independent open-science initiative inspired by the axolotl and limb regeneration.'},
  Contribute:{title:'Contribute to Open Limb Regeneration Research | ReLimb Open',description:'Suggest publications, datasets, corrections and research resources for review, or contribute accessible open-source software.'}
};
function readPage(): Page {
  return tabs.find(tab=>hashFor(tab)===window.location.hash)||tabs.find(tab=>pathFor(tab)===(window.location.pathname.replace(/\/$/,'')||'/'))||'Overview';
}
function External({href,children,className}: {href:string;children:React.ReactNode;className?:string}) {
  return <a href={href} className={className} target="_blank" rel="noreferrer">{children}<span className="sr-only"> (opens in new tab)</span><span aria-hidden="true" className="external-arrow">↗</span></a>;
}
function DatasetCard({item}: {item:Dataset}) {
  return <article className="resource-card">
    <div className="resource-top"><span className="kicker">{item.species}</span><span className="tag pending">Review pending</span></div>
    <h3><External href={item.url}>{item.id.startsWith('HCA-') ? 'Human embryonic limb atlas' : item.id}</External></h3>
    <p>{item.context}</p><p className="muted">Role: {item.role}</p>
    <div className="limitation"><strong>Limitation</strong><p>{item.limitation}</p></div>
    <External href={item.url} className="text-link">View source record</External>
  </article>;
}
function EvidenceCard({item}: {item:Evidence}) {
  const alternative=alternativeSourceFor(item.url);
  return <article className="resource-card">
    <div className="resource-top"><span className="kicker">{item.species} · {item.year}</span><span className="tag">{item.level}</span></div>
    <h3>{item.title}</h3><p>{item.finding}</p><p className="muted">Independent ReLimb review: pending</p>
    <div className="limitation"><strong>Limitation</strong><p>{item.limitation}</p></div>
    <div style={{display:'flex',flexDirection:'column',gap:8,marginTop:'auto'}}>
      <External href={item.url} className="text-link">{item.source}<span className="sr-only"> — {item.title}</span></External>
      {alternative&&<External href={alternative.url} className="text-link">{alternative.label}<span className="sr-only"> — {item.title}</span></External>}
    </div>
  </article>;
}
function useResearch() {
  const [data,setData] = useState(snapshot);
  const [state,setState] = useState<'loading'|'live'|'snapshot'>('loading');
  useEffect(() => {
    const ctrl = new AbortController();
    let active = true;
    const timer = window.setTimeout(() => ctrl.abort(), 6000);
    fetch('/api/research', {signal:ctrl.signal})
      .then(response => {if (!response.ok) throw Error('API unavailable'); return response.json();})
      .then((value: Research) => {
        if (!value.project?.version || !Array.isArray(value.datasets) || !Array.isArray(value.evidence)) throw Error('Invalid response');
        if (active) {setData(value);setState('live');}
      })
      .catch(() => {if (active) setState('snapshot');})
      .finally(() => window.clearTimeout(timer));
    return () => {active = false;window.clearTimeout(timer);ctrl.abort();};
  },[]);
  return { data,state };
}
export function App() {
  const [page,setPage] = useState<Page>(readPage);
  const [query,setQuery] = useState('');
  const [species,setSpecies] = useState('All species');
  const [level,setLevel] = useState('All evidence');
  const {data,state} = useResearch();
  const {project,datasets,evidence} = data;
  useEffect(() => {
    const onHash = () => {setPage(readPage());setQuery('');setSpecies('All species');setLevel('All evidence');};
    window.addEventListener('hashchange',onHash);
    window.addEventListener('popstate',onHash);
    return () => {window.removeEventListener('hashchange',onHash);window.removeEventListener('popstate',onHash);};
  },[]);
  const navigate = (next:Page) => {setPage(next);setQuery('');setSpecies('All species');setLevel('All evidence');if (window.location.pathname !== pathFor(next)||window.location.hash) window.history.pushState(null,'',pathFor(next));window.scrollTo({top:0,behavior:'auto'});window.requestAnimationFrame(()=>document.getElementById('main-content')?.focus({preventScroll:true}));};
  useEffect(()=>{
    const info=metadata[page], url=origin+pathFor(page);
    if(tabs.some(tab=>hashFor(tab)===window.location.hash)) window.history.replaceState(null,'',pathFor(page));
    document.title=info.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content',info.description);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href',url);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content',info.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content',info.description);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content',url);
  },[page]);
  const datasetSpecies = useMemo(() => ['All species',...new Set(datasets.map(item=>item.species))], [datasets]);
  const evidenceLevels = useMemo(() => ['All evidence',...new Set(evidence.map(item=>item.level))], [evidence]);
  const match = (item:object) => Object.values(item).join(' ').toLowerCase().includes(query.trim().toLowerCase());
  const matchingDatasets = datasets.filter(item => (species==='All species'||item.species===species)&&match(item));
  const matchingEvidence = evidence.filter(item => (level==='All evidence'||item.level===level)&&match(item));
  return <>
    <a className="skip" href="#main-content" onClick={event=>{event.preventDefault();document.getElementById('main-content')?.focus();}}>Skip to content</a>
    <header className="header">
      <div className="shell header-inner">
        <button className="brand" onClick={()=>navigate('Overview')} aria-label="ReLimb Open home"><span className="brand-mark" aria-hidden="true"><i/><i/><i/></span><span>ReLimb<span className="open-word"> Open</span></span></button>
        <nav aria-label="Main navigation" style={{flexWrap:'wrap'}}>{tabs.map(tab=><a key={tab} href={pathFor(tab)} className={page===tab?'nav-link active':'nav-link'} aria-current={page===tab?'page':undefined} onClick={e=>{e.preventDefault();navigate(tab);}}>{tab}</a>)}</nav>
        <External href={repo} className="github-link">GitHub</External>
      </div>
    </header>
    <main id="main-content" tabIndex={-1} className="shell main-content">
      {page==='Overview'&&<>
        <section className="hero">
          <div className="hero-copy">
            <div className="section-label"><span className="status-dot"/>Open science · v{project.version}</div>
            <h1>Understand how<br/>limbs <em>grow.</em></h1>
            <p className="hero-lead">An open research community exploring limb development and regeneration through comparative biology, reproducible data and software.</p>
            <div className="hero-actions"><button className="primary" onClick={()=>{const target=document.getElementById('start-here');target?.scrollIntoView({block:'start'});target?.focus({preventScroll:true});}}>Start here <span aria-hidden="true">→</span></button><button className="secondary" onClick={()=>navigate('Library')}>Search research resources</button><button className="secondary" onClick={()=>navigate('Contribute')}>Join the project</button></div>
          </div>
          <aside className="hero-panel" aria-label="Research summary">
            <p className="panel-label">THE WORK IN PROGRESS</p>
            <h2>From evidence to<br/>better questions.</h2>
            <div className="research-metrics">
              <div><strong>{datasets.length.toString().padStart(2,'0')}</strong><span>Public dataset references</span></div>
              <div><strong>{evidence.length.toString().padStart(2,'0')}</strong><span>Published literature summaries</span></div>
            </div>
            <div className="panel-divider"/>
            <div className="panel-status"><span className="status-dot amber"/><div><strong>{project.analysisStatus}</strong><small>Next: metadata and cell-type review</small></div></div>
          </aside>
        </section>
        <div className="research-notice"><span aria-hidden="true" className="notice-icon">i</span><p><strong>Research, not treatment.</strong> This initiative does not offer a clinical trial, diagnosis, therapy, or a proven method for regrowing a human hand.</p></div>
        <section id="start-here" tabIndex={-1} className="section" aria-labelledby="start-heading">
          <div className="section-heading"><div><div className="section-label">START HERE · CHOOSE YOUR PATH</div><h2 id="start-heading">Find your starting point.</h2></div></div>
          <p className="section-lead">Whether you are curious about regeneration, studying biology or already conducting research, there is a clear next step.</p>
          <div className="resources">
            <article className="resource-card"><span className="kicker">New to the topic · Learn</span><h3>Why can some animals regrow limbs?</h3><p>Start with the axolotl, basic concepts of limb development and accessible biology textbooks. Discover the sources behind the claims.</p><button className="secondary" onClick={()=>navigate('Library')}>Browse beginner reading</button></article>
            <article className="resource-card"><span className="kicker">Students & scientists · Explore</span><h3>Study the data and published work.</h3><p>Explore public dataset references, research summaries and their limitations. Our candidate data is not yet independently analyzed.</p><button className="secondary" onClick={()=>navigate('Datasets')}>Explore datasets</button></article>
            <article className="resource-card"><span className="kicker">Contributors · Build together</span><h3>Make a useful contribution.</h3><p>Suggest a source, identify a correction, review metadata or improve the portal. You do not need to be a scientist to help with documentation or software.</p><button className="secondary" onClick={()=>navigate('Contribute')}>Find a contribution task</button></article>
          </div>
        </section>
        <section className="section">
          <div className="section-heading"><div><div className="section-label">RESEARCH QUESTION · RQ-001</div><h2>Compare biological programs</h2></div><External href={repo+'/blob/main/research/RQ-001.md'} className="text-link">Read methodology</External></div>
          <p className="section-lead">{project.researchQuestion}</p>
          <div className="roadmap">{project.milestones.map(item=><article className="milestone" key={item.title}><div className="milestone-top"><span className={'milestone-dot '+item.status.toLowerCase()} aria-hidden="true"/><span className="kicker">{item.status}</span></div><h3>{item.title}</h3><p>{item.description}</p></article>)}</div>
        </section>
        <section className="section">
          <div className="section-heading"><div><div className="section-label">THE KNOWLEDGE BASE</div><h2>Research you can trace</h2></div><button className="link-button" onClick={()=>navigate('Evidence')}>See all evidence <span aria-hidden="true">→</span></button></div>
          <div className="resources">{evidence.filter(item=>['E-003','E-005','E-006'].includes(item.id)).map(item=><EvidenceCard key={item.id} item={item}/>)}</div>
        </section>
      </>}
      {page==='Datasets'&&<section className="inner-page">
        <div className="section-label">OPEN DATA</div><h1>Dataset explorer</h1><p className="section-lead">Explore public candidate datasets and their limitations. Metadata review is pending; gene-expression matrices have not yet been analyzed.</p>
        <div className="filters"><label>Search records<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Accession, species, topic…"/></label><label>Species<select value={species} onChange={e=>setSpecies(e.target.value)}>{datasetSpecies.map(s=><option key={s}>{s}</option>)}</select></label></div>
        <div className="result-line" role="status">{matchingDatasets.length} of {datasets.length} dataset records <button className="link-button" onClick={()=>{setQuery('');setSpecies('All species');}}>Clear filters</button></div>
        <div className="resources">{matchingDatasets.map(item=><DatasetCard key={item.id} item={item}/>)}</div>
        {!matchingDatasets.length&&<div className="empty"><h2>No matching datasets</h2><p>Try a different search or clear the filters.</p></div>}
      </section>}
      {page==='Evidence'&&<section className="inner-page">
        <div className="section-label">SOURCE-LINKED LITERATURE</div><h1>Evidence library</h1><p className="section-lead">Summaries of published work, including the organism, context and limitations. These are not independently peer-reviewed by ReLimb Open.</p>
        <div className="filters"><label>Search evidence<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Gene, species, pathway…"/></label><label>Evidence type<select value={level} onChange={e=>setLevel(e.target.value)}>{evidenceLevels.map(l=><option key={l}>{l}</option>)}</select></label></div>
        <div className="result-line" role="status">{matchingEvidence.length} of {evidence.length} evidence records <button className="link-button" onClick={()=>{setQuery('');setLevel('All evidence');}}>Clear filters</button></div>
        <div className="resources">{matchingEvidence.map(item=><EvidenceCard key={item.id} item={item}/>)}</div>
        {!matchingEvidence.length&&<div className="empty"><h2>No matching evidence</h2><p>Try a different search or clear the filters.</p></div>}
      </section>}
      {page==='Library'&&<ResearchLibrary datasets={datasets} evidence={evidence}/>}
      {page==='About'&&<section className="inner-page">
        <div className="section-label">OUR STORY · OUR VISION</div><h1>About ReLimb Open</h1>
        <p className="section-lead">ReLimb Open is an independent, open-science initiative bringing software engineering, developmental biology and people with limb differences together to better understand how limbs form and regenerate.</p>
        <section className="section" aria-labelledby="founder-heading">
          <div className="section-heading"><div><div className="section-label">FOUNDER</div><h2 id="founder-heading">Nilesh Gaikwad</h2></div><div style={{display:'flex',flexWrap:'wrap',gap:16}}><External href="https://www.linkedin.com/in/nilesh-gaikwad-1874503b3?utm_source=share_via&utm_content=profile&utm_medium=member_android" className="text-link">LinkedIn profile</External><External href="https://github.com/gaikwadn050" className="text-link">GitHub profile</External></div></div>
          <p className="section-lead"><strong>Founder of ReLimb Open · Software engineer · India</strong></p>
          <p className="section-lead" style={{marginTop:12}}>Nilesh is a software engineer with experience building accessible web applications and a passion for technology-led innovation. He started ReLimb Open to connect engineering with scientific research and make knowledge about limb development and regeneration more transparent, accessible and useful to the global community.</p>
        </section>
        <section className="section" aria-labelledby="origin-heading">
          <div className="section-heading"><div><div className="section-label">HOW IT STARTED</div><h2 id="origin-heading">One animal, one question.</h2></div></div>
          <p className="section-lead">The idea for ReLimb Open began when Nilesh learned about the axolotl, a salamander with the remarkable ability to regenerate lost limbs. That discovery sparked a simple question: what can we learn from nature about how limbs develop and regenerate?</p>
          <p className="section-lead" style={{marginTop:12}}>As a software engineer curious about biology, he began building a small website to bring together reliable research and accessible learning resources. ReLimb Open is the starting point of that journey: an invitation to learn from scientists and build useful tools together, without claiming to have solved the underlying science.</p>
        </section>
        <section className="section" aria-labelledby="vision-heading">
          <div className="section-heading"><div><div className="section-label">OUR LONG-TERM VISION</div><h2 id="vision-heading">Make progress together.</h2></div></div>
          <p className="section-lead">Our ambition is to build a global, open research community where biologists, clinicians, engineers, bioinformaticians and people with limb differences can collaborate on reproducible questions about limb development and regeneration.</p>
          <div className="resources">
            <article className="resource-card"><h3>Open knowledge</h3><p>Make published research and public datasets easier to discover, understand and evaluate, with sources and limitations visible.</p></article>
            <article className="resource-card"><h3>Reproducible science</h3><p>Share methods, software, uncertainty and negative results so qualified researchers can independently evaluate the work.</p></article>
            <article className="resource-card"><h3>Global collaboration</h3><p>Invite researchers, developers and people with lived experience to contribute their perspectives and expertise, across borders and disciplines.</p></article>
          </div>
        </section>
        <div className="research-notice"><span aria-hidden="true" className="notice-icon">i</span><p><strong>Evidence before promises.</strong> ReLimb Open is a research initiative, not a clinical service, treatment, or proven method for regrowing human limbs. Scientific and clinical validation remain essential.</p></div>
        <div className="contribute-panel"><div><h2>Be part of the journey</h2><p>Help us turn curiosity into transparent, responsible research. Review the evidence, improve the software or propose a question for expert review.</p></div><button className="primary" onClick={()=>navigate('Contribute')}>Explore contributions <span aria-hidden="true">→</span></button></div>
      </section>}
      {page==='Contribute'&&<section className="inner-page">
        <div className="section-label">COMMUNITY</div><h1>Open science is a team effort.</h1><p className="section-lead">Bring your expertise to a small, reviewable research task. We welcome questions, corrections and negative results.</p>
        <div className="resources">
          {[
            ['Researchers','Review primary literature, cell-type comparability and scientific limitations.'],
            ['Engineers','Improve reproducible data pipelines, tests and accessible visualizations.'],
            ['Community & communicators','Help explain findings, translate summaries and identify outcomes that matter.']
          ].map(([title,body])=><article className="resource-card" key={title}><h3>{title}</h3><p>{body}</p><External href={repo+'/issues'} className="text-link">Browse open issues</External></article>)}
        </div>
        <section className="section" aria-labelledby="tasks-heading"><div className="section-heading"><div><div className="section-label">SMALL TASKS · BIGGER PROGRESS</div><h2 id="tasks-heading">Ways to help today</h2></div></div><div className="resources">
          <article className="resource-card"><span className="tag">Beginner-friendly</span><h3>Check a resource link</h3><p>Find a broken link, missing citation or outdated reading entry. Report the source and what needs changing.</p><External href={repo+'/issues/new?title='+encodeURIComponent('Resource correction: ')} className="text-link">Propose a correction</External></article>
          <article className="resource-card"><span className="tag">Research expertise</span><h3>Review dataset metadata</h3><p>Check the original study, species, tissue, study stage, reuse terms and limitations. Flag uncertainties for expert review.</p><External href={repo+'/blob/main/research/RQ-001.md'} className="text-link">Read the research question</External></article>
          <article className="resource-card"><span className="tag">Developer-friendly</span><h3>Improve accessibility</h3><p>Test navigation with a keyboard, screen reader or a narrow mobile screen. Report barriers and suggest clear fixes.</p><External href={repo+'/issues/new?title='+encodeURIComponent('Accessibility improvement: ')} className="text-link">Report an accessibility issue</External></article>
        </div><p style={{marginTop:18}}><External href={repo+'/commits/main/'} className="text-link">View project change history</External></p></section>
        <SubmitResearch repo={repo}/>
        <div className="contribute-panel"><div><h2>Make your first contribution</h2><p>Choose an issue, discuss an evidence-based change, then submit a pull request. Do not post private medical records or request treatments.</p></div><External href={repo+'/blob/main/CONTRIBUTING.md'} className="primary">Contribution guide</External></div>
      </section>}
    </main>
    <footer><div className="shell footer-inner"><div><strong>ReLimb Open</strong><p>Independent open research · MIT-licensed original materials</p></div><div className="api-state" role="status"><span className={'status-dot '+(state==='live'?'':'amber')}/>{state==='live'?'API connected':state==='loading'?'Connecting to research API':'Bundled data snapshot'}</div><span>v{project.version} · <External href={repo}>Source code</External></span></div></footer>
  </>;
}
