import { Stack, StackProps } from "aws-cdk-lib";
import { Port, SecurityGroup, SubnetType, Vpc } from "aws-cdk-lib/aws-ec2";
import {
  CfnReplicationGroup,
  CfnSubnetGroup,
} from "aws-cdk-lib/aws-elasticache";
import { Construct } from "constructs";

interface CacheStackProps extends StackProps {
  vpc: Vpc;
  appSecurityGroup: SecurityGroup;
}

export class SSACacheStack extends Stack {
  constructor(scope: Construct, id: string, props: CacheStackProps) {
    super(scope, id, props);

    // Create ElastiCache subnet group
    const cacheSubnetGroup = new CfnSubnetGroup(this, "SSACacheSubnetGroup", {
      cacheSubnetGroupName: "ssa-redis-subnet-group",
      description: "SSA subnet group for Redis",
      subnetIds: props.vpc.selectSubnets({
        subnetType: SubnetType.PRIVATE_ISOLATED,
      }).subnetIds,
    });

    // Create ElastiCache Security Group
    const cacheSecurityGroup = new SecurityGroup(
      this,
      "SSACacheSecurityGroup",
      {
        vpc: props.vpc,
        description: "Allow access to Redis",
        allowAllOutbound: true,
      }
    );

    // Allow app security group to access Redis
    cacheSecurityGroup.addIngressRule(
      props.appSecurityGroup,
      Port.tcp(6379),
      "Allow app to access Redis"
    );

    // Create Redis cluster
    new CfnReplicationGroup(this, "SSARedisReplicationGroup", {
      replicationGroupId: "ssa-redis-replication-group",
      replicationGroupDescription: "SSA Redis replication group for caching",
      cacheNodeType: "cache.t3.micro",
      engine: "redis",
      numNodeGroups: 1,
      replicasPerNodeGroup: 1,
      automaticFailoverEnabled: true,
      cacheSubnetGroupName: cacheSubnetGroup.cacheSubnetGroupName!,
      securityGroupIds: [cacheSecurityGroup.securityGroupId],
    });
  }
}
