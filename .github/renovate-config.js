module.exports = {
  platform: 'github',
  // Only log what would change; no branches, PRs or issues are created
  dryRun: 'full',
  onboarding: false,
  requireConfig: 'optional',
  baseBranchPatterns: ['development'],
  extends: ['config:recommended'],
  // projen owns package.json, .nvmrc and its generated workflows (npx projen upgrade)
  enabledManagers: ['custom.regex', 'github-actions'],
  packageRules: [
    { matchManagers: ['github-actions'], enabled: false },
    { matchFileNames: ['.github/workflows/renovate.yml'], enabled: true },
  ],
  customManagers: [
    {
      // Container image pins per branch, e.g. grafanaImage: 'grafana/grafana:13.3.0'
      customType: 'regex',
      managerFilePatterns: ['/^src/Configuration\\.ts$/'],
      matchStrings: ["Image: '(?<depName>[^':]+):(?<currentValue>[^']+)'"],
      datasourceTemplate: 'docker',
    },
  ],
};
