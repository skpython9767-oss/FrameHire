from pydantic import BaseModel

class FreelancerProfileCreate(BaseModel):
    bio : str
    skills : str
    experience_years : int
    portfolio_link : str
    price_per_project : int
    category : str | None

class FreelancerProfileResponse(BaseModel):
    id : int
    bio : str
    skills : str
    experience_years : int
    portfolio_link : str
    price_per_project : int
    category : str | None
    is_available : bool

    class Config:
        from_attributes = True