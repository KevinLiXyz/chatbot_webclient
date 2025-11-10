# 聊天机器人Web界面
该工具集成了后端基于RAG知识库的信息检索功能，实现上海市事业单位最新信息检索查询
- ## 前端技术框架
```
. Flask
. Html
. Js
. Css
```
- ## 后端技术框架
1.   开发语言 - Python
2. 大语言框架 - Langchain
3.   API构建 -  Python + FastAPI
4.   数据库 - sqlite, Milvus
5.   工具/协议选择 - MCP + docker
6. 大语言模型: qwen2.5-14b-instruct-1m
7. 嵌入向量模型：BAAI/bge-large-zh-v1.5
- ## 功能概述
- 大语言模型自主选择工具
根据设计的提示词，大语言模型根据用户问题选择对应的Tool或者resource
- 支持显示推理过程
![alt text](image-1.png)
- 支持显示预测下一步操作
![alt text](image-2.png)
- ### 招聘信息查询示例展示
- - 我们想知道某个招聘单位的联系方式，我们可用说
‘
![alt text](image-3.png)
- - 大语言模型首先显示推理过程
![alt text](image-4.png)

- - 然后返回最终答案
![alt text](image-5.png)

- - 最后显示预测后续可能提出的问题
![alt text](image-6.png)