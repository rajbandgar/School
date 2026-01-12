from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.student import StudentCreate, StudentResponse, StudentUpdate
from app.services.student_service import (
    get_students,
    create_student,
    delete_student,
)
from app.schemas.assignments import AssignmentCreate, AssignmentOut, AssignmentUpdate
from app.services.assignment_service import (
    get_assignments,
    create_assignment,
    delete_assignment,
)
from sqlalchemy import select
from uuid import UUID
from app.models.assignments import Assignment

from app.models.student import Student

router = APIRouter(prefix="/teacher", tags=["Teacher"])

@router.get("/students", response_model=list[StudentResponse])
def list_students(db: Session = Depends(get_db)):
    return get_students(db)

@router.post("/students", response_model=StudentResponse)
def add_student(payload: StudentCreate, db: Session = Depends(get_db)):
    return create_student(payload, db)

@router.delete("/students/{student_id}")
def remove_student(student_id: str, db: Session = Depends(get_db)):
    student = delete_student(student_id, db)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return {"message": "Student deleted"}

@router.get("/assignments", response_model=list[AssignmentOut])
def list_assignments(db: Session = Depends(get_db)):
    return get_assignments(db)


@router.post("/assignments", response_model=AssignmentOut)
def add_assignment(
    data: AssignmentCreate,
    db: Session = Depends(get_db),
):
   
    teacher_id = "00000000-0000-0000-0000-000000000001"
    return create_assignment(data, teacher_id, db)


@router.delete("/assignments/{assignment_id}")
def remove_assignment(
    assignment_id: str,
    db: Session = Depends(get_db),
):
    assignment = delete_assignment(assignment_id, db)
    if not assignment:
        raise HTTPException(status_code=404, detail="Assignment not found")
    return {"message": "Assignment deleted successfully"}


@router.put("/students/{student_id}")
def update_student(student_id: str, data: StudentUpdate, db: Session = Depends(get_db)):
    student = db.query(Student).filter(Student.id == student_id).first()

    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    update_data = data.dict(exclude_unset=True)

    for key, value in update_data.items():
        setattr(student, key, value)

    db.commit()
    db.refresh(student)

    return {"message": "Student updated successfully", "data": student}


@router.put("/{assignment_id}", response_model=AssignmentOut)
def update_assignment(assignment_id: str, payload: AssignmentUpdate, db: Session = Depends(get_db)):
    result = db.execute(
        select(Assignment).where(Assignment.id == assignment_id)
    )
    assignment = result.scalar_one_or_none()

    if not assignment:
        raise HTTPException(status_code=404, detail="Assignment not found")

    update_data = payload.dict(exclude_unset=True)

    for field, value in update_data.items():
        setattr(assignment, field, value)

    db.commit()
    db.refresh(assignment)

    return assignment
