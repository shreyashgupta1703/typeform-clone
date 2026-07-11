from pydantic import BaseModel, Field
from typing import List, Optional, Any
from datetime import datetime
from models import FormStatus, QuestionType

class QuestionBase(BaseModel):
    type: QuestionType
    title: str
    description: Optional[str] = None
    is_required: bool = False
    order_index: int = 0
    options: Optional[Any] = None

class QuestionCreate(QuestionBase):
    pass

class QuestionUpdate(BaseModel):
    type: Optional[QuestionType] = None
    title: Optional[str] = None
    description: Optional[str] = None
    is_required: Optional[bool] = None
    order_index: Optional[int] = None
    options: Optional[Any] = None

class QuestionResponse(QuestionBase):
    id: str
    form_id: str

    class Config:
        from_attributes = True

class FormBase(BaseModel):
    title: str

class FormCreate(FormBase):
    pass

class FormUpdate(BaseModel):
    title: Optional[str] = None
    status: Optional[FormStatus] = None

class FormResponse(FormBase):
    id: str
    status: FormStatus
    created_at: datetime
    updated_at: datetime
    questions: List[QuestionResponse] = []

    class Config:
        from_attributes = True

class FormListResponse(FormBase):
    id: str
    status: FormStatus
    created_at: datetime
    updated_at: datetime
    response_count: int = 0

    class Config:
        from_attributes = True

class AnswerBase(BaseModel):
    question_id: str
    value: Any

class AnswerCreate(AnswerBase):
    pass

class AnswerResponse(AnswerBase):
    id: str
    response_id: str

    class Config:
        from_attributes = True

class SubmitResponse(BaseModel):
    answers: List[AnswerCreate]

class FormSubmissionResponse(BaseModel):
    id: str
    form_id: str
    submitted_at: datetime
    answers: List[AnswerResponse] = []

    class Config:
        from_attributes = True
