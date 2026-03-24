from flask import Flask, render_template, jsonify, request
import requests
import random
from datetime import datetime, timedelta

app = Flask(__name__)

# RECOMMENDED: Get a free key at https://api.nasa.gov/ and replace 'DEMO_KEY'
NASA_API_URL = "https://api.nasa.gov/planetary/apod"
API_KEY = "AT3XW0VmoTzD57tekGTefGHw6mbZSR3gSexVmiAe" 

def get_random_date():
    start = datetime(1995, 6, 16)
    end = datetime.now()
    return (start + timedelta(days=random.randrange((end - start).days))).strftime('%Y-%m-%d')

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/get_astronomy_data')
def get_astronomy_data():
    mode = request.args.get('mode', 'today')
    selected_date = request.args.get('date')
    
    # Determine the target date
    if selected_date:
        target_date = selected_date
    elif mode == 'random':
        target_date = get_random_date()
    else:
        target_date = datetime.now().strftime('%Y-%m-%d')
    
    def fetch_from_nasa(date_str):
        return requests.get(NASA_API_URL, params={'api_key': API_KEY, 'date': date_str}, timeout=10)

    try:
        response = fetch_from_nasa(target_date)
        
        # FALLBACK: If "today" is not yet available (404/400), try yesterday
        if response.status_code != 200 and mode == 'today':
            yesterday = (datetime.now() - timedelta(days=1)).strftime('%Y-%m-%d')
            response = fetch_from_nasa(yesterday)

        data = response.json()
        
        if response.status_code != 200:
            # Send the specific NASA error message to the frontend for debugging
            return jsonify({"error": data.get("msg", "NASA API Limit Reached or Invalid Request")}), response.status_code
            
        return jsonify(data)

    except requests.exceptions.ConnectionError:
        return jsonify({"error": "System Offline: Could not connect to NASA servers."}), 503
    except Exception as e:
        return jsonify({"error": f"Transmission Failure: {str(e)}"}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)