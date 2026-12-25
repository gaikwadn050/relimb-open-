import { useState } from 'react';
import type { FormEvent, CSSProperties } from 'react';

const fieldStyle: CSSProperties = {display:'grid',gap:6,fontWeight:650,fontSize:'.9rem'};
const inputStyle: CSSProperties = {width:'100%',minHeight:44,border:'1px solid #849185',borderRadius:5,padding:'10px 12px',background:'#fff',color:'var(--ink)',font:'inherit'};
type Draft = {url:string; body:string};

export function SubmitResearch({repo}:{repo:string}) {
  const [draft,setDraft] = useState<Draft|null>(null);
  const [error,setError] = useState('');
  function prepare(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    const values = new FormData(event.currentTarget);
    const read = (key:string) => String(values.get(key)??'').trim();
    const title = read('title'), source = read('source'), summary = read('summary'), limitations = read('limitations');
    if (!title||!source||!summary||!limitations) {setError('Complete all required fields with non-empty information.');return;}
    try {
      const url = new URL(source);
      if (url.protocol!=='https:'||url.username||url.password) throw new Error('Invalid source');
    } catch {setError('Enter a valid public HTTPS link without login credentials.');return;}
    const body = [
      '## Proposed research contribution — review pending',
      '**Contribution type:** '+read('kind'),
      '**Title:** '+title,
      '**Original public source:** '+source,
      '**License or access terms:** '+(read('license')||'Not yet confirmed'),
      '### Summary (contributor-provided; unverified)',
      summary,
      '### Limitations or uncertainty',
      limitations,
      '### Review request',
      'Please check the original source, reuse terms and scientific accuracy before including this contribution in the ReLimb library. This submission is not peer review or clinical validation.',
      'Contributor confirmed that this is public research information and contains no private medical or participant records.'
    ].join('\n\n');
    const issue = new URL(repo+'/issues/new');
    issue.searchParams.set('title','Research contribution: '+title);
    issue.searchParams.set('body',body);
    if (issue.href.length>7000) {setError('The draft is too long for a prefilled GitHub link. Shorten the summary or limitations.');return;}
    setDraft({url:issue.href,body});
    window.requestAnimationFrame(()=>document.getElementById('research-draft')?.focus());
  }

  return <section className="section" aria-labelledby="submit-heading">
    <div className="section-heading"><div><div className="section-label">PROPOSE A RESOURCE · REVIEW REQUIRED</div><h2 id="submit-heading">Submit research</h2></div></div>
    <p className="section-lead">Scientists, clinicians, engineers and readers can propose a published paper, dataset, learning resource or correction. Fill out the form to prepare a public GitHub issue for review. A free GitHub account is required to actually submit the issue.</p>
    <div className="research-notice" style={{marginTop:16}}><span className="notice-icon" aria-hidden="true">i</span><p><strong>Public submissions only.</strong> Do not enter personal health details, identifiable participant information, confidential or unpublished material without permission, or copyrighted files you cannot redistribute. The issue can be seen by anyone after you submit it on GitHub. Nothing is published to the research library automatically.</p></div>
    <form className="resource-card" style={{marginTop:16,gap:16}} onSubmit={prepare} onChange={()=>{setDraft(null);setError('');}}>
      <p>Fields marked * are required.</p>
      <label style={fieldStyle}>Contribution type *<select name="kind" required style={inputStyle}><option>Research paper</option><option>Dataset</option><option>Learning resource</option><option>Correction to existing evidence</option><option>Other public research resource</option></select></label>
      <label style={fieldStyle}>Title *<input name="title" required maxLength={140} style={inputStyle} placeholder="Paper, dataset or resource title"/></label>
      <label style={fieldStyle}>Original public HTTPS source *<input name="source" type="url" required maxLength={450} style={inputStyle} placeholder="https://doi.org/… or an official repository URL" aria-describedby="source-help"/><span id="source-help" className="kicker">Use a permanent DOI, public dataset record or publisher link.</span></label>
      <label style={fieldStyle}>License or access terms (optional)<input name="license" maxLength={120} style={inputStyle} placeholder="e.g. CC BY 4.0, or unknown"/></label>
      <label style={fieldStyle}>What does the resource contribute? *<textarea name="summary" required maxLength={600} rows={4} style={inputStyle} placeholder="Briefly describe the relevance and main findings in your own words."/></label>
      <label style={fieldStyle}>Limitations and uncertainties *<textarea name="limitations" required maxLength={400} rows={3} style={inputStyle} placeholder="What should a reviewer verify or interpret cautiously?"/></label>
      <label style={{display:'flex',alignItems:'flex-start',gap:10,minHeight:44}}><input name="publicConsent" type="checkbox" required style={{width:24,height:24,flexShrink:0}}/><span>I understand this is a public research submission and will not include confidential information or files I do not have permission to share. *</span></label>
      {error&&<p role="alert" style={{color:'#8a3015',fontWeight:650}}>{error}</p>}
      <div><button type="submit" className="primary">Prepare submission draft <span aria-hidden="true">→</span></button></div>
    </form>
    {draft&&<section id="research-draft" tabIndex={-1} className="contribute-panel" aria-labelledby="draft-heading" style={{flexWrap:'wrap'}}>
      <div style={{minWidth:0,maxWidth:'100%'}}><h2 id="draft-heading">Your draft is ready</h2><p>Review the text below, then open the prefilled issue on GitHub. You can edit it there and optionally attach a file only if it is legal to share publicly. Click GitHub's submit button to send it for review.</p>
        <details style={{marginTop:12}}><summary style={{cursor:'pointer',fontWeight:700}}>Preview submission text</summary><pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',fontFamily:'inherit',marginTop:10}}>{draft.body}</pre></details>
      </div>
      <a href={draft.url} className="primary" target="_blank" rel="noreferrer" style={{whiteSpace:'normal'}}>Open GitHub issue draft <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a>
    </section>}
    <p className="section-lead" style={{marginTop:16}}>Submitted issues are pending review. Automated checks may help screen relevance and source quality, but scientific claims require qualified human review before they are added to the evidence library.</p>
  </section>;
}
