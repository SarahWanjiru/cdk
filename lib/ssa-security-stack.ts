import { Stack, StackProps } from "aws-cdk-lib";
import { Peer, Port, SecurityGroup, Vpc } from "aws-cdk-lib/aws-ec2";
import { Construct } from "constructs";

interface SecurityStackProps extends StackProps {
  vpc: Vpc;
}

export class SSASecurityStack extends Stack {
  public readonly publicSecurityGroup: SecurityGroup;
  public readonly privateSecurityGroup: SecurityGroup;

  constructor(scope: Construct, id: string, props: SecurityStackProps) {
    super(scope, id, props);

    // Create the public security group and rules.
    this.publicSecurityGroup = new SecurityGroup(this, "PublicSecurityGroup", {
      vpc: props.vpc,
      allowAllOutbound: true,
    });
    this.publicSecurityGroup.addIngressRule(
      Peer.anyIpv4(),
      Port.tcp(80),
      "Allow HTTP traffic from anywhere"
    );
    this.publicSecurityGroup.addIngressRule(
      Peer.anyIpv4(),
      Port.tcp(443),
      "Allow HTTPS traffic from anywhere"
    );
    this.publicSecurityGroup.addIngressRule(
      Peer.anyIpv4(),
      Port.tcp(22),
      "Allow SSH traffic from anywhere"
    );

    // Create the private security group and rules.
    this.privateSecurityGroup = new SecurityGroup(
      this,
      "PrivateSecurityGroup",
      { vpc: props.vpc, allowAllOutbound: true }
    );
    this.privateSecurityGroup.addIngressRule(
      Peer.ipv4(props.vpc.vpcCidrBlock),
      Port.tcp(8080),
      "Allow API traffic from the pub"
    );
    this.privateSecurityGroup.addIngressRule(
      Peer.anyIpv4(),
      Port.tcp(22),
      "Allow SSH traffic from anywhere"
    );
  }
}
