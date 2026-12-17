# Challenges

## 1. App crashed on startup because Postgres wasn't ready yet

When I ran `docker compose up` the first time, the app started before Postgres finished initialising and threw a connection refused error. Fixed it by adding a healthcheck on the postgres service and setting `condition: service_healthy` on the app's depends_on. Also wrapped the DB calls in try/catch so a failed query returns a 500 instead of crashing the process.

## 2. Terraform state bootstrap

Terraform needs an S3 bucket to store its state file, but you can't use Terraform to create that bucket since there's nowhere to store the state yet. Created the bucket manually with the AWS CLI once, then pointed the backend config at it.

## 3. RDS rejected the password

The first password I tried had an `@` symbol which RDS doesn't allow. Changed to alphanumeric only.

## 4. Free tier doesn't support automated backups on RDS

Got a FreeTierRestrictionError when I set backup_retention_period to 7. Set it to 0 to disable automated backups — fine for a demo setup.

## 5. Docker image architecture mismatch

Built the image on my Mac (ARM) and EC2 runs on AMD64. The container failed to start with "no matching manifest for linux/amd64". Rebuilt using `docker buildx` with `--platform linux/amd64` to target EC2's architecture.

## 6. RDS requires SSL

Got `no pg_hba.conf entry` error when the app tried to connect to RDS. AWS RDS requires SSL by default. Added `ssl: { rejectUnauthorized: false }` to the pg Pool config.

## 7. GitHub Actions deploy job had no sudo

The SSH deploy script ran docker commands without sudo and got permission denied on the Docker socket. Added sudo to all docker commands in the pipeline.
