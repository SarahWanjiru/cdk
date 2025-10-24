import { Construct } from "constructs";
import { CfnOutput, Duration, Stack, StackProps } from "aws-cdk-lib";
import { Peer, Port, SecurityGroup, Vpc } from "aws-cdk-lib/aws-ec2";
import {
  ApplicationLoadBalancer,
  ApplicationProtocol,
  IApplicationLoadBalancerTarget,
  ListenerAction,
} from "aws-cdk-lib/aws-elasticloadbalancingv2";
import { Certificate } from "aws-cdk-lib/aws-certificatemanager";

interface ALBStackProps extends StackProps {
  targets: {
    name: string;
    vpc: Vpc;
    certificate: Certificate;
    service: IApplicationLoadBalancerTarget;
  }[];
}

export class SSAALBStack extends Stack {
  constructor(scope: Construct, id: string, props: ALBStackProps) {
    super(scope, id, props);

    // For each target, create a security group, load balancer, and listener
    props.targets.forEach(({ name, vpc, certificate, service }) => {
      // Create a security group for the load balancer
      const albSecurityGroup = new SecurityGroup(this, `${name}-alb-sg`, {
        vpc,
        description: "Security group for the application load balancer",
        allowAllOutbound: true,
      });

      // Allow HTTP traffic from anywhere
      albSecurityGroup.addIngressRule(
        Peer.anyIpv4(),
        Port.tcp(80),
        "Allow HTTP traffic from anywhere"
      );

      // Allow HTTPS traffic from anywhere
      albSecurityGroup.addIngressRule(
        Peer.anyIpv4(),
        Port.tcp(443),
        "Allow HTTPS traffic from anywhere"
      );

      // Create the load balancer
      const loadBalancer = new ApplicationLoadBalancer(this, `${name}-alb`, {
        vpc,
        internetFacing: true,
        securityGroup: albSecurityGroup,
      });

      // Add an HTTP listener that redirects to HTTPS
      const httpListener = loadBalancer.addListener(
        `${name}-alb-http-listener`,
        {
          port: 80,
          protocol: ApplicationProtocol.HTTP,
          open: true,
        }
      );

      // Configure HTTP to redirect to HTTPS
      httpListener.addAction("Redirect to HTTPS", {
        action: ListenerAction.redirect({
          port: "443",
          protocol: ApplicationProtocol.HTTPS,
          permanent: true,
        }),
      });

      // Add a HTTPS listener
      const httpsListener = loadBalancer.addListener(
        `${name}-alb-https-listener`, // Fixed unique ID
        {
          port: 443,
          protocol: ApplicationProtocol.HTTPS,
          certificates: [certificate],
          open: true,
        }
      );

      // Only add targets to the HTTPS listener
      httpsListener.addTargets(`${name}-alb-https-target`, {
        port: 8000,
        targets: [service],
        healthCheck: {
          path: "/",
          interval: Duration.seconds(30),
          timeout: Duration.seconds(5),
        },
      });

      // Output the load balancer URL
      new CfnOutput(this, `${name}-alb-url`, {
        value: loadBalancer.loadBalancerDnsName,
        description: `ALB DNS name to use as CNAME target in CloudFlare for ${name} endpoint`,
        exportName: `ssa-${name}-endpoint`,
      });
    });
  }
}
