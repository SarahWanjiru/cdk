import { Stack, StackProps } from "aws-cdk-lib";
import { Construct } from "constructs";
import {
  Certificate,
  CertificateValidation,
} from "aws-cdk-lib/aws-certificatemanager";

interface CertificateStackProps extends StackProps {
  domain: string;
  subdomains: string[];
}

export class SSACertificateStack extends Stack {
  public certificates: Record<string, Certificate> = {};

  constructor(scope: Construct, id: string, props: CertificateStackProps) {
    super(scope, id, props);

    // Create an SSL certificate with email validation;
    // (since we're using CloudFlare) for each subdomain.
    props.subdomains.forEach((subdomain) => {
      this.certificates = {
        ...this.certificates,
        [subdomain]: new Certificate(
          this,
          `SSA-${subdomain.toUpperCase()}-Certificate`,
          {
            certificateName: `ssa-${subdomain}-subdomain-certificate`,
            domainName: `${subdomain}.${props.domain}`,
            validation: CertificateValidation.fromEmail(),
          }
        ),
      };
    });
  }
}
