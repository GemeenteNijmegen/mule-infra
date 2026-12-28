import { Criticality } from '@gemeentenijmegen/aws-constructs';
import { Environment } from 'aws-cdk-lib';
import { Statics } from './Statics';

/**
 * Adds a configuration field to another interface
 */
export interface Configurable {
  configuration: Configuration;
}

/**
 * Basic configuration options per environment
 */
export interface Configuration {
  /**
   * Branch name for the applicible branch (this branch)
   */
  branchName: string;

  /**
   * CNAME records for cert validation
   */
  cnames?: Record<string, string>;

  /**
   * The pipeline will run from this environment
   *
   * Use this environment for your initial manual deploy
   */
  buildEnvironment: Required<Environment>;

  /**
   * Environment to deploy the application to
   *
   * The pipeline (which usually runs in the build account) will
   * deploy the application to this environment. This is usually
   * the workload AWS account in our default region.
   */
  deploymentEnvironment: Required<Environment>;

  /**
   * Base criticality for monitoring deployed for this branch.
   */
  criticality: Criticality;

  /**
   * Number of tasks to run
   */
  taskCount: number;

  /**
   * Minimum healthy percent during deployment
   */
  minHealthyPercent: number;

  /**
   * Maximum percent during deployment
   */
  maxHealthyPercent: number;

  /**
   * Number of cpu units used by the task
   */
  cpu: number;

  /**
   * Memory limit in MiB for the task
   */
  memoryLimitMiB: number;

  /**
   * Whether to deploy the on-demand tinyproxy task definition.
   * Intended for development and acceptance environments only.
   */
  proxyEnabled: boolean;

  /**
   * Whether to deploy the Grafana observability stack (Grafana, Loki, Alloy
   * and their load balancer). Intended for the development environment only.
   */
  grafanaEnabled: boolean;

  /**
   * Keycloak OAuth client ID for Grafana login. Required when grafanaEnabled.
   */
  grafanaOAuthClientId?: string;

  /**
   * Keycloak domain for Grafana login, e.g. auth.example.com. Required when grafanaEnabled.
   */
  grafanaOAuthProviderDomain?: string;

  /**
   * Keycloak realm for Grafana login. Required when grafanaEnabled.
   */
  grafanaOAuthRealm?: string;

  /**
   * Secrets Manager secret with the SES SMTP credentials Grafana mails alerts
   * with, created by aws-ses-management. Required when grafanaEnabled.
   */
  grafanaSmtpSecretName?: string;

  /**
   * Host instance type for the Amazon MQ broker.
   *
   * mq.t3.micro is burstable and documented by AWS as dev/test only.
   * mq.m5.large is the smallest non-burstable option.
   */
  mqHostInstanceType: string;

  /**
   * Container image pins, set per branch so an image upgrade can be rolled
   * out on development and acceptance without blocking other releases.
   */
  containerImages: ContainerImages;

  /**
   * The CN a client certificate must have for nginx to forward a request to
   * Mule. The ALB only checks that the certificate chains to its truststore.
   * Leave unset to accept any CN.
   */
  clientCertificateCommonName?: string;
}

export interface ContainerImages {
  /**
   * Tag (commit hash) of the Mule runtime image in the mule-docker-image ECR repository
   */
  muleImageHash: string;
  grafanaImage: string;
  lokiImage: string;
  alloyImage: string;
  nginxImage: string;
  trivyImage: string;
}

