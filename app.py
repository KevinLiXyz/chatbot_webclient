from flask import Flask, render_template, request, jsonify
from datetime import datetime
import random
import json
import os
import time

app = Flask(__name__)

# 增强的聊天机器人逻辑，支持格式化的回复和预测操作
class EnhancedChatBot:
    def __init__(self):
        self.responses = {
            "hello": {
                "replies": [
                    "你好！很高兴见到你。",
                    "嗨！今天过得怎么样？",
                    "你好呀，有什么我可以帮助你的吗？"
                ],
                "actions": [
                    {"text": "介绍一下你自己"},
                    {"text": "你能做什么"},
                    {"text": "今天天气怎么样"}
                ]
            },
            "how are you": {
                "replies": [
                    "我很好，谢谢关心！你呢？",
                    "还不错，就是有点想念和人类聊天。",
                    "一切正常！随时准备为你服务。"
                ],
                "actions": [
                    {"text": "我也很好，谢谢"},
                    {"text": "你能帮我做什么"},
                    {"text": "讲个笑话吧"}
                ]
            },
            "what is your name": {
                "replies": [
                    "我是一个使用Flask构建的聊天机器人。",
                    "我是你的AI助手，没有固定的名字，你可以叫我任何你喜欢的名字。",
                    "我是由Python和Flask驱动的智能聊天机器人。"
                ],
                "actions": [
                    {"text": "你能做什么"},
                    {"text": "介绍一下你的功能"},
                    {"text": "显示代码示例"}
                ]
            },
            "code": {
                "replies": [
                    "```python\n# 这是一个Python示例\nprint('Hello, World!')\n\n# 计算斐波那契数列\ndef fibonacci(n):\n    if n <= 1:\n        return n\n    else:\n        return fibonacci(n-1) + fibonacci(n-2)\n```",
                    "```javascript\n// 这是一个JavaScript示例\nfunction greet(name) {\n    return `Hello, ${name}!`;\n}\n\nconsole.log(greet('World'));\n```",
                    "```html\n<!-- 这是一个HTML示例 -->\n<!DOCTYPE html>\n<html>\n<head>\n    <title>示例页面</title>\n</head>\n<body>\n    <h1>欢迎来到我的网站</h1>\n    <p>这是一个段落。</p>\n</body>\n</html>\n```"
                ],
                "actions": [
                    {"text": "显示更多代码示例"},
                    {"text": "解释这段代码"},
                    {"text": "HTML示例"}
                ]
            },
            "html": {
                "replies": [
                    "## HTML内容示例\n\n这是一个**加粗**的文本和一个*斜体*文本。\n\n- 列表项 1\n- 列表项 2\n- 列表项 3",
                    "> 这是一个引用块。它可以用来说明重要的内容或者引用他人的话语。\n\n你还可以使用`行内代码`来展示代码片段。"
                ],
                "actions": [
                    {"text": "显示表格示例"},
                    {"text": "CSS示例"},
                    {"text": "JavaScript示例"}
                ]
            },
            "table": {
                "replies": [
                    "这是一个表格示例：\n\n| 姓名 | 年龄 | 职业 |\n|------|------|------|\n| 张三 | 25   | 工程师 |\n| 李四 | 30   | 设计师 |\n| 王五 | 28   | 产品经理 |"
                ],
                "actions": [
                    {"text": "显示更多表格"},
                    {"text": "HTML表格"},
                    {"text": "数据可视化"}
                ]
            },
            "bye": {
                "replies": [
                    "再见！希望很快再见到你。",
                    "再会！祝你今天愉快！",
                    "拜拜，记得常来聊天哦！"
                ],
                "actions": [
                    {"text": "你好"},
                    {"text": "帮助"},
                    {"text": "功能介绍"}
                ]
            },
            "help": {
                "replies": [
                    "我可以回答一些简单的问题，比如：你好、你叫什么、再见等。你也可以问我关于天气、时间或者任何你想聊的话题。",
                    "我能够进行基本的对话，回答一些常见问题。试试问我'你好'或者'你叫什么名字'吧！"
                ],
                "actions": [
                    {"text": "功能介绍"},
                    {"text": "代码示例"},
                    {"text": "HTML示例"}
                ]
            },
            "weather": {
                "replies": [
                    "抱歉，我目前无法获取实时天气信息。不过我可以告诉你，聊天的时候心情总是晴朗的！",
                    "关于天气，我建议你查看专业的天气预报应用。我这里只有热情的对话氛围！"
                ],
                "actions": [
                    {"text": "查询时间"},
                    {"text": "讲个笑话"},
                    {"text": "显示代码示例"}
                ]
            },
            "time": {
                "replies": [
                    f"现在的时间是：{datetime.now().strftime('%H:%M')}",
                    f"根据我的时钟，现在是 {datetime.now().strftime('%H:%M')}。时间过得真快，不是吗？"
                ],
                "actions": [
                    {"text": "今天日期"},
                    {"text": "设置提醒"},
                    {"text": "显示日历"}
                ]
            },
            "default": {
                "replies": [
                    "我不太明白你的意思，能换个说法吗？",
                    "这个问题有点难倒我了，我们聊点别的怎么样？",
                    "有趣的观点，请告诉我更多细节。",
                    "我还在学习如何更好地回答这个问题。"
                ],
                "actions": [
                    {"text": "帮助"},
                    {"text": "功能介绍"},
                    {"text": "示例问题"}
                ]
            }
        }
    
    def get_response(self, message):
        # 模拟处理时间
        time.sleep(random.uniform(0.5, 1.5))
        
        message_lower = message.lower()
        
        # 随机模拟错误（用于测试）
        if random.random() < 0.1:  # 10%的概率模拟错误
            raise Exception("模拟的API错误")
        
        # 检查是否有匹配的回复
        for key in self.responses:
            if key in message_lower and key != "default":
                response_data = self.responses[key]
                reply = random.choice(response_data["replies"])
                actions = response_data["actions"]
                return reply, actions
        
        # 特殊问候语检测
        greetings = ["你好", "嗨", "hello", "hi", "早上好", "下午好", "晚上好"]
        if any(greet in message_lower for greet in greetings):
            response_data = self.responses["hello"]
            reply = random.choice(response_data["replies"])
            actions = response_data["actions"]
            return reply, actions
        
        # 特殊告别语检测
        farewells = ["再见", "拜拜", "bye", "goodbye", "再会"]
        if any(farewell in message_lower for farewell in farewells):
            response_data = self.responses["bye"]
            reply = random.choice(response_data["replies"])
            actions = response_data["actions"]
            return reply, actions
        
        # 询问姓名
        name_questions = ["你叫什么", "你是谁", "你的名字"]
        if any(question in message_lower for question in name_questions):
            response_data = self.responses["what is your name"]
            reply = random.choice(response_data["replies"])
            actions = response_data["actions"]
            return reply, actions
        
        # 询问帮助
        if "帮助" in message_lower or "help" in message_lower:
            response_data = self.responses["help"]
            reply = random.choice(response_data["replies"])
            actions = response_data["actions"]
            return reply, actions
        
        # 询问天气
        if "天气" in message_lower or "weather" in message_lower:
            response_data = self.responses["weather"]
            reply = random.choice(response_data["replies"])
            actions = response_data["actions"]
            return reply, actions
        
        # 询问时间
        if "时间" in message_lower or "time" in message_lower:
            response_data = self.responses["time"]
            reply = random.choice(response_data["replies"])
            actions = response_data["actions"]
            return reply, actions
        
        # 询问代码
        if "代码" in message_lower or "code" in message_lower:
            response_data = self.responses["code"]
            reply = random.choice(response_data["replies"])
            actions = response_data["actions"]
            return reply, actions
        
        # 询问HTML
        if "html" in message_lower or "网页" in message_lower:
            response_data = self.responses["html"]
            reply = random.choice(response_data["replies"])
            actions = response_data["actions"]
            return reply, actions
        
        # 询问表格
        if "表格" in message_lower or "table" in message_lower:
            response_data = self.responses["table"]
            reply = random.choice(response_data["replies"])
            actions = response_data["actions"]
            return reply, actions
        
        # 默认回复
        response_data = self.responses["default"]
        reply = random.choice(response_data["replies"])
        actions = response_data["actions"]
        return reply, actions

# 初始化聊天机器人
chatbot = EnhancedChatBot()

@app.route('/')
def index():
    # 传递当前时间给模板
    current_time = datetime.now().strftime("%H:%M")
    return render_template('index.html', current_time=current_time)

@app.route('/send_message', methods=['POST'])
def send_message():
    try:
        user_message = request.json['message']
        
        # 获取机器人回复和预测操作
        bot_response, predicted_actions = chatbot.get_response(user_message)
        
        # 获取当前时间
        current_time = datetime.now().strftime("%H:%M")
        
        return jsonify({
            'user_message': user_message,
            'bot_response': bot_response,
            'predicted_actions': predicted_actions,
            'timestamp': current_time
        })
    except Exception as e:
        # 记录错误
        print(f"Error processing message: {e}")
        
        # 返回错误响应
        return jsonify({
            'error': str(e)
        }), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)