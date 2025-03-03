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
  image: string;
}

export class SSAECSStack extends Stack {
  public readonly cluster: Cluster;
  public readonly taskDefinition: TaskDefinition;
  public readonly service: FargateService;

  constructor(scope: Construct, id: string, props: ECSStackProps) {
    super(scope, id, props);

    // Connect to the repository
    const repository = Repository.fromRepositoryArn(
      this,
      "SSA-ECR-Repository",
      `arn:aws:ecr:${props.env?.region}:${props.env?.account}:repository/ssa-core`
    );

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
        image: ContainerImage.fromEcrRepository(repository, "latest"),
        memoryLimitMiB: 512,
        // Environment variables for FastAPI
        environment: {},
        logging: LogDrivers.awsLogs({
          streamPrefix: "ssa-core-fargate",
          logRetention: RetentionDays.ONE_WEEK,
        }),
        // FastAPI health check endpoint
        healthCheck: {
          command: [
            "CMD-SHELL",
            "curl -f http://localhost:8000/health || exit 1",
          ],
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
