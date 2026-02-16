// タブ切り替え機能
function switchTab(event, tabId) {
    // 親要素を取得
    const tabContainer = event.target.closest('.tabs');

    // すべてのタブボタンとコンテンツからactiveクラスを削除
    const tabButtons = tabContainer.querySelectorAll('.tab-btn');
    const tabContents = tabContainer.querySelectorAll('.tab-content');

    tabButtons.forEach(btn => btn.classList.remove('active'));
    tabContents.forEach(content => content.classList.remove('active'));

    // クリックされたボタンと対応するコンテンツにactiveクラスを追加
    event.target.classList.add('active');
    document.getElementById(tabId).classList.add('active');
}

// クリップボードにコピー機能
function copyToClipboard(button, text) {
    // テキストをクリップボードにコピー
    navigator.clipboard.writeText(text).then(() => {
        // ボタンのテキストを一時的に変更
        const originalText = button.textContent;
        button.textContent = 'コピーしました！';
        button.style.background = '#10b981';

        // 2秒後に元に戻す
        setTimeout(() => {
            button.textContent = originalText;
            button.style.background = '';
        }, 2000);
    }).catch(err => {
        console.error('コピーに失敗しました:', err);
        button.textContent = 'コピー失敗';
        button.style.background = '#ef4444';

        setTimeout(() => {
            button.textContent = 'コピー';
            button.style.background = '';
        }, 2000);
    });
}

// ページ読み込み時の初期化
document.addEventListener('DOMContentLoaded', function() {
    // すべてのコードブロックにダブルクリックでコピー機能を追加
    const codeBlocks = document.querySelectorAll('.terminal-content');
    codeBlocks.forEach(block => {
        block.addEventListener('dblclick', function() {
            const text = this.textContent.trim();
            // プロンプト記号を除去
            const cleanText = text.replace(/^[$>]\s*/gm, '');

            navigator.clipboard.writeText(cleanText).then(() => {
                // 一時的な視覚フィードバック
                const originalBg = this.style.background;
                this.style.background = '#10b981';
                this.style.transition = 'background 0.3s';

                setTimeout(() => {
                    this.style.background = originalBg;
                }, 500);
            });
        });

        // ホバー時にヒントを表示
        block.title = 'ダブルクリックでコピー';
        block.style.cursor = 'pointer';
    });

    // スムーススクロール
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // ステップのアニメーション（スクロール時にフェードイン）
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '0';
                entry.target.style.transform = 'translateY(20px)';

                setTimeout(() => {
                    entry.target.style.transition = 'opacity 0.6s, transform 0.6s';
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, 100);

                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // アニメーション対象の要素を監視
    document.querySelectorAll('.step, .example-card, .tip-card').forEach(el => {
        observer.observe(el);
    });

    // 外部リンクを新しいタブで開く
    document.querySelectorAll('a[href^="http"]').forEach(link => {
        if (!link.hasAttribute('target')) {
            link.setAttribute('target', '_blank');
            link.setAttribute('rel', 'noopener noreferrer');
        }
    });

    // キーボードショートカット
    document.addEventListener('keydown', function(e) {
        // Ctrl+K または Cmd+K で検索（将来的な機能拡張用）
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            // 検索機能をここに実装可能
            console.log('検索ショートカット（未実装）');
        }
    });

    // ダークモード対応（システム設定を検出）
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        // ダークモードの場合の処理（オプション）
        console.log('ダークモードが検出されました');
        // 必要に応じてダークモードスタイルを適用
    }

    // 印刷前の処理
    window.addEventListener('beforeprint', function() {
        // タブコンテンツをすべて表示
        document.querySelectorAll('.tab-content').forEach(content => {
            content.style.display = 'block';
        });
    });

    // 印刷後の処理
    window.addEventListener('afterprint', function() {
        // タブの表示を元に戻す
        document.querySelectorAll('.tab-content').forEach(content => {
            if (!content.classList.contains('active')) {
                content.style.display = 'none';
            }
        });
    });

    // ページ内検索のハイライト機能
    function highlightText(searchTerm) {
        if (!searchTerm) return;

        const content = document.querySelector('main');
        const innerHTML = content.innerHTML;
        const pattern = new RegExp(`(${searchTerm})`, 'gi');
        const newHTML = innerHTML.replace(pattern, '<mark>$1</mark>');
        content.innerHTML = newHTML;
    }

    // URLパラメータから検索語を取得してハイライト
    const urlParams = new URLSearchParams(window.location.search);
    const searchTerm = urlParams.get('search');
    if (searchTerm) {
        highlightText(searchTerm);
    }

    // フォーカス管理（アクセシビリティ向上）
    const focusableElements = document.querySelectorAll(
        'a, button, input, textarea, select, [tabindex]:not([tabindex="-1"])'
    );

    // 最初のフォーカス可能な要素にフォーカスを設定
    if (focusableElements.length > 0 && !document.activeElement) {
        focusableElements[0].focus();
    }

    // プログレスバーの表示（長いページの場合）
    if (document.body.scrollHeight > window.innerHeight * 2) {
        createProgressBar();
    }
});

