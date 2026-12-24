module.exports = {
  platform: 'github',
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
      // Only the development pins; acceptance and main are promoted by hand
      customType: 'regex',
      managerFilePatterns: ['/^src/Configuration\\.ts$/'],
      matchStringsStrategy: 'recursive',
      matchStrings: [
        "branchName: 'development',[\\s\\S]*?containerImages: \\{[^}]*\\}",
        "Image: '(?<depName>[^':]+):(?<currentValue>[^']+)'",
      ],
      datasourceTemplate: 'docker',
    },
  ],
};
