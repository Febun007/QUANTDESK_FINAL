import unittest
from unittest.mock import patch

import numpy as np
import torch

import ml_server


class StubModel:
    def eval(self):
        return self

    def __call__(self, values):
        return torch.zeros((len(values), ml_server.HORIZON), device=values.device)


class CpuBacktestTests(unittest.TestCase):
    def test_cpu_ensemble_uses_small_models_and_batches(self):
        features = np.random.default_rng(1).normal(
            size=(400, ml_server.N_FEAT)
        ).astype(np.float32)
        close = np.linspace(80, 120, len(features), dtype=np.float32)

        with patch.object(ml_server, "DEVICE", torch.device("cpu")), patch.object(
            ml_server, "train_one", side_effect=[StubModel(), StubModel(), StubModel()]
        ) as train_one:
            models, _, _, validation = ml_server.train_ensemble(features, close)

        self.assertEqual(len(models), 3)
        self.assertIsNotNone(validation)
        cpu_configs = [call.kwargs for call in train_one.call_args_list]
        self.assertTrue(all(config["batch_size"] == 8 for config in cpu_configs))
        self.assertEqual(cpu_configs[0]["d"], 32)
        self.assertEqual(cpu_configs[1]["ch"], 16)
        self.assertEqual(cpu_configs[2]["hidden"], 16)


if __name__ == "__main__":
    unittest.main()
