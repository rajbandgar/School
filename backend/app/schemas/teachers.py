from pydantic import BaseModel
from typing import Optional
from uuid import UUID
from datetime import datetime, date


class TeacherCreate(BaseModel):
    
    first_name : str
    last_name : str
    email :str
    phone : str
    address : str
    subject_specialization : str
    years_of_experience : int
    salary : int
    Emergency_contact : str
    Qualification : str
    City : str
    DOB : str
    State : str
    Joining_date : str
    Blood_group : str
    Employment :str
    ClassIncharge : str 


class TeacherUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    subject_specialization: Optional[str] = None
    years_of_experience: Optional[int] = None
    salary: Optional[int] = None
    Emergency_contact: Optional[str] = None
    Qualification: Optional[str] = None
    City: Optional[str] = None
    DOB: Optional[str] = None
    State: Optional[str] = None
    Joining_date: Optional[str] = None
    Blood_group: Optional[str] = None
    Employment: Optional[str] = None
    ClassIncharge: Optional[str] = None

class TeacherResponse(BaseModel):
    id:UUID
    first_name : str
    last_name : str
    email :str
    phone : str
    address : str
    subject_specialization : str
    years_of_experience : int
    salary : int
    Emergency_contact : str
    Qualification : str
    City : str
    DOB : str
    State : str
    Joining_date : str
    Blood_group : str
    Employment :str
    ClassIncharge : str 