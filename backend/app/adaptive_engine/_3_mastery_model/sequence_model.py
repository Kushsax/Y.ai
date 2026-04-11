"""
Module 3b: GRU-based Knowledge Mastery Sequence Model.

Architecture:
  Input per timestep: [topic_embedding (64) + difficulty (1) + watch_signal (1)] = 66
  GRU layers → Dense → Sigmoid → mastery probability
"""
import torch
import torch.nn as nn
import numpy as np


class MasteryGRU(nn.Module):
    """GRU-based sequence model for predicting topic mastery probability."""

    def __init__(self, input_dim=66, hidden_dim=128, num_layers=2, dropout=0.2):
        super().__init__()
        self.gru = nn.GRU(
            input_size=input_dim,
            hidden_size=hidden_dim,
            num_layers=num_layers,
            batch_first=True,
            dropout=dropout if num_layers > 1 else 0.0
        )
        self.fc = nn.Sequential(
            nn.Linear(hidden_dim, 64),
            nn.ReLU(),
            nn.Dropout(dropout),
            nn.Linear(64, 1),
            nn.Sigmoid()
        )

    def forward(self, x, lengths=None):
        """
        Args:
            x: (batch, seq_len, input_dim) — padded sequences
            lengths: actual lengths for packing (optional)
        Returns:
            (batch,) — mastery probability at the last timestep
        """
        if lengths is not None:
            packed = nn.utils.rnn.pack_padded_sequence(
                x, lengths.cpu(), batch_first=True, enforce_sorted=False
            )
            output, hidden = self.gru(packed)
        else:
            output, hidden = self.gru(x)

        # Use the last hidden state from the top GRU layer
        last_hidden = hidden[-1]  # (batch, hidden_dim)
        out = self.fc(last_hidden).squeeze(-1)  # (batch,)
        return out
