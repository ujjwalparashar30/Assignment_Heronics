import pandas as pd
import math
import os
import json

def calculate_haversine(lat1, lon1, lat2, lon2):
    #earth's radius in km
    R = 6371.0

    # Converting latitude and longitude from degrees to radians
    lat1_rad = math.radians(lat1)
    lon1_rad = math.radians(lon1)
    lat2_rad = math.radians(lat2)
    lon2_rad = math.radians(lon2)

    # calculating differeces in coordinates
    dif_lon = lon2_rad - lon1_rad
    dif_lat = lat2_rad - lat1_rad

    # Haversine formula
    a = math.sin(dif_lat / 2)**2 + math.cos(lat1_rad) * math.cos(lat2_rad) * math.sin(dif_lon / 2)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    distance = R*c
    return distance

def process_telemetry(filepath : str):
    try :
        df = pd.read_csv(filepath)
    except FileNotFoundError :
        return "Error : File not found."
    
    # Handling missing or inconsistent records or data
    # If a row doesn't have a timestamp, lat or lon, e can't use it for our main caluclations

    df = df.dropna(subset=['timestamp', 'lat', 'lon', 'packet_id'])

    df['timestamp'] = pd.to_datetime(df['timestamp'], utc=True)
    df = df.sort_values(by='timestamp').reset_index(drop=True)

    if df.empty:
        return "Error: No valid telemetry records found."

    # Calculating mission duration
    start_time = df['timestamp'].min()
    end_time = df['timestamp'].max()
    mission_duration = end_time - start_time

    # Calculating speeds
    max_speed = df['speed'].dropna().max()
    avg_speed = df['speed'].dropna().mean()

    # Calculating total distance
    total_distance_km = 0.0
    for i in range(1, len(df)):
        lat1, lon1 = df.iloc[i-1]['lat'], df.iloc[i-1]['lon']
        lat2, lon2 = df.iloc[i]['lat'], df.iloc[i]['lon']
        total_distance_km += calculate_haversine(lat1, lon1, lat2, lon2)

    # Calculating Packet Loss Statistics
    first_packet = df['packet_id'].min()
    last_packet = df['packet_id'].max()
    expected_packets = int(last_packet - first_packet + 1)
    received_packets = len(df['packet_id'].unique())
    missing_packets = expected_packets - received_packets
    packet_loss_percentage = (missing_packets / expected_packets) * 100

    # Determining Communication Health
    if packet_loss_percentage == 0 : status = 'EXCELLENT'
    elif packet_loss_percentage < 5 : status = 'GOOD'
    elif packet_loss_percentage < 15 : status = 'DEGRADED'
    else : status = 'POOR'

    return {
        "Mission Duration": str(mission_duration).split('.')[0], 
        "Total Distance Travelled (km)": round(total_distance_km, 3),
        "Average Speed (m/s)": round(avg_speed, 2),
        "Maximum Speed (m/s)": round(max_speed, 2),
        "Packets Received": received_packets,
        "Packets Missing": missing_packets,
        "Packet Loss (%)": round(packet_loss_percentage, 2),
        "Communication Status": status
    }

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
file_path = os.path.join(BASE_DIR, "../data/telemetry.csv")
    
summary = process_telemetry(file_path)

if isinstance(summary, dict):
    print("Mission Summary")
    print(f"Mission Duration: {summary['Mission Duration']}")
    print(f"Total Distance Travelled: {summary['Total Distance Travelled (km)']} km")
    print(f"Average Speed: {summary['Average Speed (m/s)']} m/s")
    print(f"Maximum Speed: {summary['Maximum Speed (m/s)']} m/s")
    print("\nCommunication Summary")
    print(f"Packets Received: {summary['Packets Received']}")
    print(f"Packets Missing: {summary['Packets Missing']}")
    print(f"Packet Loss: {summary['Packet Loss (%)']}%")
    print(f"Communication Status: {summary['Communication Status']}")
else:
    print(summary)

# Exporting it to JSON for using it in task 3

output_path = os.path.join(BASE_DIR, "mission_summary.json")

with open(output_path, "w") as json_file:
    json.dump(summary, json_file, indent=4)

print("\nData successfully exported to mission_summary.json!")