# AWS CDK Infrastructure

This project contains the AWS Cloud Development Kit (CDK) infrastructure code. It provisions and manages all AWS resources required to run the Core and API services.

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Stacks](#stacks)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Deployment](#deployment)
- [CI/CD Pipeline](#cicd-pipeline)
- [Project Structure](#project-structure)
- [Useful Commands](#useful-commands)

## 🏗️ Overview

This CDK application deploys a complete AWS infrastructure, including:

- **Networking**: VPCs with public and private subnets across multiple availability zones
- **Container Registry**: ECR repositories for Docker images
- **Container Orchestration**: ECS Fargate services for running containerized applications
- **Load Balancing**: Application Load Balancers with HTTPS support
- **SSL/TLS Certificates**: ACM certificates for secure communication
- **Storage**: S3 buckets for deployments and assets

## 🏛️ Architecture

```
                                    ┌─────────────────────────────────────┐
                                    │           Route 53 DNS              │
                                    │         your-domain.com             │
                                    └─────────────────┬───────────────────┘
                                                      │
                         ┌────────────────────────────┼────────────────────────────┐
                         │                            │                            │
                         ▼                            ▼                            ▼
                  ┌──────────────┐            ┌──────────────┐            ┌──────────────┐
                  │  ai.your-    │            │  api.your-   │            │ portal/app   │
                  │  domain.com  │            │  domain.com  │            │ .your-dom... │
                  └──────┬───────┘            └──────┬───────┘            └──────────────┘
                         │                           │
                         ▼                           ▼
              ┌─────────────────────┐    ┌─────────────────────┐
              │   ALB (Core)        │    │   ALB (API)         │
              │   HTTPS:443         │    │   HTTPS:443         │
              └─────────┬───────────┘    └─────────┬───────────┘
                        │                          │
                        ▼                          ▼
              ┌─────────────────────┐    ┌─────────────────────┐
              │   ECS Fargate       │    │   ECS Fargate       │
              │   (Core)            │    │   (API)             │
              │   - 256 CPU         │    │   - 256 CPU         │
              │   - 512 MB Memory   │    │   - 512 MB Memory   │
              └─────────┬───────────┘    └─────────┬───────────┘
                        │                          │
                        ▼                          ▼
              ┌─────────────────────┐    ┌─────────────────────┐
              │   VPC: core         │    │   VPC: api          │
              │   CIDR: 10.0.0.0/16 │    │   CIDR: 10.0.1.0/16 │
              │   - Public Subnet   │    │   - Private Subnet  │
              │   - Private Subnet  │    │                     │
              └─────────────────────┘    └─────────────────────┘
                        │                          │
                        └──────────┬───────────────┘
                                   ▼
                         ┌─────────────────────┐
                         │   MongoDB Atlas     │
                         │   (External)        │
                         └─────────────────────┘
```

## 📦 Stacks

This project deploys the following CloudFormation stacks:

| Stack Name | Description |
|------------|-------------|
| `Certificate-Stack` | Creates ACM SSL/TLS certificates for subdomains (ai, portal, api, app) |
| `S3-Stack` | Creates S3 buckets for API and Core deployments |
| `VPC-Stack` | Creates VPCs with subnets for Core and API |
| `ECR-Stack` | Creates ECR repositories for Docker images |
| `CORE-ECS-Stack` | Deploys ECS Fargate service for Core |
| `API-ECS-Stack` | Deploys ECS Fargate service for API |
| `ALB-Stack` | Creates Application Load Balancers with HTTPS listeners |

## ✅ Prerequisites

Before you begin, ensure you have the following installed:

- [Node.js](https://nodejs.org/) (v20 or later)
- [AWS CLI](https://aws.amazon.com/cli/) (configured with appropriate credentials)
- [AWS CDK CLI](https://docs.aws.amazon.com/cdk/latest/guide/cli.html) (v2.130.0 or later)
- [Docker](https://www.docker.com/) (for building container images)

## 🚀 Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/SarahWanjiru/cdk.git
   cd cdk
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Build the project**

   ```bash
   npm run build
   ```

## ⚙️ Configuration

### AWS Credentials

Ensure your AWS credentials are configured:

```bash
aws configure
```

Or set environment variables:

```bash
export AWS_ACCESS_KEY_ID=your_access_key
export AWS_SECRET_ACCESS_KEY=your_secret_key
export AWS_REGION=your_region
```

### MongoDB Configuration

The application requires MongoDB connection details passed as CDK context variables:

| Context Variable | Description |
|-----------------|-------------|
| `mongodb_host` | MongoDB host address |
| `mongodb_port` | MongoDB port number |
| `mongodb_username` | MongoDB username |
| `mongodb_password` | MongoDB password |
| `mongodb_database` | MongoDB database name |

## 🚢 Deployment

### Bootstrap CDK (First time only)

```bash
npx cdk bootstrap aws://ACCOUNT_ID/REGION
```

### Deploy All Stacks

```bash
npx cdk deploy --all \
  -c mongodb_host="your-mongodb-host" \
  -c mongodb_port="27017" \
  -c mongodb_username="your-username" \
  -c mongodb_password="your-password" \
  -c mongodb_database="your-database"
```

### Deploy Specific Stack

```bash
npx cdk deploy VPC-Stack
```

### Preview Changes

```bash
npx cdk diff
```

### Synthesize CloudFormation Template

```bash
npx cdk synth
```

## 🔄 CI/CD Pipeline

This project includes a GitHub Actions workflow for automated deployments.

### Workflow Triggers

- Push to `main` branch
- Manual workflow dispatch
- After successful PR validation workflow

### Required GitHub Secrets

Configure these secrets in your GitHub repository settings:

| Secret | Description |
|--------|-------------|
| `AWS_ACCESS_KEY_ID` | AWS access key ID |
| `AWS_SECRET_ACCESS_KEY` | AWS secret access key |
| `AWS_REGION` | AWS region (e.g., `us-east-1`) |
| `AWS_ACCOUNT_ID` | AWS account ID |
| `MONGODB_HOST` | MongoDB host address |
| `MONGODB_PORT` | MongoDB port |
| `MONGODB_USERNAME` | MongoDB username |
| `MONGODB_PASSWORD` | MongoDB password |
| `MONGODB_DATABASE` | MongoDB database name |

## 📁 Project Structure

```
aws-cdk-infrastructure/
├── bin/
│   └── app.ts               # CDK app entry point
├── lib/
│   ├── alb-stack.ts         # Application Load Balancer stack
│   ├── api-ecs-stack.ts     # API ECS Fargate stack
│   ├── core-ecs-stack.ts    # Core ECS Fargate stack
│   ├── dns-stack.ts         # DNS/Certificate stack
│   ├── ecr-stack.ts         # ECR repository stack
│   ├── s3-stack.ts          # S3 bucket stack
│   └── vpc-stack.ts         # VPC and networking stack
├── test/
│   └── app.test.ts          # Unit tests
├── .github/
│   └── workflows/
│       └── deploy.yml       # GitHub Actions deployment workflow
├── cdk.json                 # CDK configuration
├── package.json             # Node.js dependencies
├── tsconfig.json            # TypeScript configuration
└── README.md                # This file
```

## 🛠️ Useful Commands

| Command | Description |
|---------|-------------|
| `npm run build` | Compile TypeScript to JavaScript |
| `npm run watch` | Watch for changes and compile |
| `npm run test` | Run Jest unit tests |
| `npx cdk deploy` | Deploy stack(s) to AWS |
| `npx cdk diff` | Compare deployed stack with current state |
| `npx cdk synth` | Synthesize CloudFormation template |
| `npx cdk destroy` | Destroy deployed stacks |
| `npx cdk list` | List all stacks in the app |

## 🌐 Domain Configuration

The infrastructure creates SSL certificates for the following subdomains (configure your domain in `bin/app.ts`):

| Subdomain | Purpose |
|-----------|---------|
| `ai.<your-domain>` | AI/Core services |
| `api.<your-domain>` | API services |
| `portal.<your-domain>` | Portal application |
| `app.<your-domain>` | Main application |

## 📄 License

This project is proprietary software.

## 👥 Contributors

- Sarah Wanjiru

---

For more information about AWS CDK, visit the [AWS CDK Documentation](https://docs.aws.amazon.com/cdk/latest/guide/home.html).
