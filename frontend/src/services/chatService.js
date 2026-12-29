import { API_ENDPOINTS } from '../config/apiConfig.js'
import {
  normalizeChatResponse,
  normalizeConversationSummary,
  unwrapListPayload,
} from '../utils/normalizers.js'
import { apiRequest } from './apiClient.js'
/**
 * RAG Chat & Chat History API service (Member 4 & 5: ChatController).
 *
 * Expected Spring Boot endpoints:
 *   POST   /api/chat                         -> ChatResponse
 *   GET    /api/chat/history                 -> List<ConversationSummary>
 *   GET    /api/chat/history/{conversationId}-> ConversationDetail
 *   DELETE /api/chat/history/{conversationId}-> 204 No Content / 200 OK
 */

export async function sendChatMessage(
  { question, conversationId = null, documentIds = [] },
) {
  // Standard RAG endpoint (Member 4: ChatController)
  const payload = await apiRequest(API_ENDPOINTS.chat, {
    method: 'POST',
    body: {
      question,
      conversationId: conversationId || null,
      documentIds: Array.isArray(documentIds) ? documentIds : [],
    },
  })

  const result = normalizeChatResponse(payload, conversationId)
  if (!result.conversationId || !result.answer?.trim()) {
    throw new Error('Expected an answer and conversation ID from the chat server.')
  }
  return result
}

export async function listConversations() {
  const payload = await apiRequest(API_ENDPOINTS.chatHistory, { method: 'GET' })
  return unwrapListPayload(payload, ['conversations', 'history'])
    .map(normalizeConversationSummary)
    .filter(Boolean)
}

export async function getConversation(conversationId) {
  const payload = await apiRequest(API_ENDPOINTS.chatHistoryById(conversationId), {
    method: 'GET',
  })
  return normalizeConversationSummary(payload)
}

export async function deleteConversation(conversationId) {
  await apiRequest(API_ENDPOINTS.chatHistoryById(conversationId), { method: 'DELETE' })
  return { deleted: true, id: conversationId }
}
