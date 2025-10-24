import { Construct } from "constructs";
import { RemovalPolicy, Stack, StackProps } from "aws-cdk-lib";
import { Bucket } from "aws-cdk-lib/aws-s3";

interface S3StackProps extends StackProps {
  bucketNames: string[];
}

export class SSAS3Stack extends Stack {
  public buckets: Record<string, Bucket>;

  constructor(scope: Construct, id: string, props: S3StackProps) {
    super(scope, id, props);

    props.bucketNames.forEach((bucketName) => {
      this.buckets[bucketName] = new Bucket(this, bucketName, {
        bucketName,
        removalPolicy: RemovalPolicy.DESTROY,
        autoDeleteObjects: true,
      });
    });
  }
}
