"""
텍스트 탐지 모듈
외부 API를 사용하지 않고 자체 로직으로 텍스트를 분석합니다.
"""
import re
from collections import Counter
from typing import Dict, List, Tuple


class TextDetector:
    """텍스트 콘텐츠 탐지 클래스"""

    def __init__(self):
        # 욕설/부적절한 단어 리스트 (예시)
        self.inappropriate_words = {
            'korean': ['욕설1', '욕설2', '비속어', '혐오'],
            'english': ['spam', 'scam', 'fake', 'abuse']
        }

        # 스팸 패턴
        self.spam_patterns = [
            r'\b\d{3}[-.]?\d{3,4}[-.]?\d{4}\b',  # 전화번호
            r'https?://\S+',  # URL
            r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b',  # 이메일
            r'(\S)\1{4,}',  # 동일 문자 반복
        ]

        # 긍정/부정 키워드 (간단한 감정 분석)
        self.positive_words = ['좋', '훌륭', '감사', '최고', '행복', '사랑', 'good', 'great', 'excellent', 'happy', 'love']
        self.negative_words = ['나쁨', '싫', '최악', '화', '슬픔', 'bad', 'hate', 'terrible', 'angry', 'sad']

    def detect_language(self, text: str) -> str:
        """텍스트 언어 감지"""
        korean_chars = len(re.findall(r'[가-힣]', text))
        english_chars = len(re.findall(r'[a-zA-Z]', text))

        total = korean_chars + english_chars
        if total == 0:
            return "unknown"

        if korean_chars / total > 0.3:
            return "korean"
        elif english_chars / total > 0.5:
            return "english"
        else:
            return "mixed"

    def detect_inappropriate_content(self, text: str) -> Dict:
        """부적절한 콘텐츠 탐지"""
        text_lower = text.lower()
        found_words = []

        for lang, words in self.inappropriate_words.items():
            for word in words:
                if word.lower() in text_lower:
                    found_words.append(word)

        return {
            'has_inappropriate_content': len(found_words) > 0,
            'found_words': found_words,
            'count': len(found_words)
        }

    def detect_spam_patterns(self, text: str) -> Dict:
        """스팸 패턴 탐지"""
        found_patterns = []

        for pattern in self.spam_patterns:
            matches = re.findall(pattern, text)
            if matches:
                found_patterns.append({
                    'pattern': pattern,
                    'matches': matches
                })

        # 대문자 비율 확인
        upper_ratio = sum(1 for c in text if c.isupper()) / max(len(text), 1)
        excessive_caps = upper_ratio > 0.5 and len(text) > 10

        return {
            'is_spam': len(found_patterns) > 0 or excessive_caps,
            'found_patterns': found_patterns,
            'excessive_caps': excessive_caps
        }

    def analyze_sentiment(self, text: str) -> Dict:
        """감정 분석"""
        text_lower = text.lower()

        positive_count = sum(1 for word in self.positive_words if word in text_lower)
        negative_count = sum(1 for word in self.negative_words if word in text_lower)

        total = positive_count + negative_count
        if total == 0:
            sentiment = "neutral"
            score = 0
        else:
            score = (positive_count - negative_count) / total
            if score > 0.2:
                sentiment = "positive"
            elif score < -0.2:
                sentiment = "negative"
            else:
                sentiment = "neutral"

        return {
            'sentiment': sentiment,
            'score': round(score, 2),
            'positive_count': positive_count,
            'negative_count': negative_count
        }

    def extract_keywords(self, text: str, top_n: int = 5) -> List[Tuple[str, int]]:
        """키워드 추출"""
        # 특수문자 제거 및 단어 추출
        words = re.findall(r'\b\w+\b', text.lower())

        # 불용어 제거 (간단한 예시)
        stop_words = {'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
                      '은', '는', '이', '가', '을', '를', '에', '의', '와', '과'}
        words = [w for w in words if w not in stop_words and len(w) > 1]

        # 빈도수 계산
        word_freq = Counter(words)

        return word_freq.most_common(top_n)

    def get_text_stats(self, text: str) -> Dict:
        """텍스트 통계"""
        return {
            'length': len(text),
            'word_count': len(text.split()),
            'line_count': len(text.splitlines()),
            'char_count_no_spaces': len(text.replace(' ', ''))
        }

    def analyze(self, text: str) -> Dict:
        """전체 텍스트 분석"""
        if not text or not text.strip():
            return {
                'error': 'Empty text provided'
            }

        return {
            'language': self.detect_language(text),
            'stats': self.get_text_stats(text),
            'inappropriate_content': self.detect_inappropriate_content(text),
            'spam_detection': self.detect_spam_patterns(text),
            'sentiment': self.analyze_sentiment(text),
            'keywords': self.extract_keywords(text),
            'text_preview': text[:100] + ('...' if len(text) > 100 else '')
        }
