import * as cdk from 'aws-cdk-lib'
import * as s3 from 'aws-cdk-lib/aws-s3'
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront'
// import * as origins from 'aws-cdk-lib/aws-cloudfront-origins'
import * as acm from 'aws-cdk-lib/aws-certificatemanager'
import * as iam from 'aws-cdk-lib/aws-iam'
import * as route53 from 'aws-cdk-lib/aws-route53'
import * as route53Targets from 'aws-cdk-lib/aws-route53-targets'

import { Construct } from 'constructs'

export class IacStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props)

    const stage = process.env.STAGE || 'dev'
    const alternativeDomainName = process.env.ALTERNATIVE_DOMAIN_NAME || ''
    const hostedZoneId = process.env.HOSTED_ZONE_ID || ''
    const hostedZoneName = process.env.HOSTED_ZONE_NAME || ''

    const s3Bucket = new s3.Bucket(this, 'LogsViewerFrontBucket' + stage, {
      versioned: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      accessControl: s3.BucketAccessControl.PRIVATE,
      autoDeleteObjects: true
    })

    const oac = new cloudfront.CfnOriginAccessControl(this, 'AOC', {
      originAccessControlConfig: {
        name: 'Logs Viewer Front Bucket OAC ' + stage,
        originAccessControlOriginType: 's3',
        signingBehavior: 'always',
        signingProtocol: 'sigv4'
      }
    })

    // Permite múltiplos domínios alternativos separados por vírgula
    let domainNames: string[] = []
    if (alternativeDomainName) {
      domainNames = alternativeDomainName
        .split(',')
        .map((d) => d.trim())
        .filter(Boolean)
    }

    const isDeployStage =
      stage === 'dev' || stage === 'homolog' || stage === 'prod'

    if (isDeployStage && (domainNames.length === 0 || !hostedZoneId || !hostedZoneName)) {
      throw new Error(
        `DOMAIN_NAME, HOSTED_ZONE_ID e HOSTED_ZONE_NAME são obrigatórios para o stage: ${stage}`
      )
    }

    const hostedZone =
      hostedZoneId && hostedZoneName
        ? route53.HostedZone.fromHostedZoneAttributes(this, 'HostedZone', {
            hostedZoneId: hostedZoneId,
            zoneName: hostedZoneName
          })
        : undefined

    let viewerCertificate =
      cloudfront.ViewerCertificate.fromCloudFrontDefaultCertificate()

    if (isDeployStage && hostedZone) {
      // certificado do CloudFront precisa estar em us-east-1 (região do deploy); validação por DNS na hosted zone
      const certificate = new acm.Certificate(
        this,
        'LogsViewerFrontCertificate-' + stage,
        {
          domainName: domainNames[0],
          subjectAlternativeNames: domainNames.slice(1),
          validation: acm.CertificateValidation.fromDns(hostedZone)
        }
      )
      viewerCertificate = cloudfront.ViewerCertificate.fromAcmCertificate(
        certificate,
        {
          securityPolicy: cloudfront.SecurityPolicyProtocol.TLS_V1_2_2021,
          aliases: domainNames
        }
      )
    }

    const cloudFrontWebDistribution = new cloudfront.CloudFrontWebDistribution(
      this,
      'CDN',
      {
        comment: 'Logs Viewer Front Distribution ' + stage,
        originConfigs: [
          {
            s3OriginSource: {
              s3BucketSource: s3Bucket
            },
            behaviors: [
              {
                isDefaultBehavior: true,
                allowedMethods: cloudfront.CloudFrontAllowedMethods.GET_HEAD,
                compress: true,
                cachedMethods:
                  cloudfront.CloudFrontAllowedCachedMethods.GET_HEAD,
                viewerProtocolPolicy:
                  cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
                minTtl: cdk.Duration.seconds(0),
                maxTtl: cdk.Duration.seconds(86400),
                defaultTtl: cdk.Duration.seconds(3600)
              }
            ]
          }
        ],
        viewerCertificate: viewerCertificate,
        errorConfigurations: [
          {
            errorCode: 403,
            responseCode: 200,
            responsePagePath: '/index.html',
            errorCachingMinTtl: 0
          }
        ]
      }
    )

    const cfnDistribution = cloudFrontWebDistribution.node
      .defaultChild as cloudfront.CfnDistribution

    cfnDistribution.addPropertyOverride(
      'DistributionConfig.Origins.0.OriginAccessControlId',
      oac.getAtt('Id')
    )

    s3Bucket.addToResourcePolicy(
      new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: ['s3:GetObject'],
        principals: [new iam.ServicePrincipal('cloudfront.amazonaws.com')],
        resources: [s3Bucket.arnForObjects('*')]
      })
    )

    if (domainNames.length > 0 && hostedZone) {
      // Criar um registro para cada domain name alternativo
      domainNames.forEach((domain, index) => {
        new route53.ARecord(this, `CloudFrontARecord-${stage}-${index}`, {
          zone: hostedZone,
          recordName: domain,
          target: route53.RecordTarget.fromAlias(
            new route53Targets.CloudFrontTarget(cloudFrontWebDistribution)
          )
        })

        // Criar também registro AAAA para IPv6
        new route53.AaaaRecord(this, `CloudFrontAAAARecord-${stage}-${index}`, {
          zone: hostedZone,
          recordName: domain,
          target: route53.RecordTarget.fromAlias(
            new route53Targets.CloudFrontTarget(cloudFrontWebDistribution)
          )
        })
      })
    } else if (domainNames.length > 0) {
      console.warn(
        'Domain names alternativos fornecidos, mas HOSTED_ZONE_ID ou HOSTED_ZONE_NAME não configurados. Registros DNS não serão criados.'
      )
    }

    new cdk.CfnOutput(this, 'LogsViewerFrontBucketName-' + stage, {
      value: s3Bucket.bucketName
    })

    new cdk.CfnOutput(this, 'LogsViewerFrontDistributionId-' + stage, {
      value: cloudFrontWebDistribution.distributionId
    })

    new cdk.CfnOutput(this, 'LogsViewerFrontDistributionDomainName-' + stage, {
      value: cloudFrontWebDistribution.distributionDomainName
    })
  }
}
