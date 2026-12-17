# Notes API — DevOps Assignment

Simple Notes REST API (Node.js + PostgreSQL) deployed on AWS.

## Project structure

```
app/            Node.js app — server.js is the entire application
terraform/      AWS infrastructure — VPC, EC2, RDS, ALB, CloudWatch
.github/        CI/CD pipeline — test, build, deploy staging, deploy prod
docker-compose  Run everything locally with one command
```

## Run locally

```bash
docker compose up
```

```bash
curl http://localhost:3000/health
curl -X POST http://localhost:3000/notes \
  -H "Content-Type: application/json" \
  -d '{"title":"hello","body":"world"}'
curl http://localhost:3000/notes
```

## Run tests

```bash
cd app && npm install && npm test
```

## Deploy to AWS

**Step 1 — Create the S3 bucket for Terraform state (once only)**

```bash
aws s3api create-bucket --bucket 8byte-tf-state --region ap-south-1 \
  --create-bucket-configuration LocationConstraint=ap-south-1
```

**Step 2 — Deploy infrastructure**

```bash
cd terraform
terraform init
terraform apply -var="db_password=YourPassword123"
```

After apply finishes you will see:
```
app_url      = "http://notes-alb-xxxx.ap-south-1.elb.amazonaws.com"
ec2_public_ip = "13.x.x.x"
```

**Step 3 — Replace the Docker Hub username**

In `terraform/main.tf` on the `docker run` line, replace `YOUR_DOCKERHUB_USERNAME` with your actual username, then run `terraform apply` again.

**Step 4 — Push your image**

```bash
docker build -t YOUR_DOCKERHUB_USERNAME/notes-api:latest ./app
docker push YOUR_DOCKERHUB_USERNAME/notes-api:latest
```

Then SSH into the EC2 and run the container manually once to verify:
```bash
ssh -i notes-key.pem ec2-user@<ec2_public_ip>
docker ps   # you should see notes-app running
```

## CI/CD pipeline

| Trigger | What happens |
|---|---|
| Pull request | Tests run |
| Merge to main | Build → push to Docker Hub → deploy to staging |
| After staging | Waits for manual approval → deploy to production |

**GitHub secrets to add** (Settings → Secrets → Actions):

| Secret | What to put |
|---|---|
| `DOCKERHUB_USERNAME` | Your Docker Hub username |
| `DOCKERHUB_TOKEN` | Docker Hub access token |
| `STAGING_HOST` | EC2 public IP |
| `STAGING_SSH_KEY` | Contents of your .pem file |
| `DB_HOST` | RDS endpoint from `terraform output` |
| `DB_PASSWORD` | Same password used in terraform apply |
| `SLACK_WEBHOOK_URL` | From Slack → Incoming Webhooks (optional) |

**Manual approval:** Go to Settings → Environments → create `production` → add yourself as a required reviewer.

## Monitoring

Two CloudWatch dashboards are created by Terraform:
- **notes-infrastructure** — EC2 CPU, RDS CPU
- **notes-application** — Request count, 5XX errors

Find them in AWS Console → CloudWatch → Dashboards.

## Security decisions

- RDS is in private subnets — not reachable from the internet
- Only the ALB security group can reach the app on port 3000
- Only the app security group can reach RDS on port 5432
- DB password is passed as a sensitive Terraform variable — never hardcoded

## Tear down

```bash
terraform destroy -var="db_password=YourPassword123"
```
