const fs = require('node:fs');
const path = require('node:path');

function readJson(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw);
}

function safeRead(filePath) {
  if (!fs.existsSync(filePath)) return null;
  return fs.readFileSync(filePath, 'utf8');
}

function main() {
  const root = process.cwd();
  const report = {
    generatedAt: new Date().toISOString(),
    projectRoot: root,
    findings: [],
    checks: {},
  };

  const envFiles = fs
    .readdirSync(root)
    .filter((name) => name.startsWith('.env'));
  report.checks.envFiles = envFiles;

  const packageJson = readJson(path.join(root, 'package.json'));
  report.checks.dependencies = {
    total: Object.keys(packageJson.dependencies || {}).length,
    direct: Object.keys(packageJson.dependencies || {}),
  };

  const privacyPolicy = safeRead(path.join(root, 'legal', 'privacy-policy.md'));
  report.checks.privacyPolicyMentionsRevenueCat =
    typeof privacyPolicy === 'string' && privacyPolicy.includes('RevenueCat');

  const entitlementStore = safeRead(path.join(root, 'stores', 'useEntitlementStore.ts')) || '';
  const entitlementSetters = [
    'setEntitlement(',
    'clearEntitlement(',
    'setLoading(',
  ].filter((token) => entitlementStore.includes(token));
  report.checks.entitlementStoreSettersInFile = entitlementSetters;

  const appFiles = [
    path.join(root, 'app', 'onboarding.tsx'),
    path.join(root, 'app', 'paywall.tsx'),
    path.join(root, 'app', '(tabs)', 'settings.tsx'),
  ];

  const devOverrideUsage = [];
  for (const file of appFiles) {
    const content = safeRead(file) || '';
    if (content.includes('setDevProOverride(')) {
      devOverrideUsage.push(path.relative(root, file));
    }
  }
  report.checks.devOverrideUsage = devOverrideUsage;

  const outputPath = path.join(root, 'SECURITY-AUDIT-REPORT.json');
  fs.writeFileSync(outputPath, JSON.stringify(report, null, 2));
  process.stdout.write(`Security audit report written to ${outputPath}\n`);
}

main();
