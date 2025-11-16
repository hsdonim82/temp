# 텍스트 탐지 시스템 (Text Detection System)

Flask 기반 텍스트 분석 및 탐지 서비스입니다. 외부 API 없이 자체 로직으로 텍스트를 분석합니다.

## 주요 기능

- **언어 감지**: 한국어, 영어, 혼합 언어 자동 감지
- **텍스트 통계**: 길이, 단어 수, 줄 수 등 기본 통계
- **감정 분석**: 긍정/부정/중립 감정 분석
- **스팸 탐지**: 전화번호, URL, 이메일, 반복 문자 패턴 탐지
- **부적절한 콘텐츠 탐지**: 욕설 및 부적절한 단어 필터링
- **키워드 추출**: 텍스트에서 주요 키워드 추출

## 프로젝트 구조

```
.
├── app.py                 # Flask 메인 애플리케이션
├── detector.py            # 텍스트 탐지 로직
├── requirements.txt       # Python 의존성
├── templates/
│   └── index.html        # 웹 UI
└── static/
    ├── style.css         # 스타일시트
    └── script.js         # 프론트엔드 로직
```

## 설치 방법

### 1. 저장소 클론

```bash
git clone <repository-url>
cd <repository-directory>
```

### 2. 가상환경 생성 (선택사항)

```bash
python -m venv venv
source venv/bin/activate  # Linux/Mac
# 또는
venv\Scripts\activate  # Windows
```

### 3. 의존성 설치

```bash
pip install -r requirements.txt
```

## 실행 방법

```bash
python app.py
```

서버가 시작되면 브라우저에서 `http://localhost:5000` 에 접속하세요.

## API 사용법

### 1. 전체 텍스트 분석

**Endpoint**: `POST /api/detect`

**Request**:
```json
{
  "text": "분석할 텍스트를 입력하세요"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "language": "korean",
    "stats": {
      "length": 100,
      "word_count": 15,
      "line_count": 3,
      "char_count_no_spaces": 85
    },
    "inappropriate_content": {
      "has_inappropriate_content": false,
      "found_words": [],
      "count": 0
    },
    "spam_detection": {
      "is_spam": false,
      "found_patterns": [],
      "excessive_caps": false
    },
    "sentiment": {
      "sentiment": "positive",
      "score": 0.5,
      "positive_count": 3,
      "negative_count": 1
    },
    "keywords": [
      ["텍스트", 5],
      ["분석", 3]
    ],
    "text_preview": "분석할 텍스트를 입력하세요..."
  }
}
```

### 2. 텍스트 통계

**Endpoint**: `POST /api/stats`

**Request**:
```json
{
  "text": "분석할 텍스트"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "length": 100,
    "word_count": 15,
    "line_count": 3,
    "char_count_no_spaces": 85
  }
}
```

### 3. 감정 분석

**Endpoint**: `POST /api/sentiment`

**Request**:
```json
{
  "text": "오늘은 정말 좋은 날이에요!"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "sentiment": "positive",
    "score": 0.8,
    "positive_count": 2,
    "negative_count": 0
  }
}
```

### 4. 키워드 추출

**Endpoint**: `POST /api/keywords`

**Request**:
```json
{
  "text": "텍스트 분석 시스템입니다. 텍스트를 분석합니다.",
  "top_n": 5
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "keywords": [
      {"word": "텍스트", "count": 2},
      {"word": "분석", "count": 2},
      {"word": "시스템", "count": 1}
    ]
  }
}
```

### 5. 헬스 체크

**Endpoint**: `GET /api/health`

**Response**:
```json
{
  "status": "healthy",
  "service": "Text Detection API",
  "version": "1.0.0"
}
```

## cURL 예제

### 전체 분석
```bash
curl -X POST http://localhost:5000/api/detect \
  -H "Content-Type: application/json" \
  -d '{"text": "안녕하세요. 텍스트 분석 시스템입니다."}'
```

### 감정 분석
```bash
curl -X POST http://localhost:5000/api/sentiment \
  -H "Content-Type: application/json" \
  -d '{"text": "오늘은 정말 좋은 날이에요!"}'
```

### 키워드 추출
```bash
curl -X POST http://localhost:5000/api/keywords \
  -H "Content-Type: application/json" \
  -d '{"text": "Python Flask 웹 개발 프로젝트", "top_n": 3}'
```

## 웹 UI 사용법

1. 브라우저에서 `http://localhost:5000` 접속
2. 텍스트 입력란에 분석할 텍스트 입력
3. 원하는 분석 버튼 클릭:
   - **전체 분석**: 모든 분석 결과 표시
   - **통계만**: 텍스트 통계만 표시
   - **감정 분석**: 감정 분석만 표시
   - **키워드 추출**: 키워드만 표시
4. 결과 확인

**단축키**: `Ctrl + Enter` - 전체 분석 실행

## 커스터마이징

### 부적절한 단어 추가

`detector.py` 파일에서 `inappropriate_words` 딕셔너리를 수정하세요:

```python
self.inappropriate_words = {
    'korean': ['욕설1', '욕설2', '비속어', '혐오'],
    'english': ['spam', 'scam', 'fake', 'abuse']
}
```

### 긍정/부정 키워드 추가

`detector.py` 파일에서 `positive_words`와 `negative_words` 리스트를 수정하세요:

```python
self.positive_words = ['좋', '훌륭', '감사', '최고', ...]
self.negative_words = ['나쁨', '싫', '최악', '화', ...]
```

## 기술 스택

- **Backend**: Flask 3.0.0
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Language**: Python 3.7+

## 특징

- 외부 API 의존성 없음 (완전 자체 구현)
- 경량화된 구조
- RESTful API 설계
- 반응형 웹 UI
- 실시간 텍스트 분석

## 라이선스

MIT License

## 기여

이슈 및 풀 리퀘스트를 환영합니다!

## 주의사항

- 이 시스템은 기본적인 텍스트 분석 기능을 제공합니다
- 부적절한 단어 필터링은 완벽하지 않을 수 있습니다
- 프로덕션 환경에서는 추가적인 보안 설정이 필요합니다
- 대용량 텍스트 처리시 성능 최적화가 필요할 수 있습니다
