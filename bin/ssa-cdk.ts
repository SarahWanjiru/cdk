#!/usr/bin/env node
import "source-map-support/register";
import { App } from "aws-cdk-lib";

import { SSACertificateStack } from "lib/ssa-dns-stack";
import { SSAS3Stack } from "lib/ssa-s3-stack";
import { SSAVPCStack } from "lib/ssa-vpc-stack";
import { SSAECRStack } from "lib/ssa-ecr-stack";
import { SSAECSStack } from "lib/ssa-core-ecs-stack";
import { SSAALBStack } from "lib/ssa-alb-stack";
import { SubnetType } from "node_modules/aws-cdk-lib/aws-ec2/lib/vpc";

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
new SSAS3Stack(app, "SSA-S3-Stack", {
  env,
  bucketNames: ["ssa-api-deployments", "ssa-core-deployments"],
});

// Create the VPC stack.
const {
  vpcs: { "ssa-core": ssaCoreVpc, "ssa-api": ssaApiVpc },
} = new SSAVPCStack(app, "SSA-VPC-Stack", {
  env,
  configurations: [
    {
      name: "ssa-core",
      cidr: "10.0.0.0/16",
      maxAzs: 2,
      subnets: [
        {
          name: "PublicComputeSubnet",
          subnetType: SubnetType.PUBLIC,
          cidrMask: 24,
        },
        {
          name: "PrivateComputeSubnet",
          subnetType: SubnetType.PRIVATE_ISOLATED,
          cidrMask: 24,
        },
      ],
    },
    {
      name: "ssa-api",
      cidr: "10.0.1.0/16",
      maxAzs: 2,
      subnets: [
        {
          name: "PrivateComputeSubnet",
          subnetType: SubnetType.PRIVATE_ISOLATED,
          cidrMask: 24,
        },
      ],
    },
  ],
});

// Create the ECR repository stack
const {
  repositories: { "ssa-core": ssaCoreRepo, "ssa-api": ssaApiRepo },
} = new SSAECRStack(app, "SSA-ECR-Stack", {
  env,
  repositoryNames: ["ssa-core", "ssa-api"],
});

// Create the Elastic Container Service stack.
const { service: ssaCoreService } = new SSAECSStack(app, "SSA-CORE-ECS-Stack", {
  env,
  vpc: ssaCoreVpc,
  repository: ssaCoreRepo,
});

// Create the Elastic Container Service stack.
const { service: ssaApiService } = new SSAECSStack(app, "SSA-API-ECS-Stack", {
  env,
  vpc: ssaApiVpc,
  repository: ssaApiRepo,
});

// Create the Application Load Balancer stack.
new SSAALBStack(app, "SSA-ALB-Stack", {
  env,
  targets: [
    {
      name: "ssa-core",
      vpc: ssaCoreVpc,
      certificate: certificates.ai,
      service: ssaCoreService,
    },
    {
      name: "ssa-api",
      vpc: ssaApiVpc,
      certificate: certificates.api,
      service: ssaApiService,
    },
  ],
});
