import os
import logging
from sqlalchemy import create_engine, text
from sqlalchemy.orm import declarative_base, sessionmaker
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger(__name__)

DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    logger.error("DATABASE_URL environment variable is not set in .env")
    raise RuntimeError(
        "CRITICAL: DATABASE_URL environment variable is missing. "
        "Please specify a valid PostgreSQL connection string in .env (e.g. postgresql://user:password@localhost:5432/stock_db)."
    )

if not DATABASE_URL.startswith("postgresql"):
    logger.error(f"Invalid DATABASE_URL scheme: {DATABASE_URL}")
    raise RuntimeError(
        f"CRITICAL: Invalid DATABASE_URL scheme. Expected PostgreSQL connection string starting with 'postgresql://', got: {DATABASE_URL}"
    )

engine = create_engine(
    DATABASE_URL,
    pool_size=10,
    max_overflow=20,
    pool_pre_ping=True,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def check_db_connection():
    """Verify active PostgreSQL connection on application startup."""
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        logger.info("Successfully connected to PostgreSQL database.")
    except Exception as e:
        logger.error(f"PostgreSQL connection check failed: {e}")
        raise RuntimeError(
            f"CRITICAL: Failed to connect to PostgreSQL database at '{DATABASE_URL}'. "
            f"Ensure PostgreSQL server is running and credentials are correct. Error: {e}"
        ) from e


def get_db():
    """FastAPI dependency for database sessions."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
