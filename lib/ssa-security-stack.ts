import { Stack, StackProps } from "aws-cdk-lib";
import { ManagedPolicy, Role, ServicePrincipal } from "aws-cdk-lib/aws-iam";
import { Construct } from "constructs";

interface SecurityStackProps extends StackProps {}

export class SSASecurityStack extends Stack {
  public readonly roles: {
    ec2: Role;
  };

  constructor(scope: Construct, id: string, props: SecurityStackProps) {
    super(scope, id, props);

    // Create IAM Role for EC2 Tasks
    this.roles.ec2 = new Role(this, "SSAEC2Role", {
      assumedBy: new ServicePrincipal("ecs-tasks.amazonaws.com"),
      managedPolicies: [
        // Least privilege recommended
        ManagedPolicy.fromAwsManagedPolicyName("AmazonRDSFullAccess"),
        ManagedPolicy.fromAwsManagedPolicyName("AmazonElastiCacheFullAccess"),
        ManagedPolicy.fromAwsManagedPolicyName("AmazonS3ReadOnlyAccess"),
      ],
    });
  }
}
