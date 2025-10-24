import { Stack, StackProps } from "aws-cdk-lib";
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
  public readonly taskDefinition: TaskDefinition;
  public readonly cluster: Cluster;
  public readonly service: FargateService;

  constructor(scope: Construct, id: string, props: ECSStackProps) {
    super(scope, id, props);

    // Create a Fargate task definition
    this.taskDefinition = new FargateTaskDefinition(
      this,
      `ssa-core-task-definition`,
      {
        family: `ssa-core-task-definition`,
        cpu: 256,
        memoryLimitMiB: 512,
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

    // Add container to the task definition
    const container = this.taskDefinition.addContainer(
      `ssa-core-fargate-container`,
      {
        containerName: `ssa-core-fargate-container`,
        image: ContainerImage.fromEcrRepository(props.repository, "latest"),
        memoryLimitMiB: 512,
        environment: {
          MONGODB_HOST: this.node.tryGetContext("mongodb_host") as string,
          MONGODB_PORT: this.node.tryGetContext("mongodb_port") as string,
          MONGODB_USERNAME: this.node.tryGetContext(
            "mongodb_username"
          ) as string,
          MONGODB_PASSWORD: this.node.tryGetContext(
            "mongodb_password"
          ) as string,
          MONGODB_DATABASE: this.node.tryGetContext(
            "mongodb_database"
          ) as string,
        },
        logging: LogDrivers.awsLogs({
          logRetention: RetentionDays.TWO_WEEKS,
          streamPrefix: `ssa-core-fargate-container`,
        }),
      }
    );

    // FastAPI typically uses port 8000
    container.addPortMappings({
      containerPort: 8000,
      hostPort: 8000,
      protocol: Protocol.TCP,
    });

    // Create an ECS cluster
    this.cluster = new Cluster(this, `ssa-core-ecs-cluster`, {
      vpc: props.vpc,
      clusterName: `ssa-core-cluster`,
      containerInsights: true,
    });

    // Create a Fargate service
    this.service = new FargateService(this, `ssa-api-ecs-service`, {
      serviceName: `ssa-api-service`,
      cluster: this.cluster,
      taskDefinition: this.taskDefinition,
      desiredCount: 1,
      assignPublicIp: true,
      circuitBreaker: { enable: true, rollback: true },
    });
  }
}
