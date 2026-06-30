import { computed } from 'vue'
import { defineStore } from 'pinia'
import { MessageService, AIService } from '@/services'
import { useStorage } from '@vueuse/core'

export const useMessageStore = defineStore('messageStore', () => {
  const state = useStorage('messageStorage', {
    messages: [],
    selectedMessage: {},
    error: null,
    loading: false,
    sending: false,
  })

  const messages = computed(() => state.value.messages)
  const selectedMessage = computed(() => state.value.selectedMessage)
  const loading = computed(() => state.value.loading)
  const sending = computed(() => state.value.sending)

  const listMessages = async (chatId) => {
    state.value.loading = true

    try {
      const response = await MessageService.listMessages(chatId)
      state.value.messages = response
    } catch (error) {
      state.value.error = error
    } finally {
      state.value.loading = false
    }
  }

  const getMessageById = async (id) => {
    state.value.loading = true

    try {
      const response = await MessageService.getMessageById(id)
      state.value.selectedMessage = response
    } catch (error) {
      state.value.error = error
    } finally {
      state.value.loading = false
    }
  }

  const createMessage = async (payload) => {
    try {
      const response = await MessageService.createMessage(payload)
      state.value.messages.push(response)
      return response
    } catch (error) {
      state.value.error = error
      throw error
    }
  }

  const updateMessage = async (id, payload) => {
    try {
      const response = await MessageService.updateMessage(id, payload)

      const index = state.value.messages.findIndex(message => message.id === id)

      if (index !== -1) {
        state.value.messages[index] = response
      }

      return response
    } catch (error) {
      state.value.error = error
      throw error
    }
  }

  const deleteMessage = async (id) => {
    try {
      await MessageService.deleteMessage(id)
      state.value.messages = state.value.messages.filter(message => message.id !== id)
    } catch (error) {
      state.value.error = error
      throw error
    }
  }

  const deleteMessagePair = async (message) => {
    state.value.loading = true

    try {
      const index = state.value.messages.findIndex(m => m.id === message.id)
      if (index === -1) return

      const next = state.value.messages[index + 1]
      const idsToDelete = [message.id]

      if (next && next.is_answer) {
        idsToDelete.push(next.id)
      }

      await Promise.all(idsToDelete.map(id => MessageService.deleteMessage(id)))

      state.value.messages = state.value.messages.filter(m => !idsToDelete.includes(m.id))
    } catch (error) {
      state.value.error = error
      throw error
    } finally {
      state.value.loading = false
    }
  }

  const buildHistoryForGemini = () => {
    return state.value.messages.map(message => ({
      role: message.is_answer ? 'model' : 'user',
      parts: [{ text: message.content }],
    }))
  }

  const sendMessage = async (chatId, content) => {
    state.value.sending = true
    state.value.error = null

    try {
      await createMessage({
        chat_id: chatId,
        content,
        is_answer: false,
      })

      const history = buildHistoryForGemini()
      const aiText = await AIService.sendMessage(history)

      const aiMessage = await createMessage({
        chat_id: chatId,
        content: aiText,
        is_answer: true,
      })

      return aiMessage
    } catch (error) {
      state.value.error = error
      throw error
    } finally {
      state.value.sending = false
    }
  }

  const editMessage = async (message, newContent) => {
    state.value.sending = true
    state.value.error = null

    try {
      const index = state.value.messages.findIndex(m => m.id === message.id)
      if (index === -1) return

      const toRemove = state.value.messages.slice(index + 1)
      await Promise.all(toRemove.map(m => MessageService.deleteMessage(m.id)))

      const updated = await MessageService.updateMessage(message.id, { content: newContent })

      state.value.messages = state.value.messages.slice(0, index)
      state.value.messages.push(updated)

      const history = buildHistoryForGemini()
      const aiText = await AIService.sendMessage(history)

      const aiMessage = await createMessage({
        chat_id: message.chat_id,
        content: aiText,
        is_answer: true,
      })

      return aiMessage
    } catch (error) {
      state.value.error = error
      throw error
    } finally {
      state.value.sending = false
    }
  }

  const clearMessages = () => {
    state.value.messages = []
    state.value.selectedMessage = {}
  }

  return {
    state,
    messages,
    selectedMessage,
    loading,
    sending,
    listMessages,
    getMessageById,
    createMessage,
    updateMessage,
    deleteMessage,
    deleteMessagePair,
    sendMessage,
    editMessage,
    clearMessages,
  }
})