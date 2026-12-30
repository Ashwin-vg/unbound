import os
from dotenv import load_dotenv
from pymongo import MongoClient, ASCENDING

load_dotenv()

MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
MONGODB_DB = os.getenv("MONGODB_DB", "blackbox")

client = MongoClient(MONGODB_URI, serverSelectionTimeoutMS=5000)
db = client[MONGODB_DB]

users_col = db["users"]
cases_col = db["cases"]
progress_col = db["progress"]
boards_col = db["boards"]
submissions_col = db["submissions"]


def ensure_indexes():
    users_col.create_index([("email", ASCENDING)], unique=True)
    cases_col.create_index([("id", ASCENDING)], unique=True)
    progress_col.create_index(
        [("user_id", ASCENDING), ("case_id", ASCENDING)], unique=True
    )
    boards_col.create_index(
        [("user_id", ASCENDING), ("case_id", ASCENDING)], unique=True
    )
    submissions_col.create_index(
        [("user_id", ASCENDING), ("case_id", ASCENDING)]
    )
