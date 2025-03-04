import { Stack, StackProps } from "aws-cdk-lib";
import { Construct } from "constructs";
import { Repository } from "aws-cdk-lib/aws-ecr";

export class SSAECRStack extends Stack {
  public readonly repository: Repository;

  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    // Create an ECR repository
    this.repository = new Repository(this, "SSA-CORE-ECR-Repository", {
      repositoryName: "ssa-core",
      imageScanOnPush: true,
      lifecycleRules: [
        {
          maxImageCount: 2,
          description: "Only keep 2 latest images",
        },
      ],
    });
  }
}
