import { Construct } from "constructs";
import { RemovalPolicy, Stack, StackProps } from "aws-cdk-lib";
import { Bucket } from "aws-cdk-lib/aws-s3";

interface S3StackProps extends StackProps {
  buckets: string[];
}

export class SSAS3Stack extends Stack {
  public buckets: Record<string, Bucket>;

  constructor(scope: Construct, id: string, props: S3StackProps) {
    super(scope, id, props);

    props.buckets.forEach((bucketName) => {
      this.buckets = {
        ...this.buckets,
        [bucketName]: new Bucket(
          this,
          `SSA-Bucket-${bucketName.toUpperCase()}`,
          {
            bucketName,
            removalPolicy: RemovalPolicy.DESTROY,
            autoDeleteObjects: true,
          }
        ),
      };
    });
  }
}
