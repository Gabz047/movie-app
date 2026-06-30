// stores/uiStore.js
import { ref } from 'vue'
import { defineStore } from 'pinia'

export const useUiStore = defineStore('uiStore', () => {
  const chatSidebarOpen = ref(false)

  const toggleChatSidebar = () => {
    chatSidebarOpen.value = !chatSidebarOpen.value
  }

  const openChatSidebar = () => {
    chatSidebarOpen.value = true
  }

  const closeChatSidebar = () => {
    chatSidebarOpen.value = false
  }

  return {
    chatSidebarOpen,
    toggleChatSidebar,
    openChatSidebar,
    closeChatSidebar,
  }
})