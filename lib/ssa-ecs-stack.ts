import { Stack, StackProps, Duration } from "aws-cdk-lib";
import { Construct } from "constructs";
import {
  Cluster,
  TaskDefinition,
  FargateTaskDefinition,
  FargateService,
  ContainerImage,
  LogDrivers,
  Protocol,
} from "aws-cdk-lib/aws-ecs";
import { PolicyStatement, Effect } from "aws-cdk-lib/aws-iam";
import { Repository } from "aws-cdk-lib/aws-ecr";
import { Vpc } from "aws-cdk-lib/aws-ec2";
import { RetentionDays } from "aws-cdk-lib/aws-logs";

interface ECSStackProps extends StackProps {
  vpc: Vpc;
  repository: Repository;
}

export class SSAECSStack extends Stack {
  public readonly cluster: Cluster;
  public readonly taskDefinition: TaskDefinition;
  public readonly service: FargateService;

  constructor(scope: Construct, id: string, props: ECSStackProps) {
    super(scope, id, props);

    // Create a Fargate task definition
    this.taskDefinition = new FargateTaskDefinition(
      this,
      "SSA-ECS-TaskDefinition",
      {
        memoryLimitMiB: 512,
        cpu: 256,
      }
    );

    // Add ECR permissions to the task execution role
    this.taskDefinition.addToExecutionRolePolicy(
      new PolicyStatement({
        effect: Effect.ALLOW,
        actions: [
          "ssm:GetParameters",
          "ssm:GetParameter",
          "ecr:GetAuthorizationToken",
          "ecr:BatchCheckLayerAvailability",
          "ecr:GetDownloadUrlForLayer",
          "ecr:BatchGetImage",
        ],
        resources: ["*"],
      })
    );

    // Create an ECS cluster
    this.cluster = new Cluster(this, "SSA-ECS-Cluster", {
      vpc: props.vpc,
      clusterName: "ssa-core-cluster",
    });

    // Add container to the task definition
    const container = this.taskDefinition.addContainer(
      "SSA-Fargate-Container",
      {
        containerName: "ssa-core-container",
        image: ContainerImage.fromEcrRepository(props.repository, "latest"),
        memoryLimitMiB: 512,
        // Environment variables from CDK context or environment variables
        environment: {
          MONGODB_HOST: this.node.tryGetContext("mongodb_host"),
          MONGODB_PORT: this.node.tryGetContext("mongodb_port"),
          MONGODB_USERNAME: this.node.tryGetContext("mongodb_username"),
          MONGODB_PASSWORD: this.node.tryGetContext("mongodb_password"),
          MONGODB_DATABASE: this.node.tryGetContext("mongodb_database"),
        },
        logging: LogDrivers.awsLogs({
          streamPrefix: "ssa-core-fargate",
          logRetention: RetentionDays.ONE_WEEK,
        }),
        healthCheck: {
          command: ["CMD-SHELL", "curl -f http://localhost:8000 || exit 1"],
          interval: Duration.seconds(30),
          timeout: Duration.seconds(5),
          retries: 3,
          startPeriod: Duration.seconds(10),
        },
      }
    );

    // FastAPI typically uses port 8000
    container.addPortMappings({
      containerPort: 8000,
      hostPort: 8000,
      protocol: Protocol.TCP,
    });

    // Create a Fargate service
    this.service = new FargateService(this, "SSA-ECS-Service", {
      cluster: this.cluster,
      taskDefinition: this.taskDefinition,
      desiredCount: 1,
      assignPublicIp: true,
      serviceName: "ssa-core-service",
    });
  }
}
