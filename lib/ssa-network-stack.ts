import { Stack, StackProps } from "aws-cdk-lib";
import {
  Certificate,
  CertificateValidation,
} from "aws-cdk-lib/aws-certificatemanager";
import { IpAddresses, SubnetType, Vpc } from "aws-cdk-lib/aws-ec2";
import { HostedZone } from "aws-cdk-lib/aws-route53";
import { Construct } from "constructs";

interface NetworkStackProps extends StackProps {
  domainName: string;
  subdomains: string[];
}

export class SSANetworkStack extends Stack {
  public readonly vpc: Vpc;

  constructor(scope: Construct, id: string, props: NetworkStackProps) {
    super(scope, id, props);

    // Import or create Hosted Zone
    const hostedZone = new HostedZone(this, "SSAHostedZone", {
      zoneName: props.domainName,
    });

    // Create ACM Certificate
    const certificate = new Certificate(this, "SSACertificate", {
      domainName: props.domainName,
      validation: CertificateValidation.fromDns(hostedZone),
      subjectAlternativeNames: props.subdomains.map(
        (sub) => `${sub}.${props.domainName}`
      ),
    });

    // Create VPC.
    this.vpc = new Vpc(this, "SSAVPC", {
      ipAddresses: IpAddresses.cidr("10.0.0.0/16"),
      maxAzs: 1,
      subnetConfiguration: [
        {
          cidrMask: 24,
          name: "PublicComputeSubnet",
          subnetType: SubnetType.PUBLIC,
        },
        // {
        //   cidrMask: 24,
        //   name: "PrivateComputeSubnet",
        //   subnetType: SubnetType.PRIVATE_WITH_EGRESS,
        // },
        // {
        //   cidrMask: 24,
        //   name: "PrivateResourceSubnet",
        //   subnetType: SubnetType.PRIVATE_ISOLATED,
        // },
      ],
    });

    // // Create an Application Load Balancer (ALB)
    // const alb = new ApplicationLoadBalancer(this, "SSA-ALB", {
    //   vpc: this.vpc,
    //   internetFacing: true,
    // });

    // // Add an HTTPS listener with ACM certificate
    // alb.addListener("HttpsListener", {
    //   port: 443,
    //   certificates: [certificate],
    //   defaultAction: ListenerAction.fixedResponse(200, {
    //     contentType: "text/plain",
    //     messageBody: "Hello from SSA ALB",
    //   }),
    // });
  }
}
