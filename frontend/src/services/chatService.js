
import { api } from './api.js'

// Send a question to the RAG backend
export async function askQuestion(
  question,
  conversationId = null,
) {
  if (!question?.trim()) {
    throw new Error('Question cannot be empty')
  }

  if (question.length > 2000) {
    throw new Error(
      'Question must be at most 2000 characters',
    )
  }

  return api.post('/api/chat/ask', {
    question: question.trim(),
    conversationId,
  })
}

// List saved conversations
export async function getConversations(
  page = 0,
  size = 10,
) {
  return api.get('/api/conversations', {
    page,
    size,
  })
}

// Retrieve messages in a conversation
export async function getConversationMessages(
  conversationId,
  page = 0,
  size = 20,
) {
  if (!conversationId) {
    throw new Error('Conversation ID is required')
  }

  return api.get(
    `/api/conversations/${encodeURIComponent(conversationId)}/messages`,
    { page, size },
  )
}

// Rename an existing conversation
export async function renameConversation(
  conversationId,
  title,
) {
  if (!conversationId) {
    throw new Error('Conversation ID is required')
  }

  const cleanTitle = title?.trim()

  if (!cleanTitle || cleanTitle.length > 200) {
    throw new Error(
      'Title must contain between 1 and 200 characters',
    )
  }

  return api.patch(
    `/api/conversations/${encodeURIComponent(conversationId)}`,
    { title: cleanTitle },
  )
}

// Delete an entire conversation
export async function deleteConversation(
  conversationId,
) {
  if (!conversationId) {
    throw new Error('Conversation ID is required')
  }

  return api.delete(
    `/api/conversations/${encodeURIComponent(conversationId)}`,
  )
}

export const chatService = {
  askQuestion,
  getConversations,
  getConversationMessages,
  renameConversation,
  deleteConversation,
}
