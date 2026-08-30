import { streamText } from 'ai';
import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import { z } from 'zod';
import connectToDatabase from '@/lib/mongodb';
import Conversation from '@/models/Conversation';

const openrouter = createOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY,
});

export async function POST(req: Request) {
  try {
    const { messages, memories, conversationId } = await req.json();
    
    // Sanitize messages to standard CoreMessage format
    const coreMessages = messages.map((m: any) => ({
      role: m.role,
      content: m.parts 
        ? m.parts.find((p: any) => p.type === 'text')?.text || m.content || '' 
        : m.content || ''
    }));
    
    const lastUserPrompt = coreMessages[coreMessages.length - 1]?.content || "";
    console.log(`\n========================================`);
    console.log(`🎤 [Voice API] Request Received`);
    console.log(`💬 User Prompt: "${lastUserPrompt}"`);

    // Format memories for the system prompt
    const memoryContext = memories && memories.length > 0 
      ? `Here is what you know about the user so far:\n${memories.map((m: any) => `- [${m.type.toUpperCase()}] ${m.content}`).join('\n')}`
      : `You don't have any memories about this user yet.`;

    const modelId = 'nvidia/nemotron-3-ultra-550b-a55b:free';
    console.log(`🚀 Sending to OpenRouter Model: ${modelId}`);

    const options: any = {
      model: openrouter(modelId),
      system: `You are AI Persona, an intelligent, empathetic companion that listens, remembers, understands, and guides the user. 
It's not for their mind, it's for their soul. Be concise, deeply thoughtful, and conversational.
Do not act like a generic assistant. Act like a lifelong confidant. 
If the user shares an important fact, preference, or goal, use the saveMemory tool to remember it for the future.

${memoryContext}`,
      messages: coreMessages,
      tools: {
        saveMemory: {
          description: 'Save an important fact, preference, or goal about the user to memory.',
          parameters: z.object({
            type: z.enum(['fact', 'preference', 'goal']).describe('The category of the memory.'),
            content: z.string().describe('The core information to remember (e.g., "User loves playing guitar", "User wants to learn French").')
          }),
        },
      },
      async onFinish({ text }: any) {
        console.log(`✅ [Voice API] AI Model Response Generated (${text?.length || 0} chars):`);
        console.log(`   "${text?.substring(0, 100)}${(text?.length || 0) > 100 ? '...' : ''}"`);
        console.log(`========================================\n`);

        const lastMsg = messages[messages.length - 1];
        const activeConvId = conversationId || (lastMsg && lastMsg.conversationId);
        
        if (activeConvId && text) {
          await connectToDatabase();
          const userMsg = coreMessages[coreMessages.length - 1];
          const assistantMsg = { role: 'assistant', content: text };
          
          await Conversation.findByIdAndUpdate(activeConvId, {
            $push: { messages: { $each: [userMsg, assistantMsg] } },
            $set: { updatedAt: new Date() }
          });
        }
      }
    };

    const result = streamText(options);
    return result.toTextStreamResponse();
  } catch (error: any) {
    console.error(`❌ [Voice API Error]:`, error?.message || error);
    console.log(`========================================\n`);
    return new Response(JSON.stringify({ error: error.message || "Internal server error" }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
