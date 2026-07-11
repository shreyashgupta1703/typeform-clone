from database import SessionLocal, engine
import models
from models import FormStatus, QuestionType
import uuid

def seed():
    models.Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    
    # Check if we already have forms
    if db.query(models.Form).first():
        print("Database already seeded.")
        return
        
    print("Seeding database...")
    
    # Create Form 1
    form1 = models.Form(
        title="Customer Feedback Survey",
        status=FormStatus.PUBLISHED
    )
    db.add(form1)
    db.flush()
    
    q1 = models.Question(
        form_id=form1.id,
        type=QuestionType.SHORT_TEXT,
        title="What is your name?",
        is_required=True,
        order_index=0
    )
    q2 = models.Question(
        form_id=form1.id,
        type=QuestionType.MULTIPLE_CHOICE,
        title="How did you hear about us?",
        options=["Social Media", "Friend", "Search Engine", "Other"],
        is_required=False,
        order_index=1
    )
    q3 = models.Question(
        form_id=form1.id,
        type=QuestionType.RATING,
        title="How would you rate our service?",
        is_required=True,
        order_index=2
    )
    
    db.add_all([q1, q2, q3])
    db.commit()
    
    # Create Form 2
    form2 = models.Form(
        title="Event Registration",
        status=FormStatus.DRAFT
    )
    db.add(form2)
    db.commit()
    
    print("Database seeded successfully.")
    
if __name__ == "__main__":
    seed()
