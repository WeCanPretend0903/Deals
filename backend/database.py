import sqlite3

def get_db_connection():
    """Connect to the local database file."""
    conn = sqlite3.connect('hyperlocal.db')
    conn.row_factory = sqlite3.Row # Allows accessing columns by name
    return conn

def init_db():
    """Create the tables if they don't exist."""
    conn = get_db_connection()
    with conn:
        # 1. Create a table for Business Accounts
        conn.execute('''
            CREATE TABLE IF NOT EXISTS businesses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                store_name TEXT NOT NULL,
                category TEXT
            )
        ''')
        
        # 2. Create a table for Deals that belongs to a Business
        conn.execute('''
            CREATE TABLE IF NOT EXISTS deals (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                business_id INTEGER NOT NULL,
                item_description TEXT NOT NULL,
                original_price REAL,
                discounted_price REAL NOT NULL,
                image_url TEXT,
                latitude REAL,
                longitude REAL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (business_id) REFERENCES businesses (id)
            )
        ''')
    conn.close()
    print("Database initialized successfully.")
