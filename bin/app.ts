#!/usr/bin/env node
import "source-map-support/register";
import { App } from "aws-cdk-lib";
import { SubnetType } from "aws-cdk-lib/aws-ec2";

import { DNSStack } from "../lib/dns-stack";
import { S3Stack } from "../lib/s3-stack";
import { VPCStack } from "../lib/vpc-stack";
import { ECRStack } from "../lib/ecr-stack";
import { ECSStack } from "../lib/core-ecs-stack";
import { ALBStack } from "../lib/alb-stack";

// Create an instance of the app.
const app = new App();

// Save the environment variables.
const env = {
  account: process.env.CDK_DEFAULT_ACCOUNT,
  region: process.env.CDK_DEFAULT_REGION,
};

// Create the certificate stack.
// TODO: Replace with your own domain
const { certificates } = new DNSStack(app, "Certificate-Stack", {
  env,
  domain: "example.com",
  subdomains: ["ai", "ml", "api", "app"],
});

// Create the S3 bucket stack.
new S3Stack(app, "S3-Stack", {
  env,
  bucketNames: ["api-deployments", "core-deployments"],
});

// Create the VPC stack.
const {
  vpcs: { "core": coreVpc, "api": apiVpc },
} = new VPCStack(app, "VPC-Stack", {
  env,
  configurations: [
    {
      name: "core",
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
      name: "api",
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
  repositories: { "core": coreRepo, "api": apiRepo },
} = new ECRStack(app, "ECR-Stack", {
  env,
  repositoryNames: ["core", "api"],
});

// Create the Elastic Container Service stack.
const { service: coreService } = new ECSStack(app, "CORE-ECS-Stack", {
  env,
  vpc: coreVpc,
  repository: coreRepo,
});

// Create the Elastic Container Service stack.
const { service: apiService } = new ECSStack(app, "API-ECS-Stack", {
  env,
  vpc: apiVpc,
  repository: apiRepo,
});

// Create the Application Load Balancer stack.
new ALBStack(app, "ALB-Stack", {
  env,
  targets: [
    {
      name: "core",
      vpc: coreVpc,
      certificate: certificates.ai,
      service: coreService,
    },
    {
      name: "api",
      vpc: apiVpc,
      certificate: certificates.api,
      service: apiService,
    },
  ],
});
