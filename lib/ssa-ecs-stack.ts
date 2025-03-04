import { Stack, StackProps, CfnOutput, Duration } from "aws-cdk-lib";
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
import {
  ApplicationLoadBalancer,
  ApplicationProtocol,
  ListenerCertificate,
} from "aws-cdk-lib/aws-elasticloadbalancingv2";
import { PolicyStatement, Effect } from "aws-cdk-lib/aws-iam";
import { Repository } from "aws-cdk-lib/aws-ecr";
import { Vpc, SecurityGroup, Peer, Port } from "aws-cdk-lib/aws-ec2";
import { RetentionDays } from "aws-cdk-lib/aws-logs";
import { Certificate } from "aws-cdk-lib/aws-certificatemanager";

interface ECSStackProps extends StackProps {
  vpc: Vpc;
  certificate: Certificate;
  repository: Repository;
}

export class SSAECSStack extends Stack {
  public readonly taskDefinition: TaskDefinition;
  public readonly cluster: Cluster;
  public readonly service: FargateService;
  public readonly loadBalancer: ApplicationLoadBalancer;

  constructor(scope: Construct, id: string, props: ECSStackProps) {
    super(scope, id, props);

    // Create a Fargate task definition
    this.taskDefinition = new FargateTaskDefinition(
      this,
      "SSA-Core-ECS-TaskDefinition",
      {
        family: "ssa-core-task-definition",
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
      "SSA-Core-Fargate-Container",
      {
        containerName: "ssa-core-container",
        image: ContainerImage.fromEcrRepository(props.repository, "latest"),
        memoryLimitMiB: 512,
        environment: {
          MONGODB_HOST: this.node.tryGetContext("mongodb_host"),
          MONGODB_PORT: this.node.tryGetContext("mongodb_port"),
          MONGODB_USERNAME: this.node.tryGetContext("mongodb_username"),
          MONGODB_PASSWORD: this.node.tryGetContext("mongodb_password"),
          MONGODB_DATABASE: this.node.tryGetContext("mongodb_database"),
        },
        logging: LogDrivers.awsLogs({
          streamPrefix: "ssa-core-fargate-container",
          logRetention: RetentionDays.ONE_WEEK,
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
    this.cluster = new Cluster(this, "SSA-Core-ECS-Cluster", {
      vpc: props.vpc,
      clusterName: "ssa-core-cluster",
    });

    // Create a Fargate service
    this.service = new FargateService(this, "SSA-CORE-ECS-Service", {
      serviceName: "ssa-core-service",
      cluster: this.cluster,
      taskDefinition: this.taskDefinition,
      desiredCount: 1,
      assignPublicIp: true,
      circuitBreaker: { enable: true, rollback: true },
    });

    // Create a security group for the load balancer
    const albSecurityGroup = new SecurityGroup(
      this,
      "SSA-Core-ALB-SecurityGroup",
      {
        vpc: props.vpc,
        description: "Security group for the application load balancer",
        allowAllOutbound: true,
      }
    );

    // Allow HTTP traffic from anywhere
    albSecurityGroup.addIngressRule(
      Peer.anyIpv4(),
      Port.tcp(80),
      "Allow HTTP traffic from anywhere"
    );

    // Create the load balancer
    this.loadBalancer = new ApplicationLoadBalancer(this, "SSA-Core-ALB", {
      vpc: props.vpc,
      internetFacing: true,
      securityGroup: albSecurityGroup,
    });

    // Add a listener
    const listener = this.loadBalancer.addListener(
      "SSA-Core-ALB-PublicListener",
      {
        port: 443,
        protocol: ApplicationProtocol.HTTPS,
        certificates: [
          ListenerCertificate.fromCertificateManager(props.certificate),
        ],
        open: true,
      }
    );

    // Add the service to the load balancer target group
    listener.addTargets("SSA-Core-ALB-Target", {
      port: 8000,
      targets: [this.service],
      healthCheck: {
        path: "/health",
        interval: Duration.seconds(30),
        timeout: Duration.seconds(5),
      },
    });

    // Output the load balancer URL
    new CfnOutput(this, "SSA-CORE-ALB-URL", {
      value: this.loadBalancer.loadBalancerDnsName,
      description: "ALB DNS name to use as CNAME target in CloudFlare",
      exportName: "ssa-core-endpoint",
    });
  }
}
