#!/usr/bin/env node
import { App } from "aws-cdk-lib";
import "source-map-support/register";
import { SSANetworkStack } from "../lib/ssa-network-stack";
import { SSADatabaseStack } from "../lib/ssa-database-stack";
import { SSACacheStack } from "../lib/ssa-cache-stack";
import { SSACICDStack } from "../lib/ssa-cicd-stack";
import { SSASecurityStack } from "../lib/ssa-security-stack";
import { SSAComputeStack } from "../lib/ssa-compute-stack";

// Create an instance of the app.
const app = new App();

// Save the environment variables.
const env = {
  account: process.env.CDK_DEFAULT_ACCOUNT,
  region: process.env.CDK_DEFAULT_REGION,
};

// Create the networking stack.
const { vpc } = new SSANetworkStack(app, "SSA-Network-Stack", {
  domainName: "somasiriafrika.tech",
  subdomains: ["ai", "portal", "app", "safeguarding"],
  env,
});

// Create the security (roles and permissions) stack.
const { roles } = new SSASecurityStack(app, "SSA-Security-Stack");

// Create the database stack.
new SSADatabaseStack(app, "SSA-Database-Stack", {
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  vpc,
  env,
});

// Create the cache stack.
new SSACacheStack(app, "SSA-Cache-Stack", { vpc, env });

// Create the cache stack.
new SSAComputeStack(app, "SSA-Compute-Stack", { vpc, roles, env });

// Create the CI/CD stack.
new SSACICDStack(app, "SSA-CICD-Stack", {
  repoOwner: "Siri-The-Brand",
  repoName: "ssa-cdk",
  branch: "main",
  awsAccountId: process.env.CDK_DEFAULT_ACCOUNT,
});
