from fastapi import APIRouter,HTTPException,status,Query,Depends
from sqlalchemy.orm import Session
from uuid import UUID
from sqlalchemy import select


from app.core.database import get_db
from app.core.dependency import require_roles, Role
from app.models.user import User
from app.schemas.teachers import TeacherCreate,TeacherResponse,TeacherUpdate
from app.schemas.labs import LabCreate, LabResponse, LabUpdate
from app.services.lab_service import create_lab, get_all_labs
from app.services.classroom_service import (
    get_all_classrooms,
    create_classroom
)
from app.models.classrooms import Classroom
from app.schemas.classrooms import ClassroomCreate, ClassroomResponse, ClassroomUpdate
from app.services.teacher_service import (
    create_teacher, get_teacher, get_all_teachers, update_teacher, delete_teacher
)
from app.models.teachers import Teacher
from app.schemas.teachers import TeacherUpdate as TeacherUpdateSchema
from app.models.labs import Lab

router = APIRouter(prefix="/principal", tags=["Principal"])
@router.post("/teachers",response_model = TeacherResponse,status_code=status.HTTP_201_CREATED )
def create_teacher_endpoint(
    teacher_data:TeacherCreate,
    db: Session = Depends(get_db)
):
    return create_teacher(teacher_data,db)

@router.get("/teachers")
def get_all_teachers_endpoint(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    teachers, total = get_all_teachers(skip=skip, limit=limit, db=db)
    return {
        "items": teachers,
        "total": total
    }


@router.get("/classrooms", response_model=list[ClassroomResponse])
def list_classrooms(
    db: Session = Depends(get_db),
    
):
    return get_all_classrooms(db)

@router.post("/classrooms", response_model=ClassroomResponse)
def add_classroom(
    payload: ClassroomCreate,
    db: Session = Depends(get_db),
    
):
    return create_classroom(db, payload)


@router.get("/labs", response_model=list[LabResponse])
def list_labs(db: Session = Depends(get_db)):
    return get_all_labs(db)


@router.post("/labs", response_model=LabResponse)
def add_lab(
    payload: LabCreate,
    db: Session = Depends(get_db),
):
    return create_lab(db, payload)



# ---- DELETE TEACHER ----
@router.delete("/teachers/{teacher_id}")
def delete_teacher(teacher_id: str, db: Session = Depends(get_db)):
    teacher = db.execute(
        select(Teacher).where(Teacher.id == teacher_id)
    ).scalar_one_or_none()

    if not teacher:
        raise HTTPException(status_code=404, detail="Teacher not found")

    db.delete(teacher)
    db.commit()

    return {"message": "Teacher deleted successfully"}


from sqlalchemy import select

@router.put("/teachers/{teacher_id}")
def update_teacher(teacher_id: str, data: TeacherUpdate, db: Session = Depends(get_db)):

    result = db.execute(select(Teacher).where(Teacher.id == teacher_id))
    teacher = result.scalar_one_or_none()
    print(Teacher.id)

    if not teacher:
        raise HTTPException(status_code=404, detail="Teacher not found")

    update_data = data.dict(exclude_unset=True)

    for field, value in update_data.items():
        setattr(teacher, field, value)

    db.commit()
    db.refresh(teacher)

    return teacher

@router.delete("/classrooms/{classroom_id}")
def delete_classroom(classroom_id: str, db: Session = Depends(get_db)):
    classroom = db.execute(
        select(Classroom).where(Classroom.id == classroom_id)
    ).scalar_one_or_none()

    if not classroom:
        raise HTTPException(status_code=404, detail="Classroom not found")

    db.delete(classroom)
    db.commit()

    return {"message": "Classroom deleted successfully"}


@router.put("/classrooms/{classroom_id}", response_model=ClassroomResponse)
def update_classroom(
    classroom_id: str,
    data: ClassroomUpdate,
    db: Session = Depends(get_db)
):
    classroom = db.execute(
        select(Classroom).where(Classroom.id == classroom_id)
    ).scalar_one_or_none()

    if not classroom:
        raise HTTPException(status_code=404, detail="Classroom not found")

    update_fields = data.dict(exclude_unset=True)

    for key, value in update_fields.items():
        setattr(classroom, key, value)

    db.commit()
    db.refresh(classroom)

    return classroom

@router.delete("/labs/{lab_id}")
def delete_lab(lab_id: str, db: Session = Depends(get_db)):
    lab = db.execute(
        select(Lab).where(Lab.id == lab_id)
    ).scalar_one_or_none()

    if not lab:
        raise HTTPException(status_code=404, detail="Lab not found")

    db.delete(lab)
    db.commit()

    return {"message": "Lab deleted successfully"}

@router.put("/labs/{lab_id}", response_model=LabResponse)
def update_lab(lab_id: str, payload: LabUpdate, db: Session = Depends(get_db)):
    lab = db.execute(
        select(Lab).where(Lab.id == lab_id)
    ).scalar_one_or_none()

    if not lab:
        raise HTTPException(status_code=404, detail="Lab not found")

    update_fields = payload.dict(exclude_unset=True)

    for key, value in update_fields.items():
        setattr(lab, key, value)

    db.commit()
    db.refresh(lab)

    return lab


@router.get("/teachers/dropdown")
def list_teacher_dropdown(db: Session = Depends(get_db)):
    teachers, total = get_all_teachers(skip=0, limit=1000, db=db)
    return [{"id": t.id, "name": f"{t.first_name} {t.last_name}"} for t in teachers]



