from fastapi.middleware.cors import CORSMiddleware


def configure_cors(app):
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[
            "http://localhost:8100",
            "http://127.0.0.1:8100",
        ],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )