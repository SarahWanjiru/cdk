import { Stack, StackProps } from "aws-cdk-lib";
import { Construct } from "constructs";
import { Repository } from "aws-cdk-lib/aws-ecr";

interface ECRStackProps extends StackProps {
  repositoryNames: string[];
}

export class SSAECRStack extends Stack {
  public readonly repositories: Record<string, Repository>;

  constructor(scope: Construct, id: string, props: ECRStackProps) {
    super(scope, id, props);

    // Create an ECR repository
    props.repositoryNames.forEach((repositoryName) => {
      this.repositories[repositoryName] = new Repository(this, repositoryName, {
        repositoryName,
        imageScanOnPush: true,
        lifecycleRules: [
          {
            maxImageCount: 2,
            description: "Only keep 2 latest images",
          },
        ],
      });
    });
  }
}
