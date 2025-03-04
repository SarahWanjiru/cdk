#!/usr/bin/env node
import "source-map-support/register";
import { App } from "aws-cdk-lib";

import { SSACertificateStack } from "../lib/ssa-certificate-stack";
import { SSANetworkStack } from "../lib/ssa-network-stack";
import { SSAECRStack } from "../lib/ssa-ecr-stack";
import { SSAECSStack } from "../lib/ssa-ecs-stack";

// Create an instance of the app.
const app = new App();

// Save the environment variables.
const env = {
  account: process.env.CDK_DEFAULT_ACCOUNT,
  region: process.env.CDK_DEFAULT_REGION,
};

// Create the certificate stack.
const { certificates } = new SSACertificateStack(app, "SSA-Certificate-Stack", {
  env,
  domain: "somasiriafrika.tech",
  subdomains: ["ai"],
});

// Create the networking stack.
const { vpc } = new SSANetworkStack(app, "SSA-Network-Stack", { env });

// Create the ECR repository stack
const { repository } = new SSAECRStack(app, "SSA-ECR-Stack", { env });

// Create the Elastic Container Service stack.
new SSAECSStack(app, "SSA-ECS-Stack", {
  env,
  vpc,
  certificate: certificates.ai,
  repository,
});
