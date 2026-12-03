const sourceDirectory = 'https://github.com/sivarao123/Capstone-project-platform-tech-stack/blob/main/src/app/demos/';
const legacyRepositoryDirectory = 'https://github.com/capstonehub-demo/';

export const projectDemos = new Map([
  ['securevote-elections', {
    title: 'SecureVote',
    subtitle: 'Tamper-Proof Online Student Union Elections',
    description: 'Cast a sample ballot, get a receipt, and see how a vote changes the tally.',
    sourceFile: 'securevote-demo.jsx',
    legacyRepository: 'securevote',
  }],
  ['ecotrack-campus', {
    title: 'EcoTrack',
    subtitle: 'Real-Time Campus Carbon Footprint Dashboard',
    description: 'Compare sample meter readings, estimated emissions, and usage alerts across campus buildings.',
    sourceFile: 'ecotrack-demo.jsx',
    legacyRepository: 'ecotrack',
  }],
  ['blockchain-credentials', {
    title: 'CertChain',
    subtitle: 'Blockchain Academic Credential Verification',
    description: 'Check a sample credential and see how a changed field affects its verification result.',
    sourceFile: 'certchain-demo.jsx',
    legacyRepository: 'certchain',
  }],
  ['ai-mental-health-bot', {
    title: 'MindBridge',
    subtitle: 'AI Mental Health Support Chatbot',
    description: 'Explore a guided student wellbeing conversation using preset prompts and responses.',
    sourceFile: 'mindbridge-demo.jsx',
    legacyRepository: 'mindbridge-chatbot',
  }],
  ['smart-campus-nav', {
    title: 'Smart Campus Navigation System',
    description: 'Plan a route across a fictional two-floor campus and compare the shortest and step-free options.',
    sourceFile: 'smart-campus-demo.jsx',
    legacyRepository: 'smart-campus-navigation',
  }],
]);

export function getProjectSourceHref(projectId, githubUrl) {
  const demo = projectDemos.get(projectId);
  if (!demo) return githubUrl;

  const configuredUrl = githubUrl?.trim();
  const legacyUrl = legacyRepositoryDirectory + demo.legacyRepository;
  if (configuredUrl && configuredUrl.replace(/\/+$/, '').toLowerCase() !== legacyUrl) {
    return configuredUrl;
  }

  return sourceDirectory + demo.sourceFile;
}
