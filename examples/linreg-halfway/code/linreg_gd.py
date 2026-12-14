import numpy as np


def gd(X, y, lr, steps=500):
    n, d = X.shape
    w = np.zeros(d)
    losses = []
    for _ in range(steps):
        grad = X.T @ (X @ w - y) / n  # 对应 derivation.md 1.1
        w = w - lr * grad             # 对应 derivation.md 1.2
        losses.append(0.5 * np.mean((X @ w - y) ** 2))
    return w, losses


if __name__ == "__main__":
    rng = np.random.default_rng(0)
    X = rng.normal(size=(200, 3))
    y = X @ np.array([1.0, -2.0, 0.5]) + 0.1 * rng.normal(size=200)
    for lr in (0.1, 0.5, 1.0):
        _, losses = gd(X, y, lr)
        print(lr, losses[-1])
