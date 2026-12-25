type AlternativeSource = {url:string; label:string};

const alternatives: Record<string,AlternativeSource> = {
  'https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE106269':{url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC6669047/',label:'Related paper on PubMed Central'},
  'https://doi.org/10.1073/pnas.1300290110':{url:'https://pubmed.ncbi.nlm.nih.gov/23690624/',label:'PubMed article record'},
  'https://doi.org/10.1038/s41586-025-09036-5':{url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC12176643/',label:'Full text on PubMed Central'},
  'https://doi.org/10.1038/s41467-025-59497-5':{url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC12152164/',label:'Full text on PubMed Central'},
  'https://doi.org/10.1038/s41586-023-06806-x':{url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC7616500/',label:'Full text on PubMed Central'},
  'https://doi.org/10.1016/j.stemcr.2024.02.001':{url:'https://pubmed.ncbi.nlm.nih.gov/38428414/',label:'PubMed article record'},
  'https://doi.org/10.1038/s41467-023-41944-w':{url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC10564727/',label:'Full text on PubMed Central'}
};

/** Use the verified alternate record for the same article, without replacing its canonical source. */
export function alternativeSourceFor(url:string):AlternativeSource|undefined {
  return alternatives[url];
}
