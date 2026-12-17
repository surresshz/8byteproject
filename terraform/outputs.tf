output "app_url" {
  value = "http://${aws_lb.main.dns_name}"
}

output "ec2_public_ip" {
  value = aws_instance.app.public_ip
}
