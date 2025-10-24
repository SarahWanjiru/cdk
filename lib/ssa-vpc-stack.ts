import { Stack, StackProps } from "aws-cdk-lib";
import { SubnetType, Vpc } from "aws-cdk-lib/aws-ec2";
import { Construct } from "constructs";

interface VPCStackProps extends StackProps {
  configurations: {
    name: string;
    cidr: string; // 10.0.0.0/16
    maxAzs?: number;
    subnets: {
      name: string; // "PublicComputeSubnet",
      subnetType: SubnetType; // SubnetType.PUBLIC,
      cidrMask: number; // 24
    }[];
  }[];
}

export class SSAVPCStack extends Stack {
  public readonly vpcs: Record<string, Vpc>;

  constructor(scope: Construct, id: string, props: VPCStackProps) {
    super(scope, id, props);

    // Create VPCs.
    props.configurations.forEach(({ name, cidr, maxAzs, subnets }) => {
      this.vpcs[name] = new Vpc(this, name, {
        cidr,
        maxAzs: maxAzs ?? 2,
        subnetConfiguration: subnets,
      });
    });
  }
}
