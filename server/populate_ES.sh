#!/usr/bin/env bash

# Script to populate ZincSearch with initial data
# Reads configuration from .env file

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ENV_FILE="${SCRIPT_DIR}/.env"

# Function to load .env file
load_env() {
    if [ -f "$ENV_FILE" ]; then
        echo "📄 Loading environment from: $ENV_FILE"
        # Export variables from .env file
        # This handles comments and empty lines
        export $(grep -v '^#' "$ENV_FILE" | grep -v '^$' | xargs)
        echo "✅ Environment loaded"
    else
        echo "⚠️  Warning: .env file not found at $ENV_FILE"
        echo "   Using default values or existing environment variables"
    fi
    echo ""
}

# Load environment variables
load_env

# ZincSearch Configuration (with fallback defaults)
ZINC_URL="${ZINC_URL:-http://localhost:4080}"
ZINC_USER="${ZINC_USER:-admin}"
ZINC_PASSWORD="${ZINC_PASSWORD:-Complexpass#123}"

echo "🚀 Populating ZincSearch with initial data..."
echo "📍 ZincSearch URL: $ZINC_URL"
echo "👤 User: $ZINC_USER"
echo ""

# Function to create index if it doesn't exist
create_index_if_not_exists() {
    local index_name=$1
    echo "📦 Checking index: $index_name"

    # Check if index exists
    status_code=$(curl -s -o /dev/null -w "%{http_code}" \
        -u "$ZINC_USER:$ZINC_PASSWORD" \
        "$ZINC_URL/api/index/$index_name")

    if [ "$status_code" -eq 404 ]; then
        echo "   Creating index: $index_name"
        response=$(curl -s -u "$ZINC_USER:$ZINC_PASSWORD" \
            -X POST "$ZINC_URL/api/index" \
            -H "Content-Type: application/json" \
            -d "{
                \"name\": \"$index_name\",
                \"storage_type\": \"disk\"
            }")

        if [ $? -eq 0 ]; then
            echo "   ✅ Index created: $index_name"
        else
            echo "   ❌ Failed to create index: $index_name"
            echo "   Response: $response"
            return 1
        fi
    elif [ "$status_code" -eq 200 ]; then
        echo "   ℹ️  Index already exists: $index_name"
    else
        echo "   ❌ Unexpected status code: $status_code"
        return 1
    fi
}

# Function to insert document
insert_document() {
    local index=$1
    local id=$2
    local data=$3

    response=$(curl -s -u "$ZINC_USER:$ZINC_PASSWORD" \
        -X PUT "$ZINC_URL/api/$index/_doc/$id" \
        -H "Content-Type: application/json" \
        -d "$data")

    if [ $? -eq 0 ]; then
        return 0
    else
        echo "   ❌ Failed to insert document $id into $index"
        echo "   Response: $response"
        return 1
    fi
}

# Function to bulk insert documents
bulk_insert() {
    local index=$1
    local data=$2

    response=$(echo "$data" | curl -s -u "$ZINC_USER:$ZINC_PASSWORD" \
        -X POST "$ZINC_URL/api/_bulkv2" \
        -H "Content-Type: application/json" \
        -d @-)

    if [ $? -eq 0 ]; then
        return 0
    else
        echo "   ❌ Failed to bulk insert into $index"
        echo "   Response: $response"
        return 1
    fi
}

# Test connection to ZincSearch
echo "🔌 Testing connection to ZincSearch..."
connection_test=$(curl -s -o /dev/null -w "%{http_code}" \
    -u "$ZINC_USER:$ZINC_PASSWORD" \
    "$ZINC_URL/version")

if [ "$connection_test" -ne 200 ]; then
    echo "❌ Failed to connect to ZincSearch at $ZINC_URL"
    echo "   Status code: $connection_test"
    echo "   Please check:"
    echo "   1. ZincSearch is running"
    echo "   2. ZINC_URL is correct in .env file"
    echo "   3. ZINC_USER and ZINC_PASSWORD are correct"
    exit 1
fi
echo "✅ Connected to ZincSearch"
echo ""

# Create indices
echo "📋 Creating indices..."
create_index_if_not_exists "cards" || exit 1
create_index_if_not_exists "directories" || exit 1
create_index_if_not_exists "settings" || exit 1
echo ""

# Populate Cards index
echo "💳 Populating cards index..."
bulk_insert "cards" '{
    "index": "cards",
    "records": [
        {
            "_id": "1",
            "cardorder": "1",
            "category": "photos",
            "caption": "Unprocessed",
            "cardimageid": "system/photos.png",
            "query": "unprocessed",
            "desc": ""
        },
        {
            "_id": "2",
            "cardorder": "2",
            "category": "photos",
            "caption": "All",
            "cardimageid": "system/photos.png",
            "query": "all",
            "desc": "shows all photos"
        },
        {
            "_id": "3",
            "cardorder": "3",
            "category": "photos",
            "caption": "Album 1",
            "cardimageid": "system/photos.png",
            "query": "album1",
            "desc": ""
        }
    ]
}' && echo "   ✅ Cards populated (3 documents)" || echo "   ❌ Failed to populate cards"

# Populate Directories index
echo "📁 Populating directories index..."
bulk_insert "directories" '{
    "index": "directories",
    "records": [
        {
            "_id": "1",
            "sequence": "1",
            "categories": "photos",
            "default_caption": "Unprocessed",
            "disp_imageid": "system/photos.png",
            "name": "unprocessed",
            "desc": ""
        },
        {
            "_id": "2",
            "sequence": "2",
            "categories": "photos",
            "default_caption": "All",
            "disp_imageid": "system/photos.png",
            "name": "all",
            "desc": "shows all photos"
        },
        {
            "_id": "3",
            "sequence": "3",
            "categories": "photos",
            "default_caption": "Album 1",
            "disp_imageid": "system/photos.png",
            "name": "album1",
            "desc": ""
        },
        {
            "_id": "4",
            "sequence": "1",
            "categories": "digitallibrary",
            "default_caption": "All",
            "disp_imageid": "system/DigitalLibrary.png",
            "name": "all",
            "desc": ""
        }
    ]
}' && echo "   ✅ Directories populated (4 documents)" || echo "   ❌ Failed to populate directories"

# Populate Settings index
echo "⚙️  Populating settings index..."
bulk_insert "settings" '{
    "index": "settings",
    "records": [
        {
            "_id": "generalsettings",
            "order": "1",
            "category": "General Settings",
            "items": [
                {"hostname": "MyHomeServer"},
                {"Device EMail": "govind.avireddi@gmail.com"}
            ]
        },
        {
            "_id": "socialnetworks",
            "order": "2",
            "category": "Social Networks Connections",
            "socialnetworks": []
        },
        {
            "_id": "storagesettings",
            "order": "3",
            "category": "Storage",
            "storage": []
        }
    ]
}' && echo "   ✅ Settings populated (3 documents)" || echo "   ❌ Failed to populate settings"

echo ""
echo "✅ ZincSearch population completed successfully!"
echo ""
echo "📊 Summary:"
echo "   - Cards: 3 documents"
echo "   - Directories: 4 documents"
echo "   - Settings: 3 documents"
echo "   - Total: 10 documents"
echo ""
echo "💡 You can verify the data with:"
echo "   ./verify_zinc.sh"