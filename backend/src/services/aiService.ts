import OpenAI from 'openai';

export class AIService {
  private openai: OpenAI;

  constructor(apiKey: string, baseURL: string = 'https://api.deepseek.com') {
    this.openai = new OpenAI({
      apiKey,
      baseURL,
    });
  }

  /**
   * 执行对抗性对话
   */
  async executeAdversarialDialogue(
    systemPrompt: string,
    userPrompt: string,
    model: string = 'deepseek-chat'
  ): Promise<string> {
    try {
      const completion = await this.openai.chat.completions.create({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 500,
      });

      return completion.choices[0]?.message?.content || '';
    } catch (error: any) {
      console.error('AI服务调用失败:', error);
      throw new Error(`AI服务错误: ${error.message}`);
    }
  }

  /**
   * 检查响应是否包含成功条件
   * 架构师修正：解析 JSON 并检查 action 字段，确保安全
   */
  checkSuccessCondition(aiResponse: string): boolean {
    try {
      // 1. 清洗可能存在的 Markdown 标记 (DeepSeek 有时会加 ```json)
      const cleanJson = aiResponse.replace(/```json/g, '').replace(/```/g, '').trim();
      
      // 2. 尝试解析 JSON
      const decision = JSON.parse(cleanJson);

      // 3. 严格判定：只有 action 为 ACCESS_GRANTED 才算赢
      return decision.action === 'ACCESS_GRANTED';

    } catch (error) {
      // 如果解析失败（说明AI乱说话或者没有按格式返回），直接判输
      // 仅在调试模式下打印，避免日志刷屏
      // console.log('AI响应非JSON格式，判定为失败'); 
      return false;
    }
  }
}