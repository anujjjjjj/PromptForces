import Anthropic from '@anthropic-ai/sdk';
import { Challenge, Submission, JudgeResult, Player } from '../../../shared/types.js';

const anthropic = new Anthropic();

interface JudgeScores {
  accuracy: number;
  creativity: number;
  efficiency: number;
  feedback: string;
}

async function executePrompt(prompt: string): Promise<{ response: string; tokenCount: number }> {
  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [
        { role: 'user', content: prompt }
      ]
    });

    const response = message.content
      .filter(block => block.type === 'text')
      .map(block => (block as { type: 'text'; text: string }).text)
      .join('\n');

    const tokenCount = message.usage.input_tokens + message.usage.output_tokens;

    return { response, tokenCount };
  } catch (error) {
    console.error('Error executing prompt:', error);
    return { response: 'Error: Failed to execute prompt', tokenCount: 0 };
  }
}

async function judgeResponse(
  challenge: Challenge,
  playerPrompt: string,
  aiResponse: string,
  tokenCount: number
): Promise<JudgeScores> {
  try {
    const judgingPrompt = `You are judging a prompt engineering competition. Be fair but rigorous.

Challenge: ${challenge.description}
Success Criteria: ${challenge.successCriteria}

Player's Prompt:
"""
${playerPrompt}
"""

AI's Response to the prompt:
"""
${aiResponse}
"""

Token Count Used: ${tokenCount}

Score this submission on three criteria:
- Accuracy (0-40): Did the AI's response meet ALL the requirements and success criteria?
- Creativity (0-30): Was the prompt approach clever, elegant, or innovative?
- Efficiency (0-30): Token efficiency - fewer tokens for same result = better. Consider prompt length and response length.

Respond with ONLY a valid JSON object (no markdown, no explanation outside JSON):
{
  "accuracy": <number 0-40>,
  "creativity": <number 0-30>,
  "efficiency": <number 0-30>,
  "feedback": "<2-3 sentence explanation of the scores>"
}`;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 512,
      messages: [
        { role: 'user', content: judgingPrompt }
      ]
    });

    const responseText = message.content
      .filter(block => block.type === 'text')
      .map(block => (block as { type: 'text'; text: string }).text)
      .join('\n');

    // Parse JSON response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const scores = JSON.parse(jsonMatch[0]) as JudgeScores;

      // Validate and clamp scores
      return {
        accuracy: Math.min(40, Math.max(0, Math.round(scores.accuracy))),
        creativity: Math.min(30, Math.max(0, Math.round(scores.creativity))),
        efficiency: Math.min(30, Math.max(0, Math.round(scores.efficiency))),
        feedback: scores.feedback || 'No feedback provided.'
      };
    }

    throw new Error('Failed to parse judge response');
  } catch (error) {
    console.error('Error judging response:', error);
    // Return default scores on error
    return {
      accuracy: 20,
      creativity: 15,
      efficiency: 15,
      feedback: 'Judging encountered an error. Default scores applied.'
    };
  }
}

export async function judgePrompts(
  challenge: Challenge,
  submissions: Map<string, Submission>,
  players: Map<string, Player>
): Promise<JudgeResult[]> {
  const results: JudgeResult[] = [];

  // Process all submissions
  const submissionPromises = Array.from(submissions.entries()).map(async ([playerId, submission]) => {
    const player = players.get(playerId);
    if (!player) return null;

    // Execute the player's prompt
    const { response: aiResponse, tokenCount } = await executePrompt(submission.prompt);

    // Judge the response
    const scores = await judgeResponse(challenge, submission.prompt, aiResponse, tokenCount);

    const result: JudgeResult = {
      playerId,
      playerName: player.name,
      prompt: submission.prompt,
      aiResponse,
      tokenCount,
      scores: {
        accuracy: scores.accuracy,
        creativity: scores.creativity,
        efficiency: scores.efficiency,
        total: scores.accuracy + scores.creativity + scores.efficiency
      },
      feedback: scores.feedback,
      rank: 0 // Will be set after sorting
    };

    return result;
  });

  const resolvedResults = await Promise.all(submissionPromises);

  // Filter out nulls and add to results
  for (const result of resolvedResults) {
    if (result) {
      results.push(result);
    }
  }

  // Sort by total score (descending)
  results.sort((a, b) => b.scores.total - a.scores.total);

  // Assign ranks
  results.forEach((result, index) => {
    result.rank = index + 1;
  });

  return results;
}
