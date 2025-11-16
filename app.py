"""
Flask 텍스트 탐지 API 서버
웹 페이지와 REST API를 모두 제공합니다.
"""
from flask import Flask, request, jsonify, render_template
from detector import TextDetector
import logging

app = Flask(__name__)
detector = TextDetector()

# 로깅 설정
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@app.route('/')
def index():
    """메인 웹 페이지"""
    return render_template('index.html')


@app.route('/api/detect', methods=['POST'])
def detect_text():
    """
    텍스트 탐지 API 엔드포인트

    Request Body:
    {
        "text": "분석할 텍스트"
    }

    Response:
    {
        "success": true,
        "data": {
            "language": "korean",
            "stats": {...},
            "inappropriate_content": {...},
            "spam_detection": {...},
            "sentiment": {...},
            "keywords": [...]
        }
    }
    """
    try:
        # JSON 데이터 받기
        data = request.get_json()

        if not data:
            return jsonify({
                'success': False,
                'error': 'No JSON data provided'
            }), 400

        text = data.get('text', '')

        if not text:
            return jsonify({
                'success': False,
                'error': 'Text field is required'
            }), 400

        # 텍스트 분석
        result = detector.analyze(text)

        logger.info(f"Text analyzed - Length: {len(text)}, Language: {result.get('language')}")

        return jsonify({
            'success': True,
            'data': result
        }), 200

    except Exception as e:
        logger.error(f"Error analyzing text: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/health', methods=['GET'])
def health_check():
    """헬스 체크 엔드포인트"""
    return jsonify({
        'status': 'healthy',
        'service': 'Text Detection API',
        'version': '1.0.0'
    }), 200


@app.route('/api/stats', methods=['POST'])
def get_stats():
    """
    텍스트 통계만 반환하는 엔드포인트

    Request Body:
    {
        "text": "분석할 텍스트"
    }
    """
    try:
        data = request.get_json()
        text = data.get('text', '')

        if not text:
            return jsonify({
                'success': False,
                'error': 'Text field is required'
            }), 400

        stats = detector.get_text_stats(text)

        return jsonify({
            'success': True,
            'data': stats
        }), 200

    except Exception as e:
        logger.error(f"Error getting stats: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/sentiment', methods=['POST'])
def get_sentiment():
    """
    감정 분석만 반환하는 엔드포인트

    Request Body:
    {
        "text": "분석할 텍스트"
    }
    """
    try:
        data = request.get_json()
        text = data.get('text', '')

        if not text:
            return jsonify({
                'success': False,
                'error': 'Text field is required'
            }), 400

        sentiment = detector.analyze_sentiment(text)

        return jsonify({
            'success': True,
            'data': sentiment
        }), 200

    except Exception as e:
        logger.error(f"Error analyzing sentiment: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/keywords', methods=['POST'])
def get_keywords():
    """
    키워드 추출만 반환하는 엔드포인트

    Request Body:
    {
        "text": "분석할 텍스트",
        "top_n": 5
    }
    """
    try:
        data = request.get_json()
        text = data.get('text', '')
        top_n = data.get('top_n', 5)

        if not text:
            return jsonify({
                'success': False,
                'error': 'Text field is required'
            }), 400

        keywords = detector.extract_keywords(text, top_n)

        return jsonify({
            'success': True,
            'data': {
                'keywords': [{'word': word, 'count': count} for word, count in keywords]
            }
        }), 200

    except Exception as e:
        logger.error(f"Error extracting keywords: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.errorhandler(404)
def not_found(error):
    """404 에러 핸들러"""
    return jsonify({
        'success': False,
        'error': 'Endpoint not found'
    }), 404


@app.errorhandler(500)
def internal_error(error):
    """500 에러 핸들러"""
    return jsonify({
        'success': False,
        'error': 'Internal server error'
    }), 500


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
