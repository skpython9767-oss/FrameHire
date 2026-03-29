from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models.user import User
from app.models.freelancer_profile import FreelancerProfile
from app.schemas.freelancer_profile import FreelancerProfileCreate, FreelancerProfileResponse
from app.core.jwt_logic_code import get_current_user
from typing import Annotated

router = APIRouter(prefix="/freelancer", tags=["Freelancer"])

@router.post("/profile", response_model = FreelancerProfileResponse)
def create_profile(profile : FreelancerProfileCreate ,db : Session = Depends(get_db), current_user = Depends(get_current_user)):
    if current_user.role != "freelancer":
        raise HTTPException(status_code=403, detail = "Only Freelancers Allowed")
    
    existing_profile = db.query(FreelancerProfile).filter(FreelancerProfile.user_id == current_user.id).first()

    if existing_profile:
        raise HTTPException(status_code=400, detail="Profile Already Exists")
    
    new_profile = FreelancerProfile(
        user_id = current_user.id,
        bio = profile.bio,
        skills = profile.skills,
        experience_years = profile.experience_years,
        portfolio_link = profile.portfolio_link,
        price_per_project = profile.price_per_project,
        category = profile.category
    )

    db.add(new_profile)
    db.commit()
    db.refresh(new_profile)

    return new_profile

@router.get("/me")
def get_my_profile(
    db : Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    profile = db.query(FreelancerProfile).filter(FreelancerProfile.user_id == current_user.id).first()

    if not profile:
        return {"profile_completed" : False}
    return {
        "profile_completed" : True,
        "profile" : profile
    }


@router.get("/profile/{profile_id}", response_model = FreelancerProfileResponse)
def get_freelancer_profile(profile_id : int, db : Session = Depends(get_db)):
    profile = db.query(FreelancerProfile).filter(FreelancerProfile.id == profile_id).first()

    if not profile:
        raise HTTPException(status_code=404, detail = "Profile Not found")
    
    return profile

@router.get("/", response_model = list[FreelancerProfileResponse])
def get_all_freelancers(db: Session = Depends(get_db), min_price : int = None, max_price : int = None, is_available : bool = None, category : str = None):
    
    freelancers = db.query(FreelancerProfile)

    if min_price is not None:
        freelancers =  freelancers.filter(FreelancerProfile.price_per_project >= min_price)

    if max_price is not None:
        freelancers =  freelancers.filter(FreelancerProfile.price_per_project <= min_price)

    if is_available is not None:
        freelancers = freelancers.filter(FreelancerProfile.is_available == is_available)

    if category is not None:
        freelancers = freelancers.filter(FreelancerProfile.category == category)

    return freelancers



