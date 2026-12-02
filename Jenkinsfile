
pipeline {
    agent {

    label 'windows'
    
    }

    tools {
        nodejs 'NODEJS20'
    }
    
    environment {
        NODE_ENV = 'production'
        APP_NAME = 'MyApp'
    }

    parameters {
        choice(
            name: 'DEPLOY_ENV',
            choices: ['Development', 'Staging', 'Production'],
            description: 'Select the deployment environment'
        )

        booleanParam(
            name: 'RUN_TESTS',
            defaultValue: true,
            description: 'Run tests before deployment'
        )
    }

    stages {

        stage('Checkout') {
            steps {
                echo "Application Name: ${APP_NAME}"
                echo 'Getting code from GitHub'
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                echo 'Installing Node.js dependencies'

                timeout(time: 5, unit: 'MINUTES') {
                    retry(2) {
                        bat 'npm install'
                    }
                }
            }
        }
        stage('Check Node Version') {
            steps {
                bat 'node --version'
                bat 'npm --version'
            }
        }
        stage('Run Tests') {
            when {
                expression {
                    params.RUN_TESTS == true
                }
            }
            steps {
                echo 'Executing application tests'
                bat 'npm test'
            }
        }

        stage('Build') {
            steps {
                echo "Build for ${params.DEPLOY_ENV} environment"
                bat 'echo Build completed successfully'
            }
        }

        stage('Parallel Tasks') {
            parallel {

                stage('Unit Tests') {
                    steps {
                        echo 'Running Unit Tests'
                        bat 'npm test'
                    }
                }

                
                stage('Verify JWT Credential') {
                    steps {
                        withCredentials([
                            string(
                                credentialsId: 'jwt-secret',
                                variable: 'JWT_SECRET'
                            )
                        ]) {
                            bat '''
                                node -e "if(process.env.JWT_SECRET) { console.log('JWT_SECRET is available') } else { console.log('JWT_SECRET is missing'); process.exit(1) }"
                            '''
                        }
                    }
                }


                stage('Code Quality') {
                    steps {
                        echo 'Checking Code Quality'
                        bat 'echo Code Quality Check Completed'
                    }
                }

                stage('Security Scan') {
                    steps {
                        echo 'Running Security Scan'
                        bat 'echo Security Scan Completed'
                    }
                }
            }
        }

        stage('Package Application') {
            steps {
                echo 'Creating application package'

                bat 'if not exist dist mkdir dist'
                bat 'copy package.json dist\\package.json'
                bat 'copy app.js dist\\app.js'

                archiveArtifacts(
                    artifacts: 'dist/**',
                    fingerprint: true
                )
            }
        }

        stage('Production Deploy Demo') {
            when {
                expression {
                    params.DEPLOY_ENV == 'Production'
                }
            }
            steps {
                echo 'Deploying to Production environment'
            }
        }

        stage('Non-Production Deploy Demo') {
            when {
                expression {
                    params.DEPLOY_ENV != 'Production'
                }
            }
            steps {
                echo "Deploying to ${params.DEPLOY_ENV} environment"
            }
        }
    }

    post {
        success {
            echo 'Congratulations! Pipeline completed successfully.'
        }

        failure {
            echo 'Pipeline failed. Please check the error.'
        }

        always {
            echo 'Pipeline execution finished.'
        }
    }
}
