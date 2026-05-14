INSTRUMENTS_ALL = [
    "clarinet",
    "flute",
    "sax",
    "oboe",
    "bassoon",
    "trumpet",
    "horn",
    "trombone",
]

EXPERIMENTS = {
    101: {
        "name": "individual_clarinet",
        "train_instruments": ["clarinet"],
        "val_instruments": ["clarinet"],
        "test_instruments": ["clarinet"],
        "train_p": 1.0,
        "from_experiment": None,
    },

    102: {
        "name": "individual_flute",
        "train_instruments": ["flute"],
        "val_instruments": ["flute"],
        "test_instruments": ["flute"],
        "train_p": 1.0,
        "from_experiment": None,
    },

    103: {
        "name": "individual_sax",
        "train_instruments": ["sax"],
        "val_instruments": ["sax"],
        "test_instruments": ["sax"],
        "train_p": 1.0,
        "from_experiment": None,
    },

    104: {
        "name": "individual_oboe",
        "train_instruments": ["oboe"],
        "val_instruments": ["oboe"],
        "test_instruments": ["oboe"],
        "train_p": 1.0,
        "from_experiment": None,
    },

    105: {
        "name": "individual_bassoon",
        "train_instruments": ["bassoon"],
        "val_instruments": ["bassoon"],
        "test_instruments": ["bassoon"],
        "train_p": 1.0,
        "from_experiment": None,
    },

    106: {
        "name": "individual_trumpet",
        "train_instruments": ["trumpet"],
        "val_instruments": ["trumpet"],
        "test_instruments": ["trumpet"],
        "train_p": 1.0,
        "from_experiment": None,
    },

    107: {
        "name": "individual_horn",
        "train_instruments": ["horn"],
        "val_instruments": ["horn"],
        "test_instruments": ["horn"],
        "train_p": 1.0,
        "from_experiment": None,
    },

    108: {
        "name": "individual_trombone",
        "train_instruments": ["trombone"],
        "val_instruments": ["trombone"],
        "test_instruments": ["trombone"],
        "train_p": 1.0,
        "from_experiment": None,
    },

    200: {
        "name": "general_small_clarinet_flute",
        "train_instruments": ["clarinet", "flute"],
        "val_instruments": ["clarinet", "flute"],
        "test_instruments": ["clarinet", "flute"],
        "train_p": 1.0,
        "from_experiment": None,
    },

    201: {
        "name": "general_all",
        "train_instruments": INSTRUMENTS_ALL,
        "val_instruments": INSTRUMENTS_ALL,
        "test_instruments": INSTRUMENTS_ALL,
        "train_p": 1.0,
        "from_experiment": None,
    },
}