// CI/CD for The DevOps Workspace
// GitHub webhook -> Jenkins -> build & test -> (S3 + CloudFront) or (Docker image -> Nginx host)
pipeline {
  agent any

  environment {
    IMAGE      = "devops-workspace"
    TAG        = "${env.GIT_COMMIT?.take(7) ?: env.BUILD_NUMBER}"
    // configure these in Jenkins (Manage Jenkins -> System -> Global properties) or as job parameters
    S3_BUCKET  = "${env.S3_BUCKET ?: ''}"
    CF_DIST_ID = "${env.CF_DIST_ID ?: ''}"
    DEPLOY_TARGET = "${env.DEPLOY_TARGET ?: 's3'}"   // 's3' or 'docker'
  }

  options {
    timestamps()
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '20'))
  }

  triggers { githubPush() }

  stages {
    stage('Install') {
      agent { docker { image 'node:20-alpine'; reuseNode true } }
      steps { sh 'npm ci --no-audit --no-fund' }
    }

    stage('Validate') {
      agent { docker { image 'node:20-alpine'; reuseNode true } }
      steps {
        sh 'npm run typecheck'
        sh 'npm audit --omit=dev --audit-level=high || true'
      }
    }

    stage('Build') {
      agent { docker { image 'node:20-alpine'; reuseNode true } }
      steps {
        sh 'npm run build'
        sh 'test -f dist/index.html'
        sh 'du -sh dist && ls -la dist/assets'
      }
    }

    stage('Deploy: S3 + CloudFront') {
      when { allOf { branch 'main'; expression { env.DEPLOY_TARGET == 's3' } } }
      steps {
        // least-privilege IAM user/role: s3:PutObject/DeleteObject/ListBucket on the bucket + cloudfront:CreateInvalidation
        withAWS(credentials: 'aws-portfolio-deploy', region: 'ap-south-1') {
          sh '''
            aws s3 sync dist/assets s3://$S3_BUCKET/assets --cache-control "public,max-age=31536000,immutable" --delete
            aws s3 sync dist s3://$S3_BUCKET --exclude "assets/*" --cache-control "no-cache" --delete
            aws cloudfront create-invalidation --distribution-id $CF_DIST_ID --paths "/index.html" "/"
          '''
        }
      }
    }

    stage('Deploy: Docker + Nginx') {
      when { allOf { branch 'main'; expression { env.DEPLOY_TARGET == 'docker' } } }
      steps {
        sh 'docker build -t $IMAGE:$TAG -t $IMAGE:latest .'
        sh '''
          docker rm -f portfolio-candidate 2>/dev/null || true
          docker run -d --name portfolio-candidate -p 8081:80 $IMAGE:$TAG
          for i in $(seq 1 10); do
            curl -fsS http://127.0.0.1:8081/healthz && break
            sleep 2
          done
          curl -fsS http://127.0.0.1:8081/ | grep -q "Swattik Chatterjee"
          docker rm -f portfolio-candidate
        '''
        // swap the live container only after the candidate passed its health check
        sh '''
          docker rm -f portfolio 2>/dev/null || true
          docker run -d --name portfolio --restart unless-stopped -p 80:80 $IMAGE:$TAG
        '''
      }
    }
  }

  post {
    success { echo "Deployed ${IMAGE}:${TAG}" }
    failure { echo 'Build failed. The previous version is still live.' }
  }
}
