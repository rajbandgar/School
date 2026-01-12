from pydantic import BaseModel
from datetime import date
from typing import Optional

class StudentBase(BaseModel):
    first_name: str
    last_name: str
    roll_number: str
    admission_number: str
    email: Optional[str]
    phone: Optional[str]
    emergency_contact: Optional[str]
    gender: Optional[str]
    date_of_birth: Optional[date]
    blood_group: Optional[str]
    class_name: Optional[str]
    section: Optional[str]
    admission_date: Optional[date]
    father_name: Optional[str]
    mother_name: Optional[str]
    parent_phone: Optional[str]
    address: Optional[str]
    city: Optional[str]
    state: Optional[str]
    pincode: Optional[str]
    nationality: Optional[str]
    attendance: Optional[str]
    status: Optional[str] = "active"

class StudentCreate(StudentBase):
    pass

class StudentResponse(StudentBase):
    id: str

    class Config:
        from_attributes = True
class StudentUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    roll_number: Optional[str] = None
    admission_number: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    emergency_contact: Optional[str] = None
    gender: Optional[str] = None
    date_of_birth: Optional[date] = None
    blood_group: Optional[str] = None
    class_name: Optional[str] = None
    section: Optional[str] = None
    admission_date: Optional[date] = None
    father_name: Optional[str] = None
    mother_name: Optional[str] = None
    parent_phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    nationality: Optional[str] = None
    attendance: Optional[str] = None
    status: Optional[str] = None