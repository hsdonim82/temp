// API 호출 함수
async function callAPI(endpoint, text, extraData = {}) {
    const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            text: text,
            ...extraData
        }),
    });

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
}

// 결과 표시 함수
function showResults() {
    document.getElementById('resultsSection').style.display = 'block';
}

function hideAllCards() {
    const cards = document.querySelectorAll('.result-card');
    cards.forEach(card => card.style.display = 'none');
}

function showError(message) {
    const errorDiv = document.getElementById('error');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    setTimeout(() => {
        errorDiv.style.display = 'none';
    }, 5000);
}

function showLoading(show) {
    document.getElementById('loading').style.display = show ? 'block' : 'none';
}

// 언어 표시
function displayLanguage(language) {
    const languageMap = {
        'korean': '한국어',
        'english': '영어',
        'mixed': '혼합',
        'unknown': '알 수 없음'
    };

    const card = document.getElementById('languageCard');
    const result = document.getElementById('languageResult');

    result.innerHTML = `
        <span class="badge badge-info">${languageMap[language] || language}</span>
    `;

    card.style.display = 'block';
}

// 통계 표시
function displayStats(stats) {
    const card = document.getElementById('statsCard');
    const result = document.getElementById('statsResult');

    result.innerHTML = `
        <div class="stat-grid">
            <div class="stat-item">
                <div class="stat-label">전체 길이</div>
                <div class="stat-value">${stats.length}</div>
            </div>
            <div class="stat-item">
                <div class="stat-label">단어 수</div>
                <div class="stat-value">${stats.word_count}</div>
            </div>
            <div class="stat-item">
                <div class="stat-label">줄 수</div>
                <div class="stat-value">${stats.line_count}</div>
            </div>
            <div class="stat-item">
                <div class="stat-label">문자 수 (공백 제외)</div>
                <div class="stat-value">${stats.char_count_no_spaces}</div>
            </div>
        </div>
    `;

    card.style.display = 'block';
}

// 감정 분석 표시
function displaySentiment(sentiment) {
    const card = document.getElementById('sentimentCard');
    const result = document.getElementById('sentimentResult');

    const sentimentMap = {
        'positive': { label: '긍정적', class: 'sentiment-positive', emoji: '😊' },
        'negative': { label: '부정적', class: 'sentiment-negative', emoji: '😢' },
        'neutral': { label: '중립적', class: 'sentiment-neutral', emoji: '😐' }
    };

    const info = sentimentMap[sentiment.sentiment] || sentimentMap['neutral'];
    const percentage = Math.abs(sentiment.score) * 100;

    result.innerHTML = `
        <div style="text-align: center; margin-bottom: 20px;">
            <span style="font-size: 3em;">${info.emoji}</span>
            <p style="font-size: 1.2em; font-weight: bold; margin-top: 10px;">${info.label}</p>
        </div>
        <div class="sentiment-bar">
            <div class="${info.class} sentiment-fill" style="width: ${percentage}%;">
                ${sentiment.score}
            </div>
        </div>
        <div class="stat-grid" style="margin-top: 20px;">
            <div class="stat-item">
                <div class="stat-label">긍정 단어</div>
                <div class="stat-value">${sentiment.positive_count}</div>
            </div>
            <div class="stat-item">
                <div class="stat-label">부정 단어</div>
                <div class="stat-value">${sentiment.negative_count}</div>
            </div>
        </div>
    `;

    card.style.display = 'block';
}

// 스팸 탐지 표시
function displaySpam(spamData) {
    const card = document.getElementById('spamCard');
    const result = document.getElementById('spamResult');

    let content = '';

    if (spamData.is_spam) {
        content += `<span class="badge badge-danger">스팸 감지됨</span><br><br>`;

        if (spamData.excessive_caps) {
            content += `<p>⚠️ 과도한 대문자 사용 감지</p>`;
        }

        if (spamData.found_patterns.length > 0) {
            content += `<p><strong>발견된 패턴:</strong></p><ul>`;
            spamData.found_patterns.forEach(pattern => {
                content += `<li>${pattern.matches.join(', ')}</li>`;
            });
            content += `</ul>`;
        }
    } else {
        content = `<span class="badge badge-success">스팸 아님</span>`;
    }

    result.innerHTML = content;
    card.style.display = 'block';
}

