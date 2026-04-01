from datetime import datetime
from flask import Flask, jsonify, request

app = Flask(__name__)


@app.route('/health', methods=['GET'])
def health():
    return jsonify(
        status='ok',
        timestamp=datetime.utcnow().isoformat() + 'Z',
        service='flask-microservice',
    )


@app.route('/search', methods=['GET'])
def search():
    query = request.args.get('q', '').strip()
    return jsonify(
        query=query,
        result='This Flask service is ready to be extended for search or microservice logic.',
    )


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
