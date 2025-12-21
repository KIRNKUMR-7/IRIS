from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import Optional, List
from datetime import datetime, timezone, timedelta
from pathlib import Path
import bcrypt
import jwt
import os
import logging
import uuid

# ---------------------------------------------------------------------
#  Environment & DB
# ---------------------------------------------------------------------
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "iris")

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

# ---------------------------------------------------------------------
#  App & Security
# ---------------------------------------------------------------------
app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

JWT_SECRET = os.getenv("JWT_SECRET", "iris-secret-key-change-in-production")
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24


class UserRole:
    ADMIN = "ADMIN"
    ORG_ADMIN = "ORG_ADMIN"
    MEMBER = "MEMBER"


class User(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str
    name: str
    email: EmailStr
    role: str
    created_at: datetime
    last_login: Optional[datetime] = None


class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str = UserRole.MEMBER


class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    role: Optional[str] = None
    password: Optional[str] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class LoginResponse(BaseModel):
    token: str
    role: str
    email: str
    name: str


class TokenData(BaseModel):
    email: str
    role: str


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))


def create_token(email: str, role: str) -> str:
    payload = {
        "email": email,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
) -> TokenData:
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return TokenData(email=payload["email"], role=payload["role"])
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Token expired"
        )
    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token"
        )
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Unauthorized"
        )


async def require_admin(current_user: TokenData = Depends(get_current_user)) -> TokenData:
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required"
        )
    return current_user


# ---------------------------------------------------------------------
#  Auth & Users
# ---------------------------------------------------------------------
@api_router.post("/auth/login", response_model=LoginResponse)
async def login(request: LoginRequest):
    user_doc = await db.users.find_one({"email": request.email}, {"_id": 0})

    if not user_doc or not verify_password(request.password, user_doc["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials"
        )

    await db.users.update_one(
        {"email": request.email},
        {"$set": {"last_login": datetime.now(timezone.utc).isoformat()}},
    )

    token = create_token(user_doc["email"], user_doc["role"])

    return LoginResponse(
        token=token,
        role=user_doc["role"],
        email=user_doc["email"],
        name=user_doc["name"],
    )


@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: TokenData = Depends(get_current_user)):
    user_doc = await db.users.find_one({"email": current_user.email}, {"_id": 0})

    if not user_doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    if isinstance(user_doc["created_at"], str):
        user_doc["created_at"] = datetime.fromisoformat(user_doc["created_at"])
    if user_doc.get("last_login") and isinstance(user_doc["last_login"], str):
        user_doc["last_login"] = datetime.fromisoformat(user_doc["last_login"])

    return User(**user_doc)


@api_router.get("/users", response_model=List[User])
async def get_users(current_user: TokenData = Depends(require_admin)):
    users = await db.users.find({}, {"_id": 0, "password_hash": 0}).to_list(1000)

    for user in users:
        if isinstance(user["created_at"], str):
            user["created_at"] = datetime.fromisoformat(user["created_at"])
        if user.get("last_login") and isinstance(user["last_login"], str):
            user["last_login"] = datetime.fromisoformat(user["last_login"])

    return users


@api_router.post("/users", response_model=User)
async def create_user(
    user_data: UserCreate, current_user: TokenData = Depends(require_admin)
):
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Email already exists"
        )

    user_doc = {
        "id": str(uuid.uuid4()),
        "name": user_data.name,
        "email": user_data.email,
        "password_hash": hash_password(user_data.password),
        "role": user_data.role,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "last_login": None,
    }

    await db.users.insert_one(user_doc)

    user_doc["created_at"] = datetime.fromisoformat(user_doc["created_at"])
    return User(**user_doc)


@api_router.put("/users/{user_id}", response_model=User)
async def update_user(
    user_id: str, user_data: UserUpdate, current_user: TokenData = Depends(require_admin)
):
    existing = await db.users.find_one({"id": user_id})
    if not existing:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    update_fields = {}
    if user_data.name:
        update_fields["name"] = user_data.name
    if user_data.email:
        email_check = await db.users.find_one(
            {"email": user_data.email, "id": {"$ne": user_id}}
        )
        if email_check:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, detail="Email already in use"
            )
        update_fields["email"] = user_data.email
    if user_data.role:
        update_fields["role"] = user_data.role
    if user_data.password:
        update_fields["password_hash"] = hash_password(user_data.password)

    if update_fields:
        await db.users.update_one({"id": user_id}, {"$set": update_fields})

    updated_user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if isinstance(updated_user["created_at"], str):
        updated_user["created_at"] = datetime.fromisoformat(updated_user["created_at"])
    if updated_user.get("last_login") and isinstance(updated_user["last_login"], str):
        updated_user["last_login"] = datetime.fromisoformat(updated_user["last_login"])

    return User(**updated_user)


@api_router.delete("/users/{user_id}")
async def delete_user(
    user_id: str, current_user: TokenData = Depends(require_admin)
):
    result = await db.users.delete_one({"id": user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return {"message": "User deleted successfully"}


@api_router.get("/stats")
async def get_stats(current_user: TokenData = Depends(get_current_user)):
    total_users = await db.users.count_documents({})
    admin_count = await db.users.count_documents({"role": UserRole.ADMIN})
    org_admin_count = await db.users.count_documents({"role": UserRole.ORG_ADMIN})
    member_count = await db.users.count_documents({"role": UserRole.MEMBER})

    return {
        "total_users": total_users,
        "admins": admin_count,
        "org_admins": org_admin_count,
        "members": member_count,
    }


# ---------------------------------------------------------------------
#  Routers & CORS
# ---------------------------------------------------------------------
app.include_router(api_router)

cors_origins = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=cors_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------
#  Logging & Startup
# ---------------------------------------------------------------------
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)


@app.on_event("startup")
async def startup_db():
    await db.users.create_index("email", unique=True)

    existing_admin = await db.users.find_one({"email": "admin@iris.com"})
    if not existing_admin:
        default_users = [
            {
                "id": str(uuid.uuid4()),
                "name": "Admin User",
                "email": "admin@iris.com",
                "password_hash": hash_password("admin123"),
                "role": UserRole.ADMIN,
                "created_at": datetime.now(timezone.utc).isoformat(),
                "last_login": None,
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Organization Admin",
                "email": "org@iris.com",
                "password_hash": hash_password("org123"),
                "role": UserRole.ORG_ADMIN,
                "created_at": datetime.now(timezone.utc).isoformat(),
                "last_login": None,
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Member User",
                "email": "member@iris.com",
                "password_hash": hash_password("member123"),
                "role": UserRole.MEMBER,
                "created_at": datetime.now(timezone.utc).isoformat(),
                "last_login": None,
            },
        ]
        await db.users.insert_many(default_users)
        logger.info("Default users created successfully")


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
