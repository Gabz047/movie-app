import { computed } from 'vue'
import { defineStore } from 'pinia'
import { ChatService } from '@/services'
import { useStorage } from '@vueuse/core'

export const useChatStore = defineStore('chatStore', () => {
  const state = useStorage('chatStorage', {
    chats: [],
    selectedChat: {},
    error: null,
    loading: false,
  })

  const chats = computed(() => state.value.chats)
  const selectedChat = computed(() => state.value.selectedChat)
  const loading = computed(() => state.value.loading)

  const listChats = async () => {
    state.value.loading = true

    try {
      const response = await ChatService.listChats()
      state.value.chats = response
    } catch (error) {
      state.value.error = error
    } finally {
      state.value.loading = false
    }
  }

  const getChatById = async (id) => {
    state.value.loading = true

    try {
      const response = await ChatService.getChatById(id)
      state.value.selectedChat = response
    } catch (error) {
      state.value.error = error
    } finally {
      state.value.loading = false
    }
  }

  const createChat = async (payload) => {
    state.value.loading = true

    try {
      const response = await ChatService.createChat(payload)
      state.value.chats.unshift(response)
    } catch (error) {
      state.value.error = error
    } finally {
      state.value.loading = false
    }
  }

  const updateChat = async (id, payload) => {
    state.value.loading = true

    try {
      const response = await ChatService.updateChat(id, payload)

      const index = state.value.chats.findIndex(chat => chat.id === id)

      if (index !== -1) {
        state.value.chats[index] = response
      }

      state.value.selectedChat = response
    } catch (error) {
      state.value.error = error
    } finally {
      state.value.loading = false
    }
  }

  const deleteChat = async (id) => {
    state.value.loading = true

    try {
      await ChatService.deleteChat(id)
      state.value.chats = state.value.chats.filter(chat => chat.id !== id)
    } catch (error) {
      state.value.error = error
    } finally {
      state.value.loading = false
    }
  }

  return {
    state,
    chats,
    selectedChat,
    loading,
    listChats,
    getChatById,
    createChat,
    updateChat,
    deleteChat,
  }
})