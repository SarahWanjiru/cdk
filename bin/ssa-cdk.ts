#!/usr/bin/env node
import "source-map-support/register";

import { App } from "aws-cdk-lib";
import { SSANetworkStack } from "../lib/ssa-network-stack";
import { SSAECRStack } from "../lib/ssa-ecr-stack";
import { SSAECSStack } from "../lib/ssa-ecs-stack";

// Create an instance of the app.
const app = new App();

// Save the environment variables.
const env = {
  account: process.env.CDK_DEFAULT_ACCOUNT || "340752797286",
  region: process.env.CDK_DEFAULT_REGION || "af-south-1",
};

// Create the networking stack.
const { vpc } = new SSANetworkStack(app, "SSA-Network-Stack", { env });

// Create the ECR repository stack
new SSAECRStack(app, "SSA-ECR-Stack", { env });

// Create the Elastic Container Service stack.
new SSAECSStack(app, "SSA-ECS-Stack", {
  env,
  vpc,
  image:
    process.env.ECR_REPO_URI ||
    `${env.account}.dkr.ecr.${env.region}.amazonaws.com/ssa-core:latest`,
});
