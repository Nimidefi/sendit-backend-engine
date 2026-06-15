# app/services/maps.py
import httpx
from fastapi import HTTPException, status

async def geocode_address(client: httpx.AsyncClient, address: str) -> tuple[float, float]:
    """
    Converts a text address into (longitude, latitude) using OpenStreetMap's Nominatim.
    """
    url = "https://nominatim.openstreetmap.org/search"
    params = {
        "q": address,
        "format": "json",
        "limit": 1
    }
    headers = {
        # Nominatim requires a custom User-Agent for their free API to prevent spam
        "User-Agent": "OndoLogisticsApp/1.0 (dev@ondologistics.com)"
    }
    
    response = await client.get(url, params=params, headers=headers)
    response.raise_for_status()
    data = response.json()
    
    if not data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Could not find GPS coordinates for address: '{address}'. Try being more specific (e.g., include 'Akure, Nigeria')."
        )
        
    # We must return longitude first, then latitude, because OSRM requires that order
    return float(data[0]["lon"]), float(data[0]["lat"])

async def get_driving_distance(origin: str, destination: str) -> float:
    """
    Calculates driving distance using the free Open Source Routing Machine (OSRM).
    """
    async with httpx.AsyncClient() as client:
        try:
            # 1. Convert text addresses to GPS coordinates
            lon1, lat1 = await geocode_address(client, origin)
            lon2, lat2 = await geocode_address(client, destination)
            
            # 2. Ask OSRM for the driving distance between these coordinates
            # OSRM format requires: {longitude},{latitude};{longitude},{latitude}
            osrm_url = f"http://router.project-osrm.org/route/v1/driving/{lon1},{lat1};{lon2},{lat2}"
            
            # We just need the distance, not the complex map drawing instructions
            params = {"overview": "false"} 
            
            route_response = await client.get(osrm_url, params=params)
            route_response.raise_for_status()
            route_data = route_response.json()
            
            if route_data.get("code") != "Ok":
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Could not calculate a valid driving route between these locations."
                )
                
            # OSRM returns distance in meters. Convert to kilometers.
            distance_meters = route_data["routes"][0]["distance"]
            return distance_meters / 1000.0
            
        except httpx.RequestError as e:
            print(f"Network error: {e}")
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE, 
                detail="Could not connect to the open-source mapping servers."
            )