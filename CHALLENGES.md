# Challenges and Resolutions

**Challenge 1 — Terraform state bootstrap**
Terraform needs an S3 bucket to store its state, but you cannot use Terraform to create that bucket (nothing to store the state in yet). Resolution: create the bucket once manually with the AWS CLI before running `terraform init`. This is the standard approach.

**Challenge 2 — Tests without a database**
Unit tests should not need a running PostgreSQL to pass in CI. Resolution: mock the `pg` Pool at the top of the test file with `jest.mock('pg')`. Every test controls what queries return. No database needed, tests run in seconds.

**Challenge 3 — EC2 user_data runs before the Docker image is pushed**
On first `terraform apply` the EC2 boots and tries to pull the image, which does not exist yet. Resolution: push the image to Docker Hub first, then apply Terraform — or SSH in and run the container manually after pushing. Documented the correct order in the README.

**What I would add with more time**
- HTTPS on the ALB via ACM (needs a registered domain)
- CloudWatch alarm notifications via SNS email
- EC2 Auto Scaling based on CPU
