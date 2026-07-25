def calculate_level(points):

    levels = [
        (0, 1),
        (100, 2),
        (250, 3),
        (500, 4),
        (1000, 5),
        (2000, 6),
    ]

    level = 1

    for required, lvl in levels:
        if points >= required:
            level = lvl

    return level