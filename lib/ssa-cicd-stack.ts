import { SecretValue, Stack, StackProps } from "aws-cdk-lib";
import {
  BuildSpec,
  LinuxBuildImage,
  Project,
  Source,
} from "aws-cdk-lib/aws-codebuild";
import { Artifact, Pipeline } from "aws-cdk-lib/aws-codepipeline";
import {
  CodeBuildAction,
  GitHubSourceAction,
} from "aws-cdk-lib/aws-codepipeline-actions";
import { ManagedPolicy } from "aws-cdk-lib/aws-iam";
import { Construct } from "constructs";

interface CICDStackProps extends StackProps {
  repoOwner: string;
  repoName: string;
  branch: string;
  awsAccountId: string;
}

export class SSACICDStack extends Stack {
  constructor(scope: Construct, id: string, props: CICDStackProps) {
    super(scope, id, props);

    // Define artifacts
    const sourceOutput = new Artifact();
    const buildOutput = new Artifact();

    // Define CodeBuild Project
    const buildProject = new Project(this, "BuildProject", {
      source: Source.gitHub({
        owner: props.repoOwner,
        repo: props.repoName,
        webhook: true,
        webhookFilters: [
          // Trigger on push to specific branch
        ],
      }),
      environment: {
        buildImage: LinuxBuildImage.STANDARD_5_0,
        privileged: true, // Needed for Docker
      },
      buildSpec: BuildSpec.fromObject({
        version: "0.2",
        phases: {
          install: {
            commands: ["npm install -g aws-cdk", "npm install"],
          },
          build: {
            commands: ["cdk synth", "cdk deploy --require-approval never"],
          },
        },
        artifacts: {
          "base-directory": "cdk.out",
          files: ["**/*"],
        },
      }),
    });

    // Define Pipeline
    const pipeline = new Pipeline(this, "Pipeline", {
      pipelineName: "SSAPipeline",
      stages: [
        {
          stageName: "Source",
          actions: [
            new GitHubSourceAction({
              actionName: "GitHub_Source",
              owner: props.repoOwner,
              repo: props.repoName,
              branch: props.branch,
              oauthToken: SecretValue.secretsManager("github-token"),
              output: sourceOutput,
            }),
          ],
        },
        {
          stageName: "Build",
          actions: [
            new CodeBuildAction({
              actionName: "CodeBuild",
              project: buildProject,
              input: sourceOutput,
              outputs: [buildOutput],
            }),
          ],
        },
        // Add deploy stage if needed
      ],
    });

    // Assign necessary permissions to CodeBuild
    buildProject.role?.addManagedPolicy(
      ManagedPolicy.fromAwsManagedPolicyName("AdministratorAccess")
    );
  }
}
