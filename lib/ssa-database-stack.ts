import { Stack, StackProps } from "aws-cdk-lib";
import {
  InstanceClass,
  InstanceSize,
  InstanceType,
  SubnetType,
  Vpc,
} from "aws-cdk-lib/aws-ec2";
import {
  DatabaseInstance,
  DatabaseInstanceEngine,
  MariaDbEngineVersion,
  MysqlEngineVersion,
} from "aws-cdk-lib/aws-rds";
import { Secret } from "aws-cdk-lib/aws-secretsmanager";
import { Construct } from "constructs";

interface DatabaseStackProps extends StackProps {
  user?: string;
  password?: string;
  vpc: Vpc;
}

export class SSADatabaseStack extends Stack {
  public readonly dbSecret: Secret;
  public readonly database: DatabaseInstance;

  constructor(scope: Construct, id: string, props: DatabaseStackProps) {
    super(scope, id, props);

    // Create a secret for the DB.
    this.dbSecret = new Secret(this, "SSADBSecret", {
      secretName: "SSADBSecret",
      generateSecretString: {
        secretStringTemplate: JSON.stringify({ username: props.user }),
        excludePunctuation: true,
        includeSpace: false,
        generateStringKey: props.password,
      },
    });

    // Create RDS instance.
    this.database = new DatabaseInstance(this, "Database", {
      engine: DatabaseInstanceEngine.mariaDb({
        version: MariaDbEngineVersion.VER_10_6,
      }),
      instanceType: InstanceType.of(
        InstanceClass.BURSTABLE2,
        InstanceSize.MICRO
      ),
      allocatedStorage: 100,
      maxAllocatedStorage: 200,
      vpc: props.vpc,
      multiAz: true,
      vpcSubnets: { subnetType: SubnetType.PRIVATE_ISOLATED },
    });
  }
}
