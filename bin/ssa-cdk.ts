#!/usr/bin/env node
import "source-map-support/register";
import { App } from "aws-cdk-lib";

import { SSACertificateStack } from "../lib/ssa-certificate-stack";
import { SSAS3Stack } from "../lib/ssa-s3-stack";
import { SSAVPCStack } from "../lib/ssa-vpc-stack";
import { SSAECRStack } from "../lib/ssa-ecr-stack";
import { SSAECSStack } from "../lib/ssa-ecs-stack";
import { SSAALBStack } from "../lib/ssa-alb-stack";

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
  subdomains: ["ai", "portal", "api", "app"],
});

// Create the S3 bucket stack.
new SSAS3Stack(app, "SSA-S3-Stack", { env, buckets: ["ssa-api-deployments"] });

// Create the VPC stack.
const { vpc } = new SSAVPCStack(app, "SSA-VPC-Stack", { env });

// Create the ECR repository stack
const { repository } = new SSAECRStack(app, "SSA-ECR-Stack", { env });

// Create the Elastic Container Service stack.
const { service: ssaCoreService } = new SSAECSStack(app, "SSA-ECS-Stack", {
  env,
  vpc,
  repository,
});

// Create the Application Load Balancer stack.
new SSAALBStack(app, "SSA-ALB-Stack", {
  env,
  vpc,
  targets: [
    { name: "core", certificate: certificates["ai"], service: ssaCoreService },
  ],
});
