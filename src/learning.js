export const workshops = [
  {
    id: 'writing',
    title: 'Academic Writing for Research',
    date: 'Thu, 18 Feb 2027',
    location: 'UWU – Badulla',
    time: '10:00 AM – 12:00 PM',
    description:
      'Bring a draft abstract and learn how to frame a research problem, present your argument and revise a paragraph with peer feedback.',
  },
  {
    id: 'methods',
    title: 'Research Methods & Study Design',
    date: 'Thu, 04 Mar 2027',
    location: 'UWU – Badulla',
    time: '2:00 PM – 4:00 PM',
    description:
      'Compare qualitative, quantitative and mixed methods. Turn a sample research question into a study plan with a sampling strategy and a realistic timeline.',
  },
].map((item) => ({ ...item, category: 'workshops' }))

export const tools = [
  [
    'scholar',
    'Google Scholar',
    'literature',
    'Search a broad range of scholarly literature including articles, theses, books and conference papers.',
    'https://scholar.google.com/',
  ],
  [
    'semantic',
    'Semantic Scholar',
    'literature',
    'AI-powered academic search with intelligent recommendations and paper insights.',
    'https://www.semanticscholar.org/',
  ],
  [
    'pubmed',
    'PubMed',
    'literature',
    'A trusted database from the U.S. National Library of Medicine for biomedical and life sciences literature.',
    'https://pubmed.ncbi.nlm.nih.gov/',
  ],
  [
    'doaj',
    'DOAJ',
    'literature',
    'Directory of Open Access Journals (DOAJ) – peer-reviewed open access journals across disciplines.',
    'https://doaj.org/',
  ],
  [
    'zotero',
    'Zotero',
    'tools',
    'A free, open-source reference manager to collect, organize, cite and share research sources.',
    'https://www.zotero.org/',
  ],
  [
    'orcid',
    'ORCID',
    'tools',
    'A unique, persistent researcher identifier to distinguish your work and connect your research across platforms.',
    'https://orcid.org/',
  ],
].map(([id, title, category, description, href]) => ({ id, title, category, description, href }))

export const guides = [
  [
    'basics',
    'Research Fundamentals',
    'Learn the basics of academic research, from questions to validated findings.',
    [
      'Write a single question that names what you want to study, where and for whom.',
      'Check what evidence you can realistically collect. Confirm any ethics or consent requirements with your supervisor before you begin.',
      'Choose a method that answers your question. Record your assumptions, keep an analysis log and report limitations alongside your findings.',
    ],
  ],
  [
    'gaps',
    'Research Gaps',
    'Identify meaningful research gaps and turn them into strong research questions.',
    [
      'Compare five recent studies in a table with columns for population, methods, findings and limitations.',
      'Look for conflicting findings, understudied groups or methods that could not answer part of the question. Verify the gap with another search.',
      'Explain what the missing evidence would change. For example, do shaded study spaces affect outdoor study time during the dry season at your campus?',
    ],
  ],
  [
    'review',
    'Literature Review',
    'Step-by-step guidance to search, evaluate, synthesize and write a literature review.',
    [
      'List synonyms for your key concepts. Join synonyms with OR, then combine concepts with AND.',
      'Record databases, search dates, keywords and selection criteria. Evaluate each source for relevance, methods and limitations.',
      'Group evidence by theme. Compare results within each theme and explain disagreements before presenting your research question.',
    ],
  ],
  [
    'citations',
    'Citation & Referencing',
    'Learn correct citation practices, reference management and avoidance of plagiarism.',
    [
      'Record the author, year, title, publisher or journal and DOI as soon as you select a source.',
      'Follow the style required by your department. Use quotation marks for exact wording and cite paraphrases as well.',
      'Use a reference manager such as Zotero, then compare each reference with its source and match all in-text citations to the final list.',
    ],
  ],
  [
    'proposal',
    'Proposal Planning',
    'Connect a focused problem to objectives, methods and a timeline.',
    [
      'Explain who is affected by the problem and what the current evidence leaves unanswered.',
      'Write a measurable objective for each question, then specify the data and method needed to answer it.',
      'Estimate the time, cost and approvals required. Include a fallback plan for delays in recruitment or data collection.',
    ],
  ],
  [
    'support',
    'Meeting a Mentor',
    'Prepare for your first meeting and agree on a practical next step.',
    [
      'Send a short topic summary, two specific questions and any relevant reading before the meeting.',
      'Confirm how often you will meet and how your mentor prefers to review drafts.',
      'Afterwards, write down the agreed action, who owns it and the target date. Share your summary in Messages.',
    ],
  ],
].map(([id, title, description, steps]) => ({
  id,
  title,
  description,
  steps,
  category: id === 'support' ? 'support' : 'guides',
}))
