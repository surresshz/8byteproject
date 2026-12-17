# Notes API — 8Byte DevOps Assignment

Simple Notes REST API (Node.js + PostgreSQL) deployed on AWS using Terraform, Docker, and GitHub Actions.

---

## Project structure

```
app/            Node.js API — server.js is the entire application
terraform/      AWS infrastructure — VPC, EC2, RDS, CloudWatch
.github/        CI/CD pipeline
docker-compose  Run everything locally
```

---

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
curl -X DELETE http://localhost:3000/notes/1
```

## Run tests

```bash
cd app && npm install && npm test
```

---

## Deploy to AWS

### What gets created

```
VPC (10.0.0.0/16)
├── Public subnet  → EC2 t3.micro (runs the app in Docker)
└── Private subnet → RDS PostgreSQL db.t3.micro
```

No load balancer — app is accessed directly via EC2 public IP on port 3000.

### Step 1 — Create a key pair in AWS

Go to AWS Console → EC2 → Key Pairs → Create key pair
- Name it `notes-key`
- Download the `.pem` file

### Step 2 — Create the S3 bucket for Terraform state (once only)

```bash
aws s3api create-bucket \
  --bucket 8byte-tf-state \
  --region ap-south-1 \
  --create-bucket-configuration LocationConstraint=ap-south-1
```

### Step 3 — Deploy

```bash
cd terraform
terraform init
terraform apply -var="db_password=YourPassword123"
```

After apply:
```
app_url      = "http://<EC2-IP>:3000"
ec2_public_ip = "<EC2-IP>"
```

### Step 4 — Push Docker image to Docker Hub

```bash
docker build -t surresshz/notes-api:latest ./app
docker push surresshz/notes-api:latest
```

Then SSH into EC2 and check the container is running:
```bash
ssh -i notes-key.pem ec2-user@<EC2-IP>
docker ps
```

### Tear down (to avoid any charges)

```bash
terraform destroy -var="db_password=YourPassword123"
```

---

## CI/CD pipeline

| Trigger | What happens |
|---|---|
| Pull request | Tests run |
| Merge to main | Build → push to Docker Hub → deploy to staging |
| After staging | Manual approval required → deploy to production |

### GitHub secrets required

| Secret | Value |
|---|---|
| `DOCKERHUB_USERNAME` | Your Docker Hub username |
| `DOCKERHUB_TOKEN` | Docker Hub access token |
| `STAGING_HOST` | EC2 public IP |
| `STAGING_SSH_KEY` | Contents of your `.pem` file |
| `DB_HOST` | RDS endpoint from `terraform output` |
| `DB_PASSWORD` | Same password used in terraform apply |

### Manual approval for production
Settings → Environments → `production` → add yourself as required reviewer.

---

## Architecture decisions

- **EC2 over ECS/EKS** — free tier eligible, simple to demo, Docker `--restart unless-stopped` handles auto recovery
- **No load balancer** — single service API, direct EC2 access is sufficient
- **RDS in private subnet** — not reachable from internet, only EC2 security group can connect on port 5432
- **Docker Hub** — free image registry, no additional AWS cost

## Security

- RDS has no public access — private subnet only
- Port 5432 only open to EC2 security group
- DB password passed as sensitive Terraform variable — never in code

## Monitoring

Two CloudWatch dashboards created by Terraform (AWS Console → CloudWatch → Dashboards):
- **notes-infrastructure** — EC2 CPU, RDS CPU
- **notes-application** — RDS connections, EC2 network traffic
