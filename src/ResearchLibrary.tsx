import { useMemo, useState } from 'react';
import type { Dataset, Evidence } from './types';
import { alternativeSourceFor } from './sourceLinks';

type ReadingResource = {title:string; category:string; source:string; access:string; description:string; url:string};
const readingResources: ReadingResource[] = [
  {
    "title": "Biology 2e",
    "category": "Books & chapters",
    "source": "OpenStax",
    "access": "Free web textbook and PDF via publisher",
    "description": "Foundational study of cells, genetics, animal development and physiology.",
    "url": "https://openstax.org/details/books/biology-2e"
  },
  {
    "title": "Anatomy and Physiology 2e",
    "category": "Books & chapters",
    "source": "OpenStax",
    "access": "Free web textbook and PDF via publisher",
    "description": "Human body systems, tissues, skeletal and muscular anatomy.",
    "url": "https://openstax.org/details/books/anatomy-and-physiology-2e"
  },
  {
    "title": "Regeneration — Developmental Biology, 6th edition",
    "category": "Books & chapters",
    "source": "Scott F. Gilbert · NCBI Bookshelf",
    "access": "Free online chapter; check publisher terms",
    "description": "Background reading on regeneration across organisms; published in 2000, so consult recent research as well.",
    "url": "https://www.ncbi.nlm.nih.gov/books/NBK9971/"
  },
  {
    "title": "Single-cell transcriptomics uncovers molecular funneling of cell identities during axolotl limb regeneration",
    "category": "Research papers",
    "source": "Gerber et al. · Science (2018)",
    "access": "Free full-text author manuscript via PMC",
    "description": "Primary research on cell identities during axolotl limb regeneration.",
    "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC6669047/"
  },
  {
    "title": "Multi-species atlas resolves an axolotl limb development and regeneration paradox",
    "category": "Research papers",
    "source": "Zhong et al. · Nature Communications (2023)",
    "access": "Free full text via PMC",
    "description": "Comparative study of vertebrate limb development and regeneration.",
    "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10564727/"
  },
  {
    "title": "Human embryonic limb cell atlas",
    "category": "Data portals",
    "source": "Human Cell Atlas",
    "access": "Public data portal; source-specific terms apply",
    "description": "Developmental limb cell atlas with human and mouse data and source metadata.",
    "url": "https://explore.data.humancellatlas.org/projects/b176d756-62d8-4933-83a4-8b026380262f"
  },
  {
    "title": "GSE106269 — axolotl limb regeneration",
    "category": "Data portals",
    "source": "NCBI Gene Expression Omnibus",
    "access": "Public data record; check reuse terms",
    "description": "Candidate dataset linked to connective-tissue cell identity research.",
    "url": "https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE106269"
  },
  {
    "title": "GSE121737 — homeostatic and regenerating axolotl limbs",
    "category": "Data portals",
    "source": "NCBI Gene Expression Omnibus",
    "access": "Public data record; check reuse terms",
    "description": "Candidate research dataset for assessing cell-type and stage comparability.",
    "url": "https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE121737"
  },
  {
    "title": "GSE243225 — multi-species limb atlas",
    "category": "Data portals",
    "source": "NCBI Gene Expression Omnibus",
    "access": "Public data record; check reuse terms",
    "description": "Candidate spatial transcriptomics source linked to comparative limb research.",
    "url": "https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE243225"
  },
  {
    "title": "Scanpy documentation",
    "category": "Documentation & learning",
    "source": "scverse",
    "access": "Free online documentation",
    "description": "Reference documentation for a Python single-cell data analysis toolkit.",
    "url": "https://scanpy.readthedocs.io/en/stable/"
  },
  {
    "title": "Single-cell RNA-seq analysis using R",
    "category": "Documentation & learning",
    "source": "EMBL-EBI Training",
    "access": "Free online course materials",
    "description": "Reference learning materials for researchers and computational biologists.",
    "url": "https://www.ebi.ac.uk/training/materials/single-cell-rna-seq-analysis-using-r/"
  },
  {
    "title": "Axolotl",
    "category": "Background reading",
    "source": "Wikipedia",
    "access": "Free encyclopedia; not primary evidence",
    "description": "Introductory organism overview and links to further references.",
    "url": "https://en.wikipedia.org/wiki/Axolotl"
  },
  {
    "title": "Regeneration (biology)",
    "category": "Background reading",
    "source": "Wikipedia",
    "access": "Free encyclopedia; not primary evidence",
    "description": "General background and terminology for tissue regeneration.",
    "url": "https://en.wikipedia.org/wiki/Regeneration_(biology)"
  },
  {
    "title": "Limb development",
    "category": "Background reading",
    "source": "Wikipedia",
    "access": "Free encyclopedia; not primary evidence",
    "description": "Introductory overview and references for limb formation.",
    "url": "https://en.wikipedia.org/wiki/Limb_development"
  }
];
export function ResearchLibrary({datasets=[],evidence=[]}:{datasets?:Dataset[];evidence?:Evidence[]}) {
  const [query,setQuery] = useState('');
  const [category,setCategory] = useState('All categories');
  const records = useMemo<ReadingResource[]>(()=>[
    ...readingResources,
    ...datasets.map(item=>({title:item.id.startsWith('HCA-')?'Human embryonic limb atlas ('+item.id+')':item.id,category:'Dataset records',source:item.species,access:'Research metadata review pending; source-specific reuse terms apply',description:item.context+' · '+item.role+' · Limitation: '+item.limitation,url:item.url})),
    ...evidence.map(item=>({title:item.title,category:'Evidence summaries',source:item.source+' · '+item.year+' · '+item.species,access:'Independent ReLimb review pending; check the original publication',description:item.finding+' · Limitation: '+item.limitation,url:item.url}))
  ],[datasets,evidence]);
  const categories=useMemo(()=>['All categories',...new Set(records.map(item=>item.category))],[records]);
  const matches = useMemo(() => records.filter(item =>
    (category==='All categories'||item.category===category) &&
    [item.title,item.category,item.source,item.description,item.access].join(' ').toLowerCase().includes(query.trim().toLowerCase())
  ), [query,category,records]);
  return <section className="inner-page" aria-labelledby="library-heading">
    <div className="section-label">OPEN LEARNING · SOURCE DIRECTORY</div>
    <h1 id="library-heading">Research library</h1>
    <p className="section-lead">Start learning about limb development and regeneration through textbooks, published research, public datasets and documentation. Search across the curated reading collection, dataset records and evidence summaries. Sources may appear in multiple categories when they serve different purposes.</p>
    <div className="filters">
      <label>Search the library<input type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Title, source, or topic…"/></label>
      <label>Resource category<select value={category} onChange={event=>setCategory(event.target.value)}>{categories.map(value=><option key={value}>{value}</option>)}</select></label>
    </div>
    <div className="result-line"><span role="status" aria-live="polite">{matches.length} of {records.length} records</span><button className="link-button" onClick={()=>{setQuery('');setCategory('All categories');}}>Clear filters</button></div>
    <div className="resources">{matches.map(item=><article key={item.category+item.title+item.url} className="resource-card">
      <div className="resource-top"><span className="kicker">{item.source}</span><span className="tag">{item.category}</span></div>
      <h3>{item.title}</h3><p>{item.description}</p>
      <div className="limitation"><strong>Access</strong><p>{item.access}</p></div>
      <a className="text-link" href={item.url} target="_blank" rel="noreferrer">Open source <span className="sr-only">for {item.title} (opens in a new tab)</span><span aria-hidden="true" className="external-arrow">↗</span></a>
      {alternativeSourceFor(item.url)&&<a className="text-link" href={alternativeSourceFor(item.url)?.url} target="_blank" rel="noreferrer">{alternativeSourceFor(item.url)?.label}<span className="sr-only"> for {item.title} (opens in a new tab)</span><span aria-hidden="true" className="external-arrow">↗</span></a>}
    </article>)}</div>
    {!matches.length&&<div className="empty"><h2>No matching resources</h2><p>Try another term or clear filters.</p></div>}
    <section className="section" aria-labelledby="library-policy"><div className="section-heading"><h2 id="library-policy">Access and reuse</h2></div><p className="section-lead">ReLimb links to resources instead of copying third-party publications or PDFs. Use original download options and check the license before redistributing material. Wikipedia is for orientation, not independent scientific evidence. All research should be checked against primary publications.</p></section>
    <section className="section" aria-labelledby="accessibility-heading"><div className="section-heading"><h2 id="accessibility-heading">Accessibility commitment</h2></div><p className="section-lead">Our target is <a href="https://www.w3.org/TR/WCAG22/" target="_blank" rel="noreferrer" style={{textDecoration:'underline'}}>WCAG 2.2 Level AA<span className="sr-only"> (opens in a new tab)</span></a>, with selected AAA improvements where feasible. We prioritize keyboard navigation, clear links, accessible contrast and responsive layouts. Full conformance and the accessibility of external resources have not yet been audited.</p></section>
  </section>;
}