// プログレスバーの作成
function createProgressBar() {
    const progressBar = document.createElement('div');
    progressBar.style.position = 'fixed';
    progressBar.style.top = '0';
    progressBar.style.left = '0';
    progressBar.style.width = '0%';
    progressBar.style.height = '4px';
    progressBar.style.background = 'linear-gradient(90deg, #6366f1, #10b981)';
    progressBar.style.zIndex = '9999';
    progressBar.style.transition = 'width 0.3s ease';
    document.body.appendChild(progressBar);

    window.addEventListener('scroll', function() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrollPercentage = (scrollTop / scrollHeight) * 100;
        progressBar.style.width = scrollPercentage + '%';
    });
}

// コードブロックの行番号表示（オプション）
function addLineNumbers() {
    document.querySelectorAll('.terminal-content').forEach(block => {
        const lines = block.textContent.split('\n');
        if (lines.length > 5) {
            // 5行以上の場合のみ行番号を追加
            const numberedLines = lines.map((line, index) => {
                return `<span class="line-number">${index + 1}</span>${line}`;
            }).join('\n');
            block.innerHTML = numberedLines;
        }
    });
}

// ローカルストレージを使用した閲覧履歴の保存
function savePageVisit() {
    const pageTitle = document.title;
    const pageUrl = window.location.href;
    const visitTime = new Date().toISOString();

    let history = JSON.parse(localStorage.getItem('pageHistory') || '[]');
    history.push({ title: pageTitle, url: pageUrl, time: visitTime });

    // 最新の10件のみ保存
    if (history.length > 10) {
        history = history.slice(-10);
    }

    localStorage.setItem('pageHistory', JSON.stringify(history));
}

// ページ訪問を記録
savePageVisit();

// TOCジェネレーター（目次の自動生成）
function generateTOC() {
    const headings = document.querySelectorAll('h2, h3');
    if (headings.length < 3) return; // 見出しが少ない場合はTOCを作成しない

    const toc = document.createElement('div');
    toc.className = 'table-of-contents';
    toc.innerHTML = '<h3>目次</h3><ul></ul>';

    const list = toc.querySelector('ul');

    headings.forEach((heading, index) => {
        const id = `heading-${index}`;
        heading.id = id;

        const li = document.createElement('li');
        li.className = heading.tagName.toLowerCase();

        const a = document.createElement('a');
        a.href = `#${id}`;
        a.textContent = heading.textContent;

        li.appendChild(a);
        list.appendChild(li);
    });

    // メインコンテンツの最初に挿入
    const main = document.querySelector('main');
    if (main && main.firstChild) {
        main.insertBefore(toc, main.firstChild);
    }
}

// 必要に応じてTOCを生成（オプション機能として）
// generateTOC();

// エラーハンドリング
window.addEventListener('error', function(e) {
    console.error('エラーが発生しました:', e.error);
});

// パフォーマンス測定
window.addEventListener('load', function() {
    if (window.performance) {
        const perfData = window.performance.timing;
        const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
        console.log(`ページ読み込み時間: ${pageLoadTime}ms`);
    }
});
