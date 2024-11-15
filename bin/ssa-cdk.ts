#!/usr/bin/env node
import { App } from "aws-cdk-lib";
import "source-map-support/register";
import { SSAComputeStack } from "../lib/ssa-compute-stack";
import { SSANetworkStack } from "../lib/ssa-network-stack";
import { SSASecurityStack } from "../lib/ssa-security-stack";

// Create an instance of the app.
const app = new App();

// Save the environment variables.
const env = {
  account: "340752797286",
  region: "af-south-1",
  // account: process.env.CDK_DEFAULT_ACCOUNT,
  // region: process.env.CDK_DEFAULT_REGION,
};

// Create the networking stack.
const { vpc } = new SSANetworkStack(app, "SSA-Network-Stack", {
  domainName: "somasiriafrika.tech",
  subdomains: ["ai", "portal", "app", "safeguarding"],
  env,
});

// Create the networking stack.
const { publicSecurityGroup, privateSecurityGroup } = new SSASecurityStack(
  app,
  "SSA-Security-Stack",
  { vpc, env }
);

// Create the EC2 instances.
new SSAComputeStack(app, "SSA-Compute-Stack", {
  vpc,
  publicSecurityGroup,
  privateSecurityGroup,
  env,
});
