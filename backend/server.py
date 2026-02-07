from flask import Flask, jsonify, request
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from database import get_db_connection
import sqlite3

app = Flask(__name__)
CORS(app)

@app.route('/')
def home():
    return "Backend is running! Go to /deals to see data."

# Fetch real deals from DB
@app.route('/deals')
def get_deals():
    conn = get_db_connection()
    # Join with businesses to get store name
    deals_data = conn.execute('''
        SELECT d.*, b.store_name, b.category 
        FROM deals d 
        JOIN businesses b ON d.business_id = b.id
        ORDER BY d.created_at DESC
    ''').fetchall()
    conn.close()
    
    features = []
    for deal in deals_data:
        features.append({
            "type": "Feature",
            "geometry": {
                "type": "Point",
                "coordinates": [deal['longitude'], deal['latitude']]
            },
            "properties": {
                "id": f"deal-{deal['id']}",
                "storeName": deal['store_name'],
                "itemDescription": deal['item_description'],
                "originalPrice": deal['original_price'],
                "discountedPrice": deal['discounted_price'],
                "discountPercentage": int(((deal['original_price'] - deal['discounted_price']) / deal['original_price']) * 100) if deal['original_price'] else 0,
                "category": deal['category'],
                "imageUrl": deal['image_url'] or f"https://picsum.photos/300/200?random={deal['id']}"
            }
        })

    return jsonify({
        "type": "FeatureCollection",
        "features": features
    })

@app.route('/deals', methods=['POST'])
def create_deal():
    data = request.get_json()
    business_id = data.get('businessId')
    item_description = data.get('itemDescription')
    original_price = data.get('originalPrice')
    discounted_price = data.get('discountedPrice')
    latitude = data.get('latitude')
    longitude = data.get('longitude')
    
    if not all([business_id, item_description, discounted_price, latitude, longitude]):
        return jsonify({'error': 'Missing required fields'}), 400
        
    conn = get_db_connection()
    conn.execute('''
        INSERT INTO deals (business_id, item_description, original_price, discounted_price, latitude, longitude)
        VALUES (?, ?, ?, ?, ?, ?)
    ''', (business_id, item_description, original_price, discounted_price, latitude, longitude))
    conn.commit()
    conn.close()
    
    return jsonify({'message': 'Deal created successfully'}), 201

@app.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    store_name = data.get('storeName')
    category = data.get('category', 'retail')
    
    if not username or not password or not store_name:
        return jsonify({'error': 'Missing required fields'}), 400
        
    hashed_password = generate_password_hash(password)
    
    conn = get_db_connection()
    try:
        conn.execute(
            'INSERT INTO businesses (username, password_hash, store_name, category) VALUES (?, ?, ?, ?)',
            (username, hashed_password, store_name, category)
        )
        conn.commit()
    except sqlite3.IntegrityError:
        return jsonify({'error': 'Username already exists'}), 409
    finally:
        conn.close()
        
    return jsonify({'message': 'Business registered successfully'}), 201

@app.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    
    conn = get_db_connection()
    user = conn.execute('SELECT * FROM businesses WHERE username = ?', (username,)).fetchone()
    conn.close()
    
    if user is None or not check_password_hash(user['password_hash'], password):
        return jsonify({'error': 'Invalid username or password'}), 401
        
    return jsonify({
        'message': 'Login successful',
        'businessId': user['id'],
        'storeName': user['store_name']
    }), 200

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5001, ssl_context='adhoc')