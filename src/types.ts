export type Dataset = {
  id:string; species:string; context:string; url:string; role:string; status:string; limitation:string;
};
export type Evidence = {
  id:string; title:string; species:string; level:string; year:number; finding:string; limitation:string; source:string; url:string;
};
export type Milestone = {title:string; description:string; status:string};
export type Project = {
  name:string; version:string; phase:string; researchQuestion:string; researchStatus:string; repository:string;
  analysisStatus:string; clinicalStatus:string; milestones:Milestone[];
};
export type Research = {project:Project; datasets:Dataset[]; evidence:Evidence[]};
