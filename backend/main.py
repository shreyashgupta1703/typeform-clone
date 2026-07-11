from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
import models, schemas
from database import engine, SessionLocal
from sqlalchemy import func

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Typeform Clone API")

# Configure CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "https://typeform-clone-rose-five.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Forms API
@app.get("/api/forms", response_model=List[schemas.FormListResponse])
def get_forms(db: Session = Depends(get_db)):
    forms = db.query(models.Form).all()
    result = []
    for form in forms:
        response_count = db.query(models.Response).filter(models.Response.form_id == form.id).count()
        f_dict = {
            "id": form.id,
            "title": form.title,
            "status": form.status,
            "created_at": form.created_at,
            "updated_at": form.updated_at,
            "response_count": response_count
        }
        result.append(f_dict)
    return result

@app.post("/api/forms", response_model=schemas.FormResponse)
def create_form(form: schemas.FormCreate, db: Session = Depends(get_db)):
    db_form = models.Form(title=form.title)
    db.add(db_form)
    db.commit()
    db.refresh(db_form)
    return db_form

@app.get("/api/forms/{form_id}", response_model=schemas.FormResponse)
def get_form(form_id: str, db: Session = Depends(get_db)):
    db_form = db.query(models.Form).filter(models.Form.id == form_id).first()
    if db_form is None:
        raise HTTPException(status_code=404, detail="Form not found")
    return db_form

@app.put("/api/forms/{form_id}", response_model=schemas.FormResponse)
def update_form(form_id: str, form: schemas.FormUpdate, db: Session = Depends(get_db)):
    db_form = db.query(models.Form).filter(models.Form.id == form_id).first()
    if db_form is None:
        raise HTTPException(status_code=404, detail="Form not found")
    
    update_data = form.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_form, key, value)
        
    db.commit()
    db.refresh(db_form)
    return db_form

@app.delete("/api/forms/{form_id}")
def delete_form(form_id: str, db: Session = Depends(get_db)):
    db_form = db.query(models.Form).filter(models.Form.id == form_id).first()
    if db_form is None:
        raise HTTPException(status_code=404, detail="Form not found")
    db.delete(db_form)
    db.commit()
    return {"message": "Form deleted"}

# Questions API
@app.post("/api/forms/{form_id}/questions", response_model=schemas.QuestionResponse)
def create_question(form_id: str, question: schemas.QuestionCreate, db: Session = Depends(get_db)):
    db_form = db.query(models.Form).filter(models.Form.id == form_id).first()
    if not db_form:
        raise HTTPException(status_code=404, detail="Form not found")
        
    db_question = models.Question(**question.model_dump(), form_id=form_id)
    db.add(db_question)
    db.commit()
    db.refresh(db_question)
    return db_question

@app.put("/api/questions/{question_id}", response_model=schemas.QuestionResponse)
def update_question(question_id: str, question: schemas.QuestionUpdate, db: Session = Depends(get_db)):
    db_question = db.query(models.Question).filter(models.Question.id == question_id).first()
    if not db_question:
        raise HTTPException(status_code=404, detail="Question not found")
        
    update_data = question.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_question, key, value)
        
    db.commit()
    db.refresh(db_question)
    return db_question

@app.delete("/api/questions/{question_id}")
def delete_question(question_id: str, db: Session = Depends(get_db)):
    db_question = db.query(models.Question).filter(models.Question.id == question_id).first()
    if not db_question:
        raise HTTPException(status_code=404, detail="Question not found")
    db.delete(db_question)
    db.commit()
    return {"message": "Question deleted"}

# Responses API
@app.post("/api/forms/{form_id}/responses", response_model=schemas.FormSubmissionResponse)
def submit_response(form_id: str, submission: schemas.SubmitResponse, db: Session = Depends(get_db)):
    db_form = db.query(models.Form).filter(models.Form.id == form_id).first()
    if not db_form:
        raise HTTPException(status_code=404, detail="Form not found")
        
    db_response = models.Response(form_id=form_id)
    db.add(db_response)
    db.flush()
    
    for answer_data in submission.answers:
        db_answer = models.Answer(
            response_id=db_response.id,
            question_id=answer_data.question_id,
            value=answer_data.value
        )
        db.add(db_answer)
        
    db.commit()
    db.refresh(db_response)
    return db_response

@app.get("/api/forms/{form_id}/responses", response_model=List[schemas.FormSubmissionResponse])
def get_form_responses(form_id: str, db: Session = Depends(get_db)):
    responses = db.query(models.Response).filter(models.Response.form_id == form_id).all()
    return responses