const configurations: Configuration[] = [
  {
    branchName: 'development',
    buildEnvironment: Statics.buildEnvironment,
    deploymentEnvironment: Statics.developmentEnvironment,
    criticality: new Criticality('low'),
    taskCount: 1,
    minHealthyPercent: 0,
    maxHealthyPercent: 100,
    cpu: 2048,
    memoryLimitMiB: 16384,
    proxyEnabled: true,
    grafanaEnabled: true,
    grafanaOAuthClientId: 'grafana',
    grafanaOAuthProviderDomain: 'keycloak.mijn-services-dev.csp-nijmegen.nl',
    grafanaOAuthRealm: 'grafana-mule-dev',
    grafanaSmtpSecretName: '/ses/smtp-credentials/mule-infra-dev',
    mqHostInstanceType: 'mq.t3.micro',
    containerImages: {
      muleImageHash: 'd80489b48bacaeab6857bba2b2c920c80d896777',
      grafanaImage: 'grafana/grafana:13.3.0',
      lokiImage: 'grafana/loki:3.7.11',
      alloyImage: 'grafana/alloy:v1.21.3',
      nginxImage: 'nginx/nginx-unprivileged:1.31.9-alpine',
      trivyImage: 'aquasec/trivy:0.76.2',
    },
    cnames: {
      '_D1D3DA83D42898AF7DCC082754D0677D.data': '2DFCA4BBF3A2E3E9309B552F57876D8C.9633141E74B7095EB9444AD755627AFF.sectigo.com', //cert for on-prem layer7 auth (dev)
    },
  },
  {
    branchName: 'acceptance',
    buildEnvironment: Statics.buildEnvironment,
    deploymentEnvironment: Statics.acceptanceEnvironment,
    criticality: new Criticality('medium'),
    taskCount: 1,
    minHealthyPercent: 0,
    maxHealthyPercent: 100,
    cpu: 2048,
    memoryLimitMiB: 16384,
    proxyEnabled: true,
    grafanaEnabled: true,
    grafanaOAuthClientId: 'grafana',
    grafanaOAuthProviderDomain: 'keycloak.mijn-services-accp.csp-nijmegen.nl',
    grafanaOAuthRealm: 'grafana-mule-accp',
    grafanaSmtpSecretName: '/ses/smtp-credentials/mule-infra-accp',
    mqHostInstanceType: 'mq.t3.micro',
    containerImages: {
      muleImageHash: 'd80489b48bacaeab6857bba2b2c920c80d896777',
      grafanaImage: 'grafana/grafana:13.3.0',
      lokiImage: 'grafana/loki:3.7.9',
      alloyImage: 'grafana/alloy:v1.21.3',
      nginxImage: 'nginx/nginx-unprivileged:1.31.9-alpine',
      trivyImage: 'aquasec/trivy:0.76.2',
    },
    clientCertificateCommonName: 'data-test.nijmegen.nl',
    cnames: {
      '_0B09FEE32BBC128264F775BF32511736.data': '447C490326AFABB4B06FAF37F45BA0E1.115767F454ECB8FACEE90B42FADF56A6.sectigo.com', //cert for on-prem layer7 auth (accp)
    },
  },
  {
    branchName: 'main',
    buildEnvironment: Statics.buildEnvironment,
    deploymentEnvironment: Statics.productionEnvironment,
    criticality: new Criticality('high'),
    taskCount: 2,
    minHealthyPercent: 0,
    maxHealthyPercent: 100,
    cpu: 2048,
    memoryLimitMiB: 16384,
    proxyEnabled: false,
    grafanaEnabled: true,
    grafanaOAuthClientId: 'grafana',
    grafanaOAuthProviderDomain: 'keycloak.mijn-services-prod.csp-nijmegen.nl',
    grafanaOAuthRealm: 'grafana-mule-prod',
    grafanaSmtpSecretName: '/ses/smtp-credentials/mule-infra-prod',
    mqHostInstanceType: 'mq.m5.large',
    containerImages: {
      muleImageHash: 'd80489b48bacaeab6857bba2b2c920c80d896777',
      grafanaImage: 'grafana/grafana:13.3.0',
      lokiImage: 'grafana/loki:3.7.9',
      alloyImage: 'grafana/alloy:v1.21.3',
      nginxImage: 'nginx/nginx-unprivileged:1.31.9-alpine',
      trivyImage: 'aquasec/trivy:0.76.2',
    },
    clientCertificateCommonName: 'data.nijmegen.nl',
    cnames: {
      '_1DC27ABD6F2109D11C591AC526AF32E6.data': '4EE21CC4381A02B97A207FBD9D8829E5.6D9C8F9FE4391645761530BE296B0498.sectigo.com', //cert for on-prem layer7 auth (prod)
    },
  },
];

/**
 * Retrieve a configuration object by passing a branch string
 *
 * **NB**: This retrieves the subobject with key `branchName`, not
 * the subobject containing the `branchName` as the value of the `branch` key
 *
 * @param branchName the branch for which to retrieve the environment
 * @returns the configuration object for this branch
 */
export function getConfiguration(branchName: string): Configuration {
  const config = configurations.find((configuration) => configuration.branchName == branchName);
  if (!config) {
    throw Error(`No configuration found for branch name ${branchName}`);
  }
  return config;
}

/**
 * Based on the environment find the branch to build.
 * Options are in decreasing priority:
 * 1. BRANCH_NAME (set in AWS builds)
 * 2. GITHUB_BASE_REF (set in github PR workflow executions)
 * 3. defaultBranchToBuild that is provided as a parameter
 */
export function getBranchToBuild(defaultBranchToBuild: string) {

  const branchOptions = configurations.map(config => config.branchName);
  const githubBaseBranchName = process.env.GITHUB_BASE_REF;
  const environmentBranchName = process.env.BRANCH_NAME;

  // Low priority keep branch undefined
  let build = defaultBranchToBuild;

  // Midium priority branch name is set by github and is a valid option
  if (githubBaseBranchName && branchOptions.includes(githubBaseBranchName)) {
    build = githubBaseBranchName;
  }

  // High priority if BRANCH_NAME env variable is set use it
  build = environmentBranchName ?? build;

  return build;
}
