#!/usr/bin/env node
import { App } from "aws-cdk-lib";
import "source-map-support/register";
import { SSANetworkStack } from "../lib/ssa-network-stack";

// Create an instance of the app.
const app = new App();

// Save the environment variables.
const env = {
  account: process.env.CDK_DEFAULT_ACCOUNT,
  region: process.env.CDK_DEFAULT_REGION,
};

// Create the networking stack
const { vpc } = new SSANetworkStack(app, "SSANetworkStack", {
  domainName: "somasiriafrika.tech",
  subdomains: ["ai", "portal", "app", "safeguarding"],
  env,
});
