from sqlalchemy import Column, String, Integer, ForeignKey, Text, Boolean, DateTime
from sqlalchemy.orm import relationship
import uuid
from sqlalchemy.dialects.postgresql import UUID
from app.db.database import Base
from sqlalchemy.sql import func


class FreelancerProfile(Base):
    __tablename__ = "freelancer_profiles"

    id = Column(Integer, primary_key=True)  
    user_id = Column(UUID(as_uuid=True), ForeignKey("Users.id"))
    bio = Column(String)
    skills = Column(String)
    experience_years = Column(Integer)
    portfolio_link = Column(String)
    price_per_project = Column(Integer)
    category = Column(String, nullable=True)
    is_available = Column(Boolean, default=True)
    