// 부적절한 콘텐츠 표시
function displayInappropriate(data) {
    const card = document.getElementById('inappropriateCard');
    const result = document.getElementById('inappropriateResult');

    let content = '';

    if (data.has_inappropriate_content) {
        content += `<span class="badge badge-danger">부적절한 콘텐츠 발견</span><br><br>`;
        content += `<p><strong>발견된 단어 수:</strong> ${data.count}</p>`;
        if (data.found_words.length > 0) {
            content += `<p><strong>발견된 단어:</strong> ${data.found_words.join(', ')}</p>`;
        }
    } else {
        content = `<span class="badge badge-success">부적절한 콘텐츠 없음</span>`;
    }

    result.innerHTML = content;
    card.style.display = 'block';
}

// 키워드 표시
function displayKeywords(keywords) {
    const card = document.getElementById('keywordsCard');
    const result = document.getElementById('keywordsResult');

    if (keywords.length === 0) {
        result.innerHTML = '<p>추출된 키워드가 없습니다.</p>';
    } else {
        let content = '<div class="keyword-list">';
        keywords.forEach(([word, count]) => {
            content += `<span class="keyword-tag">${word} (${count})</span>`;
        });
        content += '</div>';
        result.innerHTML = content;
    }

    card.style.display = 'block';
}

// 전체 분석
async function analyzeText() {
    const text = document.getElementById('textInput').value.trim();

    if (!text) {
        showError('텍스트를 입력해주세요.');
        return;
    }

    try {
        showLoading(true);
        hideAllCards();

        const response = await callAPI('/api/detect', text);

        if (response.success) {
            const data = response.data;

            showResults();
            displayLanguage(data.language);
            displayStats(data.stats);
            displaySentiment(data.sentiment);
            displaySpam(data.spam_detection);
            displayInappropriate(data.inappropriate_content);
            displayKeywords(data.keywords);
        } else {
            showError(response.error || '분석 중 오류가 발생했습니다.');
        }
    } catch (error) {
        showError('API 호출 중 오류가 발생했습니다: ' + error.message);
    } finally {
        showLoading(false);
    }
}

// 통계만 분석
async function analyzeStats() {
    const text = document.getElementById('textInput').value.trim();

    if (!text) {
        showError('텍스트를 입력해주세요.');
        return;
    }

    try {
        showLoading(true);
        hideAllCards();

        const response = await callAPI('/api/stats', text);

        if (response.success) {
            showResults();
            displayStats(response.data);
        } else {
            showError(response.error || '분석 중 오류가 발생했습니다.');
        }
    } catch (error) {
        showError('API 호출 중 오류가 발생했습니다: ' + error.message);
    } finally {
        showLoading(false);
    }
}

// 감정만 분석
async function analyzeSentiment() {
    const text = document.getElementById('textInput').value.trim();

    if (!text) {
        showError('텍스트를 입력해주세요.');
        return;
    }

    try {
        showLoading(true);
        hideAllCards();

        const response = await callAPI('/api/sentiment', text);

        if (response.success) {
            showResults();
            displaySentiment(response.data);
        } else {
            showError(response.error || '분석 중 오류가 발생했습니다.');
        }
    } catch (error) {
        showError('API 호출 중 오류가 발생했습니다: ' + error.message);
    } finally {
        showLoading(false);
    }
}

// 키워드만 추출
async function extractKeywords() {
    const text = document.getElementById('textInput').value.trim();

    if (!text) {
        showError('텍스트를 입력해주세요.');
        return;
    }

    try {
        showLoading(true);
        hideAllCards();

        const response = await callAPI('/api/keywords', text, { top_n: 10 });

        if (response.success) {
            showResults();
            const keywords = response.data.keywords.map(k => [k.word, k.count]);
            displayKeywords(keywords);
        } else {
            showError(response.error || '분석 중 오류가 발생했습니다.');
        }
    } catch (error) {
        showError('API 호출 중 오류가 발생했습니다: ' + error.message);
    } finally {
        showLoading(false);
    }
}

// 지우기
function clearAll() {
    document.getElementById('textInput').value = '';
    document.getElementById('resultsSection').style.display = 'none';
    hideAllCards();
}

// 이벤트 리스너
document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('analyzeBtn').addEventListener('click', analyzeText);
    document.getElementById('statsBtn').addEventListener('click', analyzeStats);
    document.getElementById('sentimentBtn').addEventListener('click', analyzeSentiment);
    document.getElementById('keywordsBtn').addEventListener('click', extractKeywords);
    document.getElementById('clearBtn').addEventListener('click', clearAll);

    // Enter 키로 전체 분석 (Ctrl+Enter)
    document.getElementById('textInput').addEventListener('keydown', function(e) {
        if (e.ctrlKey && e.key === 'Enter') {
            analyzeText();
        }
    });
});
