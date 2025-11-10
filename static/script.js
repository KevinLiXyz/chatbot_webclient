document.addEventListener('DOMContentLoaded', function() {
    const messageInput = document.getElementById('messageInput');
    const sendButton = document.getElementById('sendButton');
    const chatMessages = document.getElementById('chatMessages');
    
    // 发送消息函数
    function sendMessage() {
        const message = messageInput.value.trim();
        
        if (message === '') return;
        
        // 添加用户消息到聊天界面
        addMessageToChat(message, 'user');
        
        // 清空输入框
        messageInput.value = '';
        
        // 禁用发送按钮和输入框，防止重复发送
        setInputState(false);
        
        // 显示"正在思考中"消息
        const thinkingMessage = addThinkingMessage();
        
        // 发送消息到后端
        fetch('http://127.0.0.1:5001/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({message: message}),
        })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            // 移除"正在思考中"消息
            removeThinkingMessage(thinkingMessage.id);
            
            // 添加机器人回复到聊天界面，使用打字机效果
            setTimeout(() => {
                addTypingMessage(data.reply, data.predicted_actions || []);
            }, 300);
        })
        .catch(error => {
            console.error('Error:', error);
            // 移除"正在思考中"消息
            removeThinkingMessage(thinkingMessage.id);
            
            // 显示友好错误信息
            let errorMessage = "抱歉，服务暂时不可用，请稍后再试。";
            
            if (error.message.includes('Failed to fetch')) {
                errorMessage = "网络连接出现问题，请检查您的网络连接。";
            } else if (error.message.includes('500')) {
                errorMessage = "服务器遇到问题，请稍后再试。";
            } else if (error.message.includes('404')) {
                errorMessage = "请求的服务不存在，请联系管理员。";
            }
            
            addErrorMessage(errorMessage);
            setInputState(true);
        });
    }
    
    // 添加"正在思考中"消息
    function addThinkingMessage() {
        const messageId = 'thinking-' + Date.now();
        
        const messageElement = document.createElement('div');
        messageElement.id = messageId;
        messageElement.classList.add('message', 'bot-message', 'thinking-message');
        
        const messageAvatar = document.createElement('div');
        messageAvatar.classList.add('message-avatar');
        messageAvatar.textContent = '🤖';
        
        const messageContent = document.createElement('div');
        messageContent.classList.add('message-content');
        
        const messageText = document.createElement('div');
        messageText.classList.add('message-text', 'thinking-text');
        
        // 创建思考动画
        const thinkingDots = document.createElement('span');
        thinkingDots.classList.add('thinking-dots');
        thinkingDots.textContent = '正在思考';
        
        const dot1 = document.createElement('span');
        dot1.textContent = '.';
        
        const dot2 = document.createElement('span');
        dot2.textContent = '.';
        
        const dot3 = document.createElement('span');
        dot3.textContent = '.';
        
        messageText.appendChild(thinkingDots);
        messageText.appendChild(dot1);
        messageText.appendChild(dot2);
        messageText.appendChild(dot3);
        
        messageContent.appendChild(messageText);
        
        messageElement.appendChild(messageAvatar);
        messageElement.appendChild(messageContent);
        
        chatMessages.appendChild(messageElement);
        scrollToBottom();
        
        return {
            id: messageId,
            element: messageElement
        };
    }
    
    // 移除"正在思考中"消息
    function removeThinkingMessage(messageId) {
        const thinkingMessage = document.getElementById(messageId);
        if (thinkingMessage) {
            thinkingMessage.remove();
        }
    }
    
    // 添加错误消息
    function addErrorMessage(message) {
        const messageElement = document.createElement('div');
        messageElement.classList.add('message', 'bot-message', 'error-message');
        
        const messageAvatar = document.createElement('div');
        messageAvatar.classList.add('message-avatar');
        messageAvatar.textContent = '❌';
        
        const messageContent = document.createElement('div');
        messageContent.classList.add('message-content');
        
        const messageText = document.createElement('div');
        messageText.classList.add('message-text');
        messageText.textContent = message;
        
        const messageTime = document.createElement('div');
        messageTime.classList.add('message-time');
        messageTime.textContent = getCurrentTime();
        
        messageContent.appendChild(messageText);
        messageContent.appendChild(messageTime);
        
        messageElement.appendChild(messageAvatar);
        messageElement.appendChild(messageContent);
        
        chatMessages.appendChild(messageElement);
        scrollToBottom();
        
        // 5秒后自动移除错误消息
        setTimeout(() => {
            messageElement.classList.add('fade-out');
            setTimeout(() => {
                if (messageElement.parentNode) {
                    messageElement.remove();
                }
            }, 500);
        }, 5000);
    }
    
    // 添加打字机效果的消息和预测操作
    function addTypingMessage(message, predictedActions) {
        // 创建消息容器
        const messageElement = document.createElement('div');
        messageElement.classList.add('message', 'bot-message');
        
        const messageAvatar = document.createElement('div');
        messageAvatar.classList.add('message-avatar');
        messageAvatar.textContent = '🤖';
        
        const messageContent = document.createElement('div');
        messageContent.classList.add('message-content');
        
        const messageText = document.createElement('div');
        messageText.classList.add('message-text');
        messageText.id = 'typing-text-' + Date.now(); // 唯一ID
        
        const messageTime = document.createElement('div');
        messageTime.classList.add('message-time');
        messageTime.textContent = getCurrentTime();
        
        messageContent.appendChild(messageText);
        messageContent.appendChild(messageTime);
        
        messageElement.appendChild(messageAvatar);
        messageElement.appendChild(messageContent);
        
        chatMessages.appendChild(messageElement);
        scrollToBottom();
        
        // 打字机效果
        typeWriter(messageText, message, 0, 30, function() {
            // 打字完成后重新启用输入
            setInputState(true);
            
            // 处理Markdown格式
            processMarkdown(messageText);
            
            // 如果有预测操作，则显示
            if (predictedActions && predictedActions.length > 0) {
                addPredictedActions(predictedActions, messageElement);
            }
        });
    }
    
    // 处理Markdown格式
    function processMarkdown(container) {
        // 首先处理换行符，确保段落分隔
        processLineBreaks(container);
        
        // 处理代码块
        highlightCodeBlocks(container);
        
        // 处理表格
        processTables(container);
        
        // 处理列表
        processLists(container);
        
        // 处理标题和内联格式
        processHeadingsAndInlineFormatting(container);
        
        // 处理分隔线
        processHorizontalRules(container);
    }
    
    // 处理换行符，确保段落分隔
    function processLineBreaks(container) {
        let html = container.innerHTML;
        
        // 将连续的两个换行符转换为段落分隔
        html = html.replace(/\n\n+/g, '</p><p>');
        
        // 将单个换行符转换为<br>
        html = html.replace(/\n/g, '<br>');
        
        // 确保有段落包裹
        if (!html.startsWith('<p>') && !html.startsWith('<h') && !html.startsWith('<ul') && !html.startsWith('<ol') && !html.startsWith('<pre')) {
            html = '<p>' + html + '</p>';
        }
        
        container.innerHTML = html;
    }
    
    // 处理分隔线 ---
    function processHorizontalRules(container) {
        let html = container.innerHTML;
        
        // 处理分隔线 --- 或 ***
        html = html.replace(/^---$/gm, '<hr class="markdown-hr">');
        html = html.replace(/^\*\*\*$/gm, '<hr class="markdown-hr">');
        
        container.innerHTML = html;
    }
    
    // 处理标题和内联格式
    function processHeadingsAndInlineFormatting(container) {
        let html = container.innerHTML;
        
        // 处理标题 (### 标题)
        html = html.replace(/###\s+(.*?)(?=<br>|$)/g, '<h3 class="markdown-h3">$1</h3>');
        html = html.replace(/##\s+(.*?)(?=<br>|$)/g, '<h2 class="markdown-h2">$1</h2>');
        html = html.replace(/#\s+(.*?)(?=<br>|$)/g, '<h1 class="markdown-h1">$1</h1>');
        
        // 处理粗体 **text** 或 __text__
        html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        html = html.replace(/__(.*?)__/g, '<strong>$1</strong>');
        
        // 处理斜体 *text* 或 _text_
        html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
        html = html.replace(/_(.*?)_/g, '<em>$1</em>');
        
        // 处理删除线 ~~text~~
        html = html.replace(/~~(.*?)~~/g, '<del>$1</del>');
        
        // 处理内联代码 `code`
        html = html.replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');
        
        container.innerHTML = html;
    }
    
    // 处理表格
    function processTables(container) {
        const textContent = container.textContent || container.innerText;
        const lines = textContent.split('\n');
        
        // 查找表格
        let tableStart = -1;
        let tableEnd = -1;
        
        for (let i = 0; i < lines.length; i++) {
            if (lines[i].includes('|') && lines[i].trim().startsWith('|')) {
                if (tableStart === -1) tableStart = i;
                tableEnd = i;
            } else if (tableStart !== -1) {
                // 找到表格结束
                break;
            }
        }
        
        if (tableStart !== -1 && tableEnd !== -1) {
            const tableLines = lines.slice(tableStart, tableEnd + 1);
            
            // 创建表格元素
            const tableElement = document.createElement('table');
            tableElement.classList.add('markdown-table');
            
            // 处理表头
            if (tableLines.length > 1) {
                const headerRow = document.createElement('tr');
                const headerCells = tableLines[0].split('|').filter(cell => cell.trim() !== '');
                
                headerCells.forEach(cell => {
                    const th = document.createElement('th');
                    th.textContent = cell.trim();
                    headerRow.appendChild(th);
                });
                tableElement.appendChild(headerRow);
                
                // 处理分隔行
                if (tableLines.length > 1 && tableLines[1].includes('-')) {
                    // 跳过分隔行
                    
                    // 处理数据行
                    for (let i = 2; i < tableLines.length; i++) {
                        const dataRow = document.createElement('tr');
                        const dataCells = tableLines[i].split('|').filter(cell => cell.trim() !== '');
                        
                        dataCells.forEach(cell => {
                            const td = document.createElement('td');
                            td.textContent = cell.trim();
                            dataRow.appendChild(td);
                        });
                        tableElement.appendChild(dataRow);
                    }
                }
            }
            
            // 替换原始文本
            const originalText = tableLines.join('\n');
            container.innerHTML = container.innerHTML.replace(originalText, tableElement.outerHTML);
        }
    }
    
    // 处理列表
    function processLists(container) {
        const textContent = container.textContent || container.innerText;
        const lines = textContent.split('\n');
        
        let inList = false;
        let listElement = null;
        let listType = null; // 'ul' or 'ol'
        
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            
            if ((line.startsWith('- ') || line.startsWith('* ')) && !inList) {
                // 开始无序列表
                inList = true;
                listType = 'ul';
                listElement = document.createElement('ul');
                listElement.classList.add('markdown-list');
                
                const li = document.createElement('li');
                li.textContent = line.substring(2);
                listElement.appendChild(li);
            } else if (/^\d+\./.test(line) && !inList) {
                // 开始有序列表
                inList = true;
                listType = 'ol';
                listElement = document.createElement('ol');
                listElement.classList.add('markdown-list');
                
                const li = document.createElement('li');
                li.textContent = line.substring(line.indexOf('.') + 1).trim();
                listElement.appendChild(li);
            } else if (inList && ((listType === 'ul' && (line.startsWith('- ') || line.startsWith('* '))) || 
                                  (listType === 'ol' && /^\d+\./.test(line)))) {
                // 继续列表
                const li = document.createElement('li');
                if (listType === 'ul') {
                    li.textContent = line.substring(2);
                } else {
                    li.textContent = line.substring(line.indexOf('.') + 1).trim();
                }
                listElement.appendChild(li);
            } else if (inList && line === '') {
                // 列表结束
                inList = false;
                const listHtml = listElement.outerHTML;
                const listText = Array.from(listElement.querySelectorAll('li'))
                    .map(li => {
                        if (listType === 'ul') return `- ${li.textContent}`;
                        return `${Array.from(listElement.children).indexOf(li) + 1}. ${li.textContent}`;
                    })
                    .join('\n');
                
                container.innerHTML = container.innerHTML.replace(listText, listHtml);
                listElement = null;
                listType = null;
            }
        }
        
        // 处理列表在文本末尾的情况
        if (inList && listElement) {
            const listHtml = listElement.outerHTML;
            const listText = Array.from(listElement.querySelectorAll('li'))
                .map(li => {
                    if (listType === 'ul') return `- ${li.textContent}`;
                    return `${Array.from(listElement.children).indexOf(li) + 1}. ${li.textContent}`;
                })
                .join('\n');
            
            container.innerHTML = container.innerHTML.replace(listText, listHtml);
        }
    }
    
    // 添加预测操作按钮
    function addPredictedActions(actions, messageElement) {
        const actionsContainer = document.createElement('div');
        actionsContainer.classList.add('predicted-actions');
        
        const actionsTitle = document.createElement('div');
        actionsTitle.classList.add('actions-title');
        actionsTitle.textContent = '接下来你可以：';
        actionsContainer.appendChild(actionsTitle);
        
        const actionsList = document.createElement('div');
        actionsList.classList.add('actions-list');
        
        actions.forEach(action => {
            const actionButton = document.createElement('button');
            actionButton.classList.add('action-button');
            actionButton.textContent = action.text;
            actionButton.addEventListener('click', () => {
                // 当点击预测操作时，直接发送对应的消息
                messageInput.value = action.text;
                sendMessage();
            });
            actionsList.appendChild(actionButton);
        });
        
        actionsContainer.appendChild(actionsList);
        
        // 将预测操作添加到消息后面
        messageElement.appendChild(actionsContainer);
        scrollToBottom();
    }
    
    // 打字机效果实现
    function typeWriter(element, text, index, speed, callback) {
        if (index < text.length) {
            // 检查是否是代码块或HTML标签的开始
            if (text.substring(index).startsWith('```')) {
                // 处理代码块
                const codeBlockEnd = text.indexOf('```', index + 3);
                if (codeBlockEnd !== -1) {
                    const codeContent = text.substring(index + 3, codeBlockEnd);
                    const codeElement = document.createElement('pre');
                    codeElement.classList.add('code-block');
                    const codeElementInner = document.createElement('code');
                    codeElementInner.textContent = codeContent;
                    codeElement.appendChild(codeElementInner);
                    element.appendChild(codeElement);
                    
                    index = codeBlockEnd + 3;
                    setTimeout(function() {
                        typeWriter(element, text, index, speed, callback);
                        scrollToBottom();
                    }, speed);
                    return;
                }
            } else {
                // 普通文本字符
                const char = text.charAt(index);
                element.appendChild(document.createTextNode(char));
                index++;
            }
            
            setTimeout(function() {
                typeWriter(element, text, index, speed, callback);
                scrollToBottom();
            }, speed);
        } else if (callback) {
            callback();
        }
    }
    
    // 高亮代码块
    function highlightCodeBlocks(container) {
        const codeBlocks = container.querySelectorAll('pre.code-block');
        codeBlocks.forEach(block => {
            // 添加行号
            const lines = block.textContent.split('\n');
            const lineNumbers = document.createElement('div');
            lineNumbers.classList.add('line-numbers');
            
            lines.forEach((_, i) => {
                const lineNumber = document.createElement('div');
                lineNumber.classList.add('line-number');
                lineNumber.textContent = i + 1;
                lineNumbers.appendChild(lineNumber);
            });
            
            // 包装代码内容
            const codeContent = document.createElement('div');
            codeContent.classList.add('code-content');
            codeContent.innerHTML = block.innerHTML;
            
            // 清空并重新构建代码块
            block.innerHTML = '';
            block.appendChild(lineNumbers);
            block.appendChild(codeContent);
            
            // 简单语法高亮
            applySimpleSyntaxHighlighting(block);
        });
    }
    
    // 简单的语法高亮
    function applySimpleSyntaxHighlighting(codeBlock) {
        const codeContent = codeBlock.querySelector('.code-content');
        let code = codeContent.textContent;
        
        // 简单的关键词高亮
        const keywords = ['function', 'if', 'else', 'for', 'while', 'return', 'var', 'let', 'const'];
        const types = ['string', 'number', 'boolean', 'object', 'array'];
        const builtins = ['console', 'log', 'document', 'window'];
        
        keywords.forEach(keyword => {
            const regex = new RegExp(`\\b${keyword}\\b`, 'g');
            code = code.replace(regex, `<span class="keyword">${keyword}</span>`);
        });
        
        types.forEach(type => {
            const regex = new RegExp(`\\b${type}\\b`, 'g');
            code = code.replace(regex, `<span class="type">${type}</span>`);
        });
        
        builtins.forEach(builtin => {
            const regex = new RegExp(`\\b${builtin}\\b`, 'g');
            code = code.replace(regex, `<span class="builtin">${builtin}</span>`);
        });
        
        // 字符串高亮
        code = code.replace(/(['"])(.*?)\1/g, '<span class="string">$1$2$1</span>');
        
        // 注释高亮
        code = code.replace(/\/\/.*$/gm, '<span class="comment">$&</span>');
        code = code.replace(/\/\*[\s\S]*?\*\//g, '<span class="comment">$&</span>');
        
        codeContent.innerHTML = code;
    }
    
    // 添加普通消息到聊天界面（用于用户消息）
    function addMessageToChat(message, sender) {
        const messageElement = document.createElement('div');
        messageElement.classList.add('message', `${sender}-message`);
        
        const messageContent = document.createElement('div');
        messageContent.classList.add('message-content');
        
        const messageText = document.createElement('div');
        messageText.classList.add('message-text');
        
        // 对用户消息进行HTML转义，防止XSS
        messageText.textContent = message;
        
        const messageTime = document.createElement('div');
        messageTime.classList.add('message-time');
        messageTime.textContent = getCurrentTime();
        
        const messageAvatar = document.createElement('div');
        messageAvatar.classList.add('message-avatar');
        messageAvatar.textContent = sender === 'user' ? '👤' : '🤖';
        
        messageContent.appendChild(messageText);
        messageContent.appendChild(messageTime);
        
        if (sender === 'user') {
            messageElement.appendChild(messageContent);
            messageElement.appendChild(messageAvatar);
        } else {
            messageElement.appendChild(messageAvatar);
            messageElement.appendChild(messageContent);
        }
        
        chatMessages.appendChild(messageElement);
        scrollToBottom();
    }
    
    // 设置输入框状态
    function setInputState(enabled) {
        messageInput.disabled = !enabled;
        sendButton.disabled = !enabled;
        
        if (enabled) {
            messageInput.placeholder = "输入你的消息...";
            messageInput.focus();
        } else {
            messageInput.placeholder = "机器人正在输入...";
        }
    }
    
    // 滚动到底部
    function scrollToBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
    
    // 获取当前时间
    function getCurrentTime() {
        const now = new Date();
        return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    }
    
    // 事件监听
    sendButton.addEventListener('click', sendMessage);
    
    messageInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && !sendButton.disabled) {
            sendMessage();
        }
    });
    
    // 自动聚焦到输入框
    messageInput.focus();
});