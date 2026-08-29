from pydantic import BaseModel, EmailStr
from typing import Optional, Literal

class SignUpRequest(BaseModel):
    email: EmailStr
    password: str
    username: str


class SignInRequest(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    email: EmailStr

    class Config:
        from_attributes = True

class LinkCreate(BaseModel):
    title: str
    url: str
    is_public: bool = False

class NoteCreate(BaseModel):
    title: str
    content: str
    is_public: bool = False


class ThemeSchema(BaseModel):
    background: Literal["void", "gradient", "solid"] = "void"
    backgroundColor: Optional[str] = None
    gradientFrom: Optional[str] = None
    gradientTo: Optional[str] = None
    accent: str = "#8b5cf6"
    buttonStyle: Literal["glass", "solid", "outline"] = "glass"
    buttonRadius: Literal["sharp", "rounded", "pill"] = "rounded"
    font: Literal["display", "mono", "sans"] = "display"