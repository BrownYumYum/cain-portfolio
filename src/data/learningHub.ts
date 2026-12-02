export const membership = {
  program: 'Microsoft Student Ambassadors',
  status: 'Registered Member',
  since: 'November 2026',
  sinceISO: '2026-11',
  clarification: 'Registered Member is my current registration-stage status; I am not yet a fully onboarded Microsoft Student Ambassador.',
};
export const credentials = [
  {
    title: 'Get started developing agents in Microsoft Foundry',
    date: '2026-11-23',
    displayDate: 'November 23, 2026',
    mark: 'AI',
    skills: 'Model deployment, agent creation and agent testing.',
    url: 'https://learn.microsoft.com/en-us/credentials/applied-skills/get-started-developing-agents-in-microsoft-foundry/',
  },
  {
    title: 'Integrate model context protocol tools with agents in Microsoft Foundry',
    date: '2026-11-20',
    displayDate: 'November 20, 2026',
    mark: 'MCP',
    skills: 'Model deployment, agent configuration, MCP tool integration and usage monitoring.',
    url: 'https://learn.microsoft.com/en-us/credentials/applied-skills/integrate-model-context-protocol-tools-with-agents-in-microsoft-foundry/',
  },
].sort((a,b)=>b.date.localeCompare(a.date));
export const resources = [
  { title: 'Microsoft Learn', mark: '01', category: 'LEARNING PATHS', description: 'Explore self-paced modules, guided learning paths and practical technical training.', url: 'https://learn.microsoft.com/en-us/training/?wt.mc_id=studentamb_691566' },
  { title: 'Microsoft Azure', mark: '02', category: 'CLOUD LABS', description: 'Explore Azure services and start building hands-on cloud and AI projects. Review eligibility and pricing before deploying resources.', url: 'https://azure.microsoft.com/free?wt.mc_id=studentamb_691566' },
  { title: 'Microsoft Reactor', mark: '03', category: 'COMMUNITY EVENTS', description: 'Discover technical talks, workshops and events for developers and technology learners.', url: 'https://reactor.microsoft.com/?wt.mc_id=studentamb_691566' },
];
export type Tutorial = { title: string; description: string; url: string; date: string };
export const tutorials: Tutorial[] = [];
