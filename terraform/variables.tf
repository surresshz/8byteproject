variable "db_password" {
  description = "RDS password — pass as: terraform apply -var='db_password=YourPassword'"
  type        = string
  sensitive   = true
}
