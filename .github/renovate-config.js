module.exports = {
  platform: 'github',
  // Only log what would change; no branches, PRs or issues are created
  dryRun: 'full',
  onboarding: false,
  requireConfig: 'optional',
  baseBranchPatterns: ['development'],
  extends: ['config:recommended'],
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
