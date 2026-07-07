/**
 * 宏國德霖科技大學 - 凱比機器人討論區
 * 核心應用邏輯與 Canvas 文字雲演算法 (app.js)
 */

document.addEventListener('DOMContentLoaded', () => {
    // ==========================================================================
    // 1. 初始化資料庫與 Mock Data (學生留言預載)
    // ==========================================================================
    const DEFAULT_POSTS = [
        {
            id: 'mock-1',
            name: '陳志明',
            dept: '電通系',
            category: 'STEAM教育',
            lang: 'zh',
            content: '今天在電通系的 AI 實驗室用女媧程式實驗室（Nuwa Programming Lab）開發凱比。我用積木拖拉讓凱比跳舞，還學會如何用 Python API 控制牠的 12 個伺服馬達！真的很酷！',
            time: '2026-07-07 09:30'
        },
        {
            id: 'mock-2',
            name: 'Emily Chen',
            dept: '應用外語系',
            category: '語音助理',
            lang: 'en',
            content: 'I talked to Kebbi robot in English today! I said "Hello Kebbi, let\'s practice conversation." Kebbi answered immediately and corrected my pronunciation. It feels like having a real English tutor!',
            time: '2026-07-07 10:05'
        },
        {
            id: 'mock-3',
            name: '鈴木健太',
            dept: '應用外語系',
            category: '陪伴照護',
            lang: 'ja',
            content: '今日、研究室でケビちゃんに日本語で挨拶しました。「こんにちは、ケビちゃん！お元気ですか？」と言ったら、可愛い笑顔で「こんにちは！元気ですよ！今日も一緒に頑張りましょう」と答えてくれました。超癒やされました！',
            time: '2026-07-07 10:15'
        },
        {
            id: 'mock-4',
            name: '張雅婷',
            dept: '資工系',
            category: '陪伴照護',
            lang: 'zh',
            content: '我們專案小組打算把凱比機器人應用在銀髮族長照陪伴上。今天測試了凱比的觸控感應器。摸牠的頭頂或肚子時，凱比會發出可愛的聲音並眨眼睛。老人家一定會很喜歡這種互動！',
            time: '2026-07-06 14:22'
        },
        {
            id: 'mock-5',
            name: '李建宏',
            dept: '電通系',
            category: '商業服務',
            lang: 'zh',
            content: '今天測試了凱比機器人的人臉辨識與物品辨識功能。我們寫了一個簡易的導覽程式，只要有訪客走進電通系館，凱比就會主動打招呼並指引科系簡介，簡直就是個科技感十足的客服專員！',
            time: '2026-07-06 16:40'
        },
        {
            id: 'mock-6',
            name: 'Kevin Wang',
            dept: '資工系',
            category: 'STEAM教育',
            lang: 'en',
            content: 'We integrated micro:bit with Kebbi robot today. We sent temperature data from the sensor board to Kebbi via IoT protocols, and had Kebbi speak out the environment status. STEAM programming is awesome!',
            time: '2026-07-05 11:10'
        },
        {
            id: 'mock-7',
            name: '佐藤美香',
            dept: '應用外語系',
            category: '語音助理',
            lang: 'ja',
            content: 'ケビちゃんのプログラミング学習は本当に面白いです！簡単なビジュアルプログラミングブロックを使って、英語と日本語のバイリンガル音声案内を作ることができました。素晴らしい教材です。',
            time: '2026-07-05 15:30'
        }
    ];

    // 從 LocalStorage 載入資料，若無則使用預設 Mock 資料
    let posts = JSON.parse(localStorage.getItem('hdut_kebbi_posts'));
    if (!posts || posts.length === 0) {
        posts = DEFAULT_POSTS;
        localStorage.setItem('hdut_kebbi_posts', JSON.stringify(posts));
    }

    // ==========================================================================
    // 2. 停用詞設定 (中、英、日 Stop Words List)
    // ==========================================================================
    const STOP_WORDS = new Set([
        // 中文停用詞
        '的', '了', '在', '是', '我', '你', '牠', '它', '他', '說', '跟', '去', '和', '與', '或', '就', '也', '很', '都', '要', 
        '會', '可以', '哈哈', '覺得', '今天', '昨天', '明天', '每天', '還是', '一個', '一些', '這個', '那個', '什麼', '為什麼', 
        '怎麼', '哪些', '啦', '啊', '吧', '呢', '嗎', '哦', '哈', '呀', '我們', '你們', '他們', '這樣', '那樣', '大家', '而且',
        '但是', '所以', '因為', '已經', '開始', '進行', '出來', '可以', '就是', '還有', '寫了', '做了', '跟著', '有些', '沒有',
        // 英文停用詞
        'the', 'a', 'an', 'and', 'to', 'of', 'for', 'with', 'on', 'in', 'at', 'by', 'this', 'that', 'it', 'is', 'are', 'was', 
        'were', 'am', 'i', 'you', 'he', 'she', 'they', 'we', 'my', 'your', 'our', 'their', 'about', 'or', 'but', 'so', 'very', 
        'like', 'said', 'say', 'told', 'today', 'tomorrow', 'yesterday', 'just', 'can', 'will', 'have', 'has', 'had', 'do', 
        'does', 'did', 'as', 'at', 'if', 'then', 'else', 'from', 'into', 'out', 'up', 'down', 'about', 'into', 'there',
        // 日文停用詞
        'は', 'が', 'を', 'に', 'で', 'と', 'も', 'た', 'です', 'ます', 'ない', 'の', 'する', 'し', 'て', 'いる', 'って', 'きた', 
        'から', 'など', 'さん', 'ちゃん', 'くん', 'です', 'した', 'ます', 'よう', 'それ', 'これ', 'あれ', 'どの', 'ため', 'から',
        'より', 'ので', 'から', 'けど', 'また', 'こと', 'もの', 'ところ', 'そう', 'こう', 'どう', 'ね', 'よ', 'だ', 'な', 'お'
    ]);

    // ==========================================================================
    // 3. UI 元素選取
    // ==========================================================================
    const postForm = document.getElementById('post-form');
    const studentNameInput = document.getElementById('student-name');
    const studentDeptSelect = document.getElementById('student-dept');
    const postContentInput = document.getElementById('post-content');
    const charCounter = document.getElementById('char-counter');
    const postsContainer = document.getElementById('posts-container');
    const postsEmptyState = document.getElementById('posts-empty-state');
    
    const totalPostsCount = document.getElementById('total-posts-count');
    const topLangTag = document.getElementById('top-lang-tag');
    const uniqueWordsCount = document.getElementById('unique-words-count');
    
    const canvas = document.getElementById('wordcloud-canvas');
    const ctx = canvas.getContext('2d');
    const canvasLoading = document.getElementById('canvas-loading');
    const cloudTooltip = document.getElementById('cloud-tooltip');
    
    const btnResetCloud = document.getElementById('btn-reset-cloud');
    const btnDownloadCloud = document.getElementById('btn-download-cloud');
    const btnClearFilter = document.getElementById('btn-clear-filter');
    const filterStatusText = document.getElementById('filter-status-text');
    const topWordsContainer = document.getElementById('top-words-container');

    let currentSelectedWord = null; // 當前文字雲點擊篩選的字詞
    let currentCloudLang = 'all';  // 文字雲當前顯示語系篩選 (all, zh, en, ja)
    let placedWords = [];          // 儲存文字雲中已繪製字詞的 bounding box {x, y, w, h, text, freq}

    // ==========================================================================
    // 4. 文字分詞與語系判斷 (Tokenization Engine)
    // ==========================================================================
    
    /**
     * 判斷字詞屬於哪種語言
     */
    function detectWordLanguage(word) {
        if (/[\u3040-\u30ff\u31f0-\u31ff]/g.test(word)) {
            return 'ja'; // 日文 (包含平假名與片假名)
        }
        if (/[\u4e00-\u9fa5]/g.test(word)) {
            return 'zh'; // 中文
        }
        if (/^[a-zA-Z]+$/g.test(word)) {
            return 'en'; // 英文
        }
        return 'other';
    }

    /**
     * 對單篇留言進行斷詞與過濾
     */
    function extractKeywords(text) {
        const keywords = [];
        
        // 檢查瀏覽器是否支援 Intl.Segmenter (現代瀏覽器皆支援)
        if (typeof Intl.Segmenter !== 'undefined') {
            // 使用支援多語系的 Segmenter，以 word 為粒度
            const segmenter = new Intl.Segmenter(undefined, { granularity: 'word' });
            const segments = segmenter.segment(text);
            
            for (const segment of segments) {
                let word = segment.segment.trim();
                
                // 1. 如果是英文，轉為小寫
                if (/^[a-zA-Z]+$/g.test(word)) {
                    word = word.toLowerCase();
                }

                // 2. 過濾條件：
                //    - 必須是 WordLike (排除標點符號與空白)
                //    - 字詞長度大於等於 2 (英文、中文、日文皆同，除非是 AI, IoT, JS 等常見縮寫)
                //    - 不在停用詞清單中
                //    - 只保留中、英、日文，排除純數字或特殊符號
                const isShortAcronym = (word.length === 2 && /^(ai|js|ip|it|io)$/i.test(word));
                const isValidLength = word.length >= 2 || isShortAcronym;
                const isMeaningful = /[\u4e00-\u9fa5a-zA-Z\u3040-\u30ff\u31f0-\u31ff]+/g.test(word);
                
                if (segment.isWordLike && isValidLength && isMeaningful && !STOP_WORDS.has(word)) {
                    keywords.push({
                        text: word,
                        lang: detectWordLanguage(word)
                    });
                }
            }
        } else {
            // Fallback: 簡易的正則分詞 (在不支援 Intl.Segmenter 的極舊瀏覽器下運作)
            // 匹配英文單字
            const enWords = text.match(/[a-zA-Z]+/g) || [];
            enWords.forEach(w => {
                const word = w.toLowerCase();
                if (word.length >= 2 && !STOP_WORDS.has(word)) {
                    keywords.push({ text: word, lang: 'en' });
                }
            });

            // 匹配中文字與日文字 (字元拆解)
            const cjkWords = text.match(/[\u4e00-\u9fa5\u3040-\u30ff]+/g) || [];
            cjkWords.forEach(chunk => {
                // 進行簡易雙字切片 (Bi-gram)
                for (let i = 0; i < chunk.length - 1; i++) {
                    const word = chunk.substring(i, i + 2);
                    const lang = detectWordLanguage(word);
                    if (!STOP_WORDS.has(word)) {
                        keywords.push({ text: word, lang: lang });
                    }
                }
            });
        }
        
        return keywords;
    }

    /**
     * 統計所有留言的字詞頻率
     */
    function calculateWordFrequencies(filteredPosts) {
        const freqMap = {};
        
        filteredPosts.forEach(post => {
            const keywords = extractKeywords(post.content);
            keywords.forEach(kw => {
                // 如果設定了文字雲語言篩選，則過濾語系
                if (currentCloudLang !== 'all' && kw.lang !== currentCloudLang) {
                    return;
                }
                
                if (!freqMap[kw.text]) {
                    freqMap[kw.text] = { text: kw.text, freq: 0, lang: kw.lang };
                }
                freqMap[kw.text].freq += 1;
            });
        });

        // 轉換為陣列並按頻率降序排列
        return Object.values(freqMap).sort((a, b) => b.freq - a.freq);
    }

    // ==========================================================================
    // 5. 文字雲 Canvas 繪製演算法 (Archimedean Spiral Layout)
    // ==========================================================================
    
    // 霓虹配色庫
    const CYBER_COLORS = {
        zh: ['#10B981', '#059669', '#34D399', '#A7F3D0'], // 綠色系
        en: ['#0082FC', '#3B82F6', '#60A5FA', '#93C5FD'], // 藍色系
        ja: ['#EC4899', '#D946EF', '#F472B6', '#FBCFE8'], // 粉紅/紫色系
        other: ['#FF6B00', '#F59E0B', '#FBBF24', '#FDE68A'] // 凱比橘/金色系
    };

    function getRandomColorByLang(lang) {
        const palette = CYBER_COLORS[lang] || CYBER_COLORS.other;
        return palette[Math.floor(Math.random() * palette.length)];
    }

    /**
     * 檢查兩個矩形 (Bounding Box) 是否重疊
     */
    function intersects(box1, box2) {
        const padding = 4; // 邊距，防止字詞靠得太近
        return !(
            box1.x + box1.w + padding < box2.x ||
            box1.x > box2.x + box2.w + padding ||
            box1.y + box1.h + padding < box2.y ||
            box1.y > box2.y + box2.h + padding
        );
    }

    /**
     * 核心文字雲繪製方法
     */
    function renderWordCloud(wordList) {
        canvasLoading.classList.remove('hide');
        placedWords = []; // 重置已放置清單

        // 解決高解析度 (Retina) 螢幕 Canvas 模糊問題
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);

        const width = rect.width;
        const height = rect.height;
        
        // 清空畫布
        ctx.clearRect(0, 0, width, height);

        // 如果沒有詞彙，顯示提示訊息
        if (wordList.length === 0) {
            ctx.fillStyle = '#94A3B8';
            ctx.font = '16px Outfit, Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('尚無足夠的詞彙資料以生成文字雲', width / 2, height / 2);
            canvasLoading.classList.add('hide');
            return;
        }

        // 取出前 65 個熱門字詞進行排版，避免畫面過於擁擠
        const targetWords = wordList.slice(0, 65);
        
        const maxFreq = targetWords[0].freq;
        const minFreq = targetWords[targetWords.length - 1].freq;

        // 計算字型大小縮放比例
        // 最大頻率字型大小為 56px，最小為 14px
        const maxFontSize = 52;
        const minFontSize = 14;

        let index = 0;

        function drawNextWord() {
            if (index >= targetWords.length) {
                canvasLoading.classList.add('hide');
                return;
            }

            const item = targetWords[index];
            let fontSize = minFontSize;
            if (maxFreq !== minFreq) {
                fontSize = minFontSize + ((item.freq - minFreq) / (maxFreq - minFreq)) * (maxFontSize - minFontSize);
            }
            
            ctx.font = `bold ${Math.round(fontSize)}px "Outfit", "Inter", "Noto Sans TC", sans-serif`;
            ctx.textBaseline = 'middle';
            
            // 測量文字大小
            const metrics = ctx.measureText(item.text);
            const wordWidth = metrics.width;
            const wordHeight = fontSize * 1.1; // 估算高度

            // 決定旋轉角度 (85% 機率橫向 0, 15% 機率直向 90度)
            const isVertical = Math.random() < 0.15;
            const angle = isVertical ? Math.PI / 2 : 0;

            // 實際矩形大小
            const w = isVertical ? wordHeight : wordWidth;
            const h = isVertical ? wordWidth : wordHeight;

            // 阿基米德螺旋線起點 (中心點)
            const centerX = width / 2;
            const centerY = height / 2;
            
            let placed = false;
            let theta = 0;
            const step = 0.18; // 螺旋密度
            const spiralRadius = 0.65; // 擴散速度

            // 最大嘗試次數
            const maxAttempts = 600;
            let attempts = 0;

            while (!placed && attempts < maxAttempts) {
                // 阿基米德螺旋線公式: r = a * theta
                const r = spiralRadius * theta;
                const x = centerX + r * Math.cos(theta) - w / 2;
                const y = centerY + r * Math.sin(theta) - h / 2;

                const candidateBox = { x, y, w, h, text: item.text, freq: item.freq, color: '', fontSize, isVertical };

                // 檢查是否超出畫布邊界
                const isOutOfBounds = (x < 5 || y < 5 || x + w > width - 5 || y + h > height - 5);

                if (!isOutOfBounds) {
                    // 檢查是否與已繪製的文字重疊
                    let overlap = false;
                    for (let i = 0; i < placedWords.length; i++) {
                        if (intersects(candidateBox, placedWords[i])) {
                            overlap = true;
                            break;
                        }
                    }

                    if (!overlap) {
                        // 找到空位，進行繪製！
                        candidateBox.color = getRandomColorByLang(item.lang);
                        placedWords.push(candidateBox);
                        
                        // 執行畫布渲染
                        ctx.save();
                        // 位移至文字中心點，以便旋轉
                        ctx.translate(x + w / 2, y + h / 2);
                        ctx.rotate(angle);
                        
                        // 科技感霓虹發光效果
                        ctx.shadowBlur = 8;
                        ctx.shadowColor = candidateBox.color;
                        ctx.fillStyle = candidateBox.color;
                        ctx.textAlign = 'center';
                        
                        ctx.fillText(item.text, 0, 0);
                        ctx.restore();
                        
                        placed = true;
                    }
                }

                theta += step;
                attempts++;
            }

            index++;
            // 使用 setTimeout 拆分繪圖進程，避免單執行緒卡死，並創造微動畫感
            setTimeout(drawNextWord, 5);
        }

        drawNextWord();
    }

    // ==========================================================================
    // 6. 互動功能與事件監聽器 (Interactive Elements)
    // ==========================================================================

    /**
     * 更新上方統計看板
     */
    function updateStatsDashboard() {
        totalPostsCount.textContent = posts.length;
        
        // 統計最熱門語系
        const langCounts = { zh: 0, en: 0, ja: 0 };
        posts.forEach(p => {
            if (langCounts[p.lang] !== undefined) langCounts[p.lang]++;
        });
        let topLang = 'ZH';
        let maxCount = -1;
        Object.entries(langCounts).forEach(([lang, count]) => {
            if (count > maxCount) {
                maxCount = count;
                topLang = lang.toUpperCase();
            }
        });
        topLangTag.textContent = topLang;

        // 統計不重複詞彙數
        const allKeywords = calculateWordFrequencies(posts);
        uniqueWordsCount.textContent = allKeywords.length;

        // 更新熱門詞彙 Top 5
        topWordsContainer.innerHTML = '';
        allKeywords.slice(0, 5).forEach((item, idx) => {
            const pill = document.createElement('div');
            pill.className = 'top-word-pill';
            pill.innerHTML = `
                <span class="rank">${idx + 1}</span>
                <span class="word">${item.text}</span>
                <span class="count">${item.freq}次</span>
            `;
            
            // 點擊熱門單字也可以進行篩選
            pill.style.cursor = 'pointer';
            pill.addEventListener('click', () => {
                filterPostsByWord(item.text);
            });
            
            topWordsContainer.appendChild(pill);
        });
    }

    /**
     * 留言發佈 RWD 渲染
     */
    function renderPostsGrid(postsToRender) {
        postsContainer.innerHTML = '';

        if (postsToRender.length === 0) {
            postsEmptyState.classList.remove('hide');
            return;
        } else {
            postsEmptyState.classList.add('hide');
        }

        postsToRender.forEach(post => {
            const card = document.createElement('div');
            card.className = 'post-card';
            
            // 根據語言設定不同的霓虹邊線顏色
            let accentColor = 'var(--primary-orange)';
            let langText = '🇹🇼 中文';
            let badgeClass = 'badge-zh';
            
            if (post.lang === 'en') {
                accentColor = 'var(--primary-blue)';
                langText = '🇺🇸 EN';
                badgeClass = 'badge-en';
            } else if (post.lang === 'ja') {
                accentColor = 'var(--accent-pink)';
                langText = '🇯🇵 JA';
                badgeClass = 'badge-ja';
            }

            card.style.setProperty('--card-accent-color', accentColor);

            card.innerHTML = `
                <div>
                    <div class="post-header">
                        <div class="post-author-info">
                            <span class="post-author-name">${escapeHTML(post.name)}</span>
                            <span class="post-author-dept">
                                <i class="fa-solid fa-building-user"></i> ${escapeHTML(post.dept)}
                            </span>
                        </div>
                        <div class="post-meta-tags">
                            <span class="badge-tag ${badgeClass}">${langText}</span>
                        </div>
                    </div>
                    <div class="post-card-body">
                        ${escapeHTML(post.content).replace(/\n/g, '<br>')}
                    </div>
                </div>
                <div class="post-footer">
                    <span class="post-category">
                        <i class="fa-solid fa-tags"></i> ${escapeHTML(post.category)}
                    </span>
                    <span class="post-time">${post.time}</span>
                </div>
            `;
            postsContainer.appendChild(card);
        });
    }

    /**
     * 用於防 XSS 的字串逸出
     */
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }

    /**
     * 單字篩選留言板功能
     */
    function filterPostsByWord(word) {
        currentSelectedWord = word;
        filterStatusText.innerHTML = `篩選詞彙：<strong class="text-cyan">"${word}"</strong>`;
        btnClearFilter.classList.remove('hide');
        
        const filtered = posts.filter(post => {
            // 不區分大小寫檢查是否包含該字詞
            return post.content.toLowerCase().includes(word.toLowerCase());
        });
        
        renderPostsGrid(filtered);
        
        // 滾動到看板區
        document.querySelector('.posts-section').scrollIntoView({ behavior: 'smooth' });
    }

    /**
     * 清除篩選器
     */
    function clearFilter() {
        currentSelectedWord = null;
        filterStatusText.textContent = '顯示所有留言';
        btnClearFilter.classList.add('hide');
        renderPostsGrid(posts);
    }

    // 點擊清除篩選按鈕
    btnClearFilter.addEventListener('click', clearFilter);

    // ==========================================================================
    // 7. 文字雲互動事件 (Hover / Click Detection)
    // ==========================================================================
    
    /**
     * 取得滑鼠在 Canvas 上的相對座標
     */
    function getMousePos(canvasElement, evt) {
        const rect = canvasElement.getBoundingClientRect();
        return {
            x: evt.clientX - rect.left,
            y: evt.clientY - rect.top,
            clientX: evt.clientX,
            clientY: evt.clientY
        };
    }

    /**
     * 檢查滑鼠是否懸停在某個單字上
     */
    function findWordAtPosition(x, y) {
        for (let i = 0; i < placedWords.length; i++) {
            const box = placedWords[i];
            if (x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h) {
                return box;
            }
        }
        return null;
    }

    // 處理滑鼠移動事件 (顯示 Tooltip 提示，改為指標圖示)
    canvas.addEventListener('mousemove', (e) => {
        const pos = getMousePos(canvas, e);
        const hoveredWord = findWordAtPosition(pos.x, pos.y);

        if (hoveredWord) {
            canvas.style.cursor = 'pointer';
            cloudTooltip.textContent = `單字: "${hoveredWord.text}" (出現 ${hoveredWord.freq} 次)`;
            cloudTooltip.style.left = `${pos.clientX}px`;
            cloudTooltip.style.top = `${pos.clientY}px`;
            cloudTooltip.classList.remove('hide');
        } else {
            canvas.style.cursor = 'default';
            cloudTooltip.classList.add('hide');
        }
    });

    // 滑鼠移出畫布隱藏 Tooltip
    canvas.addEventListener('mouseleave', () => {
        cloudTooltip.classList.add('hide');
    });

    // 點擊畫布上的單字進行留言篩選
    canvas.addEventListener('click', (e) => {
        const pos = getMousePos(canvas, e);
        const clickedWord = findWordAtPosition(pos.x, pos.y);

        if (clickedWord) {
            filterPostsByWord(clickedWord.text);
        }
    });

    // ==========================================================================
    // 8. 其他表單與操作事件監聽 (Forms & Buttons)
    // ==========================================================================

    // 字數計算與表單即時檢驗
    postContentInput.addEventListener('input', (e) => {
        const len = e.target.value.length;
        charCounter.textContent = `${len} / 200`;
        if (len > 200) {
            charCounter.style.color = '#EF4444';
        } else {
            charCounter.style.color = 'var(--text-muted)';
        }
    });

    // 留言送出表單
    postForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = studentNameInput.value.trim();
        const dept = studentDeptSelect.value;
        const category = document.querySelector('input[name="idea-category"]:checked').value;
        const lang = document.querySelector('input[name="post-lang"]:checked').value;
        const content = postContentInput.value.trim();

        if (!name || !content) return;

        // 取得當前時間格式 (YYYY-MM-DD HH:MM)
        const now = new Date();
        const yyyy = now.getFullYear();
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const dd = String(now.getDate()).padStart(2, '0');
        const hh = String(now.getHours()).padStart(2, '0');
        const min = String(now.getMinutes()).padStart(2, '0');
        const timeStr = `${yyyy}-${mm}-${dd} ${hh}:${min}`;

        // 新增留言結構
        const newPost = {
            id: 'post-' + Date.now(),
            name,
            dept,
            category,
            lang,
            content,
            time: timeStr
        };

        // 儲存至資料庫與 LocalStorage
        posts.unshift(newPost);
        localStorage.setItem('hdut_kebbi_posts', JSON.stringify(posts));

        // 重置表單
        postForm.reset();
        charCounter.textContent = '0 / 200';
        
        // 重新整理 UI 與文字雲
        clearFilter();
        updateStatsDashboard();
        
        const allKeywords = calculateWordFrequencies(posts);
        renderWordCloud(allKeywords);

        // 滾動到文字雲區塊讓學生看見成果
        document.getElementById('wordcloud-section').scrollIntoView({ behavior: 'smooth' });
    });

    // 文字雲語言篩選切換 (全部/中文/英文/日文)
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            
            currentCloudLang = e.target.getAttribute('data-lang');
            
            // 重新計算與繪製
            const allKeywords = calculateWordFrequencies(posts);
            renderWordCloud(allKeywords);
        });
    });

    // 重新繪製文字雲按鈕
    btnResetCloud.addEventListener('click', () => {
        const allKeywords = calculateWordFrequencies(posts);
        renderWordCloud(allKeywords);
    });

    // 下載文字雲圖片按鈕
    btnDownloadCloud.addEventListener('click', () => {
        // 建立一個臨時下載連結
        const link = document.createElement('a');
        link.download = `HDUT-Kebbi-WordCloud-${Date.now()}.png`;
        
        // 由於 canvas 在高解析度下有 dpr 縮放，直接轉為 PNG 檔案即可
        link.href = canvas.toDataURL('image/png');
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });

    // 響應式：當視窗縮放時，延遲重新繪製文字雲防止卡頓
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            const allKeywords = calculateWordFrequencies(posts);
            renderWordCloud(allKeywords);
        }, 300);
    });

    // ==========================================================================
    // 9. 啟動程序 (Bootstrap Application)
    // ==========================================================================
    
    // 初始化留言板與儀表板資訊
    renderPostsGrid(posts);
    updateStatsDashboard();

    // 繪製初始文字雲
    const initialKeywords = calculateWordFrequencies(posts);
    renderWordCloud(initialKeywords);
});
