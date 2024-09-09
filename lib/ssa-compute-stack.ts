import { Stack, StackProps } from "aws-cdk-lib";
import {
  Instance,
  InstanceClass,
  InstanceSize,
  InstanceType,
  MachineImage,
  Vpc,
} from "aws-cdk-lib/aws-ec2";
import { Role } from "aws-cdk-lib/aws-iam";
import { Construct } from "constructs";

interface ComputeStackProps extends StackProps {
  vpc: Vpc;
  roles: Record<string, Role>;
}

export class SSAComputeStack extends Stack {
  public readonly instances: {
    ai: Instance;
    erp: Instance;
    wordpress: Instance;
  };

  constructor(scope: Construct, id: string, props: ComputeStackProps) {
    super(scope, id, props);

    this.instances.wordpress = new Instance(this, "SSAWordPressEC2Instance", {
      instanceType: InstanceType.of(
        InstanceClass.BURSTABLE2,
        InstanceSize.MICRO
      ),
      machineImage: MachineImage.latestAmazonLinux2023(),
      vpc: props.vpc,
    });

    this.instances.ai = new Instance(this, "SSAAIEC2Instance", {
      instanceType: InstanceType.of(
        InstanceClass.BURSTABLE2,
        InstanceSize.MICRO
      ),
      machineImage: MachineImage.latestAmazonLinux2023(),
      vpc: props.vpc,
    });

    this.instances.erp = new Instance(this, "SSAERPEC2Instance", {
      instanceType: InstanceType.of(
        InstanceClass.BURSTABLE2,
        InstanceSize.MICRO
      ),
      machineImage: MachineImage.latestAmazonLinux2023(),
      vpc: props.vpc,
    });
  }
}
