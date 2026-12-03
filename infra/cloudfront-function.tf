resource "aws_cloudfront_function" "rewrite_index" {
  name    = "${replace(var.domain_name, ".", "-")}-rewrite-index"
  runtime = "cloudfront-js-2.0"
  comment = "Rewrite directory-style URLs to index.html"
  publish = true
  code    = file("${path.module}/functions/rewrite-index.js")
}