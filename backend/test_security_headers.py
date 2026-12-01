import unittest

from shared_app import app


class SecurityHeadersTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    def assert_security_headers(self, response):
        self.assertEqual(response.headers["X-Content-Type-Options"], "nosniff")
        self.assertEqual(response.headers["X-Frame-Options"], "DENY")

        csp = response.headers["Content-Security-Policy"]
        self.assertIn("script-src 'self'", csp)
        self.assertIn("frame-ancestors 'none'", csp)
        self.assertIn("style-src 'self' 'unsafe-inline' https://fonts.googleapis.com", csp)
        self.assertIn("font-src 'self' https://fonts.gstatic.com data:", csp)

    def test_security_headers_are_present_on_frontend_response(self):
        response = self.client.get("/")

        try:
            self.assert_security_headers(response)
        finally:
            response.close()

    def test_security_headers_are_present_on_error_response(self):
        with app.test_request_context("/"):
            response = app.process_response(app.response_class(status=418))

        self.assertEqual(response.status_code, 418)
        self.assert_security_headers(response)


if __name__ == "__main__":
    unittest.main()
