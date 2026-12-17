# Notes API

A simple REST API built with Node.js and PostgreSQL. I used this as the base app for the DevOps assignment — the focus is on the infrastructure and pipeline, not the app itself.

## What it does

Basic CRUD for notes. Four endpoints:
- `GET /health` — health check
- `GET /notes` — list all notes
- `POST /notes` — create a note
- `DELETE /notes/:id` — delete a note

## Stack

- Node.js + Express
- PostgreSQL (local via Docker, AWS RDS in production)
- Docker
- Terraform (AWS)
- GitHub Actions

## Run locally

```bash
docker compose up
```

```bash
curl http://localhost:3000/health
curl -X POST http://localhost:3000/notes \
  -H "Content-Type: application/json" \
  -d '{"title":"test","body":"hello"}'
curl http://localhost:3000/notes
```

## Tests

```bash
cd app
npm install
npm test
```

## Infrastructure

Provisioned on AWS using Terraform:
- VPC with public and private subnets across 2 AZs
- EC2 t3.micro running the app in Docker
- RDS PostgreSQL db.t3.micro in private subnet
- Security groups — RDS only accepts connections from EC2
- CloudWatch dashboards for EC2 and RDS metrics

```bash
cd terraform
terraform init
terraform apply -var='db_password=yourpassword'
```

State is stored in S3. Create the bucket first:

```bash
aws s3api create-bucket \
  --bucket your-bucket-name \
  --region ap-south-1 \
  --create-bucket-configuration LocationConstraint=ap-south-1
```

## CI/CD

GitHub Actions pipeline in `.github/workflows/pipeline.yml`:

1. Runs tests on every push
2. Builds Docker image and pushes to Docker Hub
3. SSHs into EC2 and restarts container with latest image

Secrets needed in GitHub:
- `DOCKERHUB_USERNAME`
- `DOCKERHUB_TOKEN`
- `EC2_HOST`
- `EC2_SSH_KEY`
- `DB_HOST`
- `DB_PASSWORD`

## Notes

- RDS requires SSL — added `rejectUnauthorized: false` in the pool config
- Used `require.main === module` check so the server doesn't start during tests
- EC2 user_data pulls the Docker image on first boot — image must be pushed before terraform apply
