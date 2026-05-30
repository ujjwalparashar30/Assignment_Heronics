import pandas as pd
import os

def synchronize_telemetry_and_images(telemetry_filepath:str, image_filepath:str):
    try:
        telemetry_df = pd.read_csv(telemetry_filepath)
        images_df = pd.read_csv(image_filepath)
    except FileNotFoundError as e:
        return f"Error loading files: {e}"
    
    if telemetry_df.empty or images_df.empty:
        return "Error: One or both input files contain no valid records."

    telemetry_df['timestamp'] = pd.to_datetime(telemetry_df['timestamp'], utc=True)
    images_df['timestamp'] = pd.to_datetime(images_df['timestamp'], utc=True)

    # Sorting both dataframes
    telemetry_df = telemetry_df.sort_values('timestamp').reset_index(drop=True)
    images_df = images_df.sort_values('timestamp').reset_index(drop=True)

    # Performing asof function to find the telemetry row whose timestamp is mathematically closest to this image's timestamp.
    synchronized_df = pd.merge_asof(
        images_df,
        telemetry_df,
        on='timestamp',
        direction='nearest'
    )

    result_df = synchronized_df[[
        'image_name', 'timestamp', 'lat', 'lon', 'altitude', 'speed', 'battery'
    ]].copy()

    result_df['Time_Diff_ms'] = (
        (synchronized_df['timestamp'] - images_df['timestamp'])
        .abs()
        .dt.total_seconds() * 1000
    ).astype(int)

    result_df.rename(columns={
        'image_name': 'Image',
        'timestamp': 'Timestamp',
        'lat': 'Latitude',
        'lon': 'Longitude',
        'altitude': 'Depth',
        'speed': 'Speed',
        'battery': 'Battery'
    }, inplace=True)

    return result_df

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

telemetry_path = os.path.join(BASE_DIR, "..", "data", "telemetry.csv")
images_path = os.path.join(BASE_DIR, "..", "data", "image_timestamps.csv")

sync_data = synchronize_telemetry_and_images(telemetry_path, images_path)

# Printing it as a clean table
print("Synchronized Camera & Telemetry Data:")
print("-" * 80)
print(sync_data.to_string(index=False))
print("-" * 80)

# Exporting it to JSON for using it in task 3

output_path = os.path.join(BASE_DIR, "synchronized_data.json")

sync_data.to_json(
    output_path,
    orient="records",
    date_format="iso"
)

print("\nData successfully exported to synchronized_data.json!")