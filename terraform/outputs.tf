output "app_url" {
  description = "Open this in your browser to access the API"
  value       = "http://${aws_instance.app.public_ip}:3000"
}

output "ec2_public_ip" {
  description = "SSH into EC2 with: ssh -i notes-key.pem ec2-user@<this IP>"
  value       = aws_instance.app.public_ip
}

output "rds_endpoint" {
  description = "RDS host — used by the app"
  value       = aws_db_instance.postgres.address
  sensitive   = true
}
