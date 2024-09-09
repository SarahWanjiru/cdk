import { Stack, StackProps } from "aws-cdk-lib";
import {
  Certificate,
  CertificateValidation,
} from "aws-cdk-lib/aws-certificatemanager";
import { SubnetType, Vpc } from "aws-cdk-lib/aws-ec2";
import { HostedZone } from "aws-cdk-lib/aws-route53";
import { Construct } from "constructs";

interface NetworkStackProps extends StackProps {
  domainName: string;
  subdomains: string[];
}

export class SSANetworkStack extends Stack {
  public readonly vpc: Vpc;
  public readonly hostedZone: HostedZone;
  public readonly certificate: Certificate;

  constructor(scope: Construct, id: string, props: NetworkStackProps) {
    super(scope, id, props);

    // Create VPC
    this.vpc = new Vpc(this, "SSAVPC", {
      maxAzs: 3,
      subnetConfiguration: [
        {
          name: "public",
          subnetType: SubnetType.PUBLIC,
          cidrMask: 24,
        },
        {
          name: "private",
          subnetType: SubnetType.PRIVATE_ISOLATED,
          cidrMask: 24,
        },
      ],
    });

    // Import or create Hosted Zone
    this.hostedZone = new HostedZone(this, "SSAHostedZone", {
      zoneName: props.domainName,
    });

    // Create SSL Certificate
    this.certificate = new Certificate(this, "SSACertificate", {
      domainName: props.domainName,
      validation: CertificateValidation.fromDns(this.hostedZone),
      subjectAlternativeNames: props.subdomains.map(
        (sub) => `${sub}.${props.domainName}`
      ),
    });
  }
}
