import time
import unittest
from unittest.mock import Mock, patch

import jwt
import ml_server


class BacktestHistoryTests(unittest.TestCase):
    @patch("ml_server.req.get")
    def test_fetches_and_converts_yahoo_chart_data(self, get):
        response = Mock()
        response.json.return_value = {
            "chart": {
                "result": [{
                    "timestamp": [1700000000, 1700086400],
                    "indicators": {
                        "quote": [{
                            "open": [10.0, 11.0],
                            "high": [12.0, 13.0],
                            "low": [9.0, 10.0],
                            "close": [11.0, 12.0],
                            "volume": [100, 200],
                        }]
                    },
                }]
            }
        }
        get.return_value = response

        history = ml_server.fetch_backtest_history("AAPL")

        response.raise_for_status.assert_called_once_with()
        self.assertEqual(len(history), 2)
        self.assertEqual(list(history.columns), ["Open", "High", "Low", "Close", "Volume"])
        self.assertEqual(history["Close"].tolist(), [11.0, 12.0])
        self.assertEqual(get.call_args.kwargs["params"], {"range": "3y", "interval": "1d"})
        self.assertEqual(get.call_args.kwargs["timeout"], 10)

    @patch("ml_server.req.get")
    def test_returns_empty_history_when_chart_has_no_results(self, get):
        response = Mock()
        response.json.return_value = {"chart": {"result": []}}
        get.return_value = response

        history = ml_server.fetch_backtest_history("AAPL")

        self.assertTrue(history.empty)

    @patch("ml_server.req.get")
    def test_rejects_provider_error_payload(self, get):
        response = Mock()
        response.json.return_value = {
            "chart": {"error": {"description": "provider error"}, "result": None}
        }
        get.return_value = response

        with self.assertRaises(ValueError):
            ml_server.fetch_backtest_history("AAPL")

    def test_backtest_reports_provider_timeout_as_service_unavailable(self):
        secret = "test-only-secret-with-at-least-thirty-two-bytes"
        token = jwt.encode({"exp": time.time() + 60}, secret, algorithm="HS256")
        if isinstance(token, bytes):
            token = token.decode("ascii")

        with patch("auth_middleware.get_jwt_secret", return_value=secret), patch.object(
            ml_server,
            "fetch_backtest_history",
            side_effect=ml_server.req.Timeout("provider timed out"),
        ), patch.object(ml_server, "train_ensemble") as train:
            response = ml_server.app.test_client().get(
                "/api/backtest?symbol=AAPL&force=true",
                headers={"Authorization": f"Bearer {token}"},
            )

        self.assertEqual(response.status_code, 503)
        self.assertEqual(
            response.get_json()["error"],
            "Historical price data unavailable for AAPL",
        )
        train.assert_not_called()


if __name__ == "__main__":
    unittest.main()
