import math

G = 9.8


def range_formula(v, theta_deg):
    """对应 derivation.md 2.1：R = v^2 sin(2θ) / g"""
    theta = math.radians(theta_deg)
    return v ** 2 * math.sin(2 * theta) / G


def range_simulated(v, theta_deg, dt=1e-4):
    """一小步一小步地模拟飞行（还没加空气阻力），用来核对公式"""
    theta = math.radians(theta_deg)
    x, y = 0.0, 0.0
    vx, vy = v * math.cos(theta), v * math.sin(theta)   # 对应 derivation.md 1.1
    while True:
        x, y = x + vx * dt, y + vy * dt
        vy -= G * dt
        if y < 0:
            return x


if __name__ == "__main__":
    for angle in (30, 45, 60):
        print(angle, round(range_formula(10, angle), 2), round(range_simulated(10, angle), 2))
