import { Stack, StackProps } from "aws-cdk-lib";
import {
  Instance,
  InstanceClass,
  InstanceSize,
  InstanceType,
  MachineImage,
  SecurityGroup,
  Vpc,
} from "aws-cdk-lib/aws-ec2";
import { Construct } from "constructs";

interface ComputeStackProps extends StackProps {
  vpc: Vpc;
  publicSecurityGroup: SecurityGroup;
  privateSecurityGroup: SecurityGroup;
}

export class SSAComputeStack extends Stack {
  constructor(scope: Construct, id: string, props: ComputeStackProps) {
    super(scope, id, props);

    new Instance(this, "AI-Instance", {
      machineImage: MachineImage.latestAmazonLinux2023(),
      instanceType: InstanceType.of(
        InstanceClass.BURSTABLE3,
        InstanceSize.MICRO
      ),
      vpc: props.vpc,
      vpcSubnets: { subnets: props.vpc.publicSubnets },
      associatePublicIpAddress: true,
      securityGroup: props.publicSecurityGroup,
    });

    // Create the ERP instance.
    new Instance(this, "ERP-Instance", {
      machineImage: MachineImage.latestAmazonLinux2023(),
      instanceType: InstanceType.of(
        InstanceClass.BURSTABLE3,
        InstanceSize.MEDIUM
      ),
      vpc: props.vpc,
      vpcSubnets: { subnets: props.vpc.publicSubnets },
      associatePublicIpAddress: true,
      securityGroup: props.publicSecurityGroup,
    });

    new Instance(this, "Web-Instance", {
      machineImage: MachineImage.latestAmazonLinux2023(),
      instanceType: InstanceType.of(
        InstanceClass.BURSTABLE3,
        InstanceSize.MICRO
      ),
      vpc: props.vpc,
      vpcSubnets: { subnets: props.vpc.publicSubnets },
      associatePublicIpAddress: true,
      securityGroup: props.publicSecurityGroup,
    });
  }
}